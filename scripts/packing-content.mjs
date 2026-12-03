// Build-time data for the packing-list page.
//
// Runs once at the start of every `astro build` / `astro dev` (see the integration in
// astro.config.mjs). Reads three tables from the Superhuman Docs (Coda) doc
// "Bery Bike & Co: Website backend" and writes src/data/generated/packing.json.
//
// Where the data comes from:
//   CODA_API_TOKEN set → the live doc
//   not set            → the saved snapshot in fixtures/packing/rows/<table>.json
//
// This repo is PUBLIC. Only the columns listed below are ever read or written out,
// and only rows ticked "Show on website" (plus the add-ons a shown bike comes with).
// Helpers and the Coda client follow berybikeco-website/scripts/routes-content.mjs.

import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_JSON = path.join(ROOT, 'src/data/generated/packing.json');
const FIXTURE_DIR = path.join(ROOT, 'fixtures/packing');
const DOC_ID = process.env.CODA_DOC_ID || 'BuapSDL4K3';
const API = 'https://coda.io/apis/v1';

// ---------------------------------------------------------------------------
// Table and column IDs (IDs don't change when columns are renamed)
// ---------------------------------------------------------------------------

const ITEMS = {
  table: 'grid-o_QXnP_p00',
  nameTh: 'c-mJ3mPN5dWu',
  nameEn: 'c-4bDMAnF8dU',
  category: 'c-S06nPMHPYN',
  styles: 'c-OVTAQKFJro',
  seasons: 'c-LPRAVXIdF9',
  loads: 'c-CPqtvZUrqa',
  for: 'c-e29cgqvLeS',
  qty: 'c-2afnKsULAl',
  maxQty: 'c-dKJJxkiU33',
  weight: 'c-H8s3zUM8e9',
  volume: 'c-Z1wZh48ocD',
  zone: 'c-ykxVqM3zH8',
  essential: 'c-2qiGEGw4uN',
  noteTh: 'c-nPIfK6orAX',
  noteEn: 'c-8pgF3Wx_Wb',
  rent: 'c-pXIMC-MCHt',
  show: 'c-tMO04T6Lot',
  order: 'c-vjrVE-Xicp',
};

const ADDONS = {
  table: 'grid-4ZDB0jYUhx',
  nameTh: 'c-eLyKWk-HNP',
  nameEn: 'c-p73FwAm810',
  category: 'c-Ad8o_LFSKT',
  pricing: 'c-MLgVJZlAKT',
  price: 'c-gR4STYDh71',
  group: 'c-ZsvQTYhZ8P',
  shortTh: 'c-fwnc1ThpIH',
  shortEn: 'c-Kuu8nMQ93q',
  capacity: 'c-ezTG9hCXHT',
  waterproof: 'c-BNppjLNqNv',
  needsRack: 'c-5PZM4NLMoy',
  status: 'c--iEWYTD3yQ',
  show: 'c-hS3mELxXn0',
};

const BIKES = {
  table: 'grid-yC2O0xCJiB',
  model: 'c-3U-l0X4i0t',
  type: 'c-kpsH2Ahoc9',
  price: 'c-EHIRE57_Rr',
  included: 'c-570t6f_kkL',
  maxLuggage: 'c-1oTCfEL99S',
  rack: 'c-iJTRaAdRF-',
  show: 'c-jaG20UZfFF',
  status: 'c-1T-7Jq9ciA',
};

const CATEGORIES = ['Documents', 'Riding gear', 'Clothing', 'Repair', 'Camping', 'Food & water', 'Personal care', 'Electronics', 'Safety'];
const STYLES = ['Day', 'Hotel', 'Camping'];
const SEASONS = ['Hot', 'Rainy', 'Cool'];
const LOADS = ['Light', 'Full'];
const ZONES = ['Access', 'Heavy', 'Bulky', 'Valuable', 'Worn', 'Anywhere'];
const FOR = ['Everyone', 'Visitors', 'Thai residents'];

// ---------------------------------------------------------------------------
// Value helpers (same as the website's)
// ---------------------------------------------------------------------------

function unwrap(v) {
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    if ('scalar' in v) return v.scalar;
    if ('input' in v) return v.input;
    if ('amount' in v) return v.amount;
  }
  return v;
}

function text(v) {
  v = unwrap(v);
  if (v == null) return '';
  if (Array.isArray(v)) return v.map(text).filter(Boolean).join(', ');
  if (typeof v === 'object') return text(v.name || v.url || '');
  return String(v)
    .replace(/^```|```$/g, '')
    .replace(/\\([\\`*_{}\[\]()#+\-.!~>|])/g, '$1')
    .trim();
}

function num(v) {
  v = unwrap(v);
  if (v == null || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
  return Number.isFinite(n) && String(v).trim() !== '' ? n : null;
}

function bool(v) {
  return v === true || v === 'true';
}

function list(v) {
  if (v == null || v === '') return [];
  return Array.isArray(v) ? v : [v];
}

/** Row IDs from a (multi-)lookup. */
function refIds(v) {
  return list(v)
    .map((x) => (x && typeof x === 'object' ? x.rowId : null))
    .filter(Boolean);
}

/** Option names from a select list (single or multiple). */
function options(v) {
  return list(v)
    .flatMap((x) => (typeof x === 'string' ? x.split(',') : [x && x.name]))
    .map((s) => (s == null ? '' : text(String(s).trim())))
    .filter(Boolean);
}

function option(v) {
  return options(v)[0] || '';
}

/** Keep only values we know; an unknown value means the doc changed and we should hear about it. */
function known(values, allowed, what) {
  return values.filter((x) => {
    if (allowed.includes(x)) return true;
    warn(`unknown ${what} "${x}" ignored`);
    return false;
  });
}

function bi(th, en) {
  return { th: th || en, en: en || th };
}

// ---------------------------------------------------------------------------
// Data sources
// ---------------------------------------------------------------------------

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function codaSource(token) {
  async function api(p) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = await fetch(API + p, { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 429 || res.status >= 500) {
        await sleep(1500 * (attempt + 1));
        continue;
      }
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`Coda ${res.status} on ${p}: ${body.slice(0, 200)}`);
      }
      return res.json();
    }
    throw new Error(`Coda kept failing on ${p}`);
  }

  return {
    name: 'coda',
    async rows(table) {
      const rows = [];
      let pageToken = '';
      for (let page = 0; page < 20; page++) {
        const q = new URLSearchParams({ useColumnNames: 'false', valueFormat: 'rich', limit: '500' });
        if (pageToken) q.set('pageToken', pageToken);
        const data = await api(`/docs/${DOC_ID}/tables/${table}/rows?${q}`);
        for (const item of data.items || []) rows.push({ id: item.id, values: item.values || {} });
        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
      }
      return rows;
    },
  };
}

/** Saved snapshot: <dir>/rows/<table>.json as { rows: [{ id, values: { colId: value } }] } */
function fixtureSource(dir) {
  return {
    name: 'fixture',
    async rows(table) {
      const raw = JSON.parse(await fs.readFile(path.join(dir, 'rows', `${table}.json`), 'utf8'));
      const items = raw.rows || raw.items || raw;
      return items.map((r) => {
        const values = {};
        for (const [k, v] of Object.entries(r.values || {})) {
          values[k] = v && typeof v === 'object' && 'value' in v ? v.value : v;
        }
        return { id: r.rowId || r.id, values };
      });
    },
  };
}

// ---------------------------------------------------------------------------
// Readers: whitelist the public columns of each table
// ---------------------------------------------------------------------------

function readItems(rows) {
  const out = [];
  for (const r of rows) {
    const v = r.values;
    if (!bool(v[ITEMS.show])) continue;
    const name = bi(text(v[ITEMS.nameTh]), text(v[ITEMS.nameEn]));
    if (!name.th) {
      warn(`item ${r.id} skipped: it has no name.`);
      continue;
    }
    const category = option(v[ITEMS.category]);
    if (!CATEGORIES.includes(category)) {
      warn(`item "${name.en}" skipped: unknown category "${category}".`);
      continue;
    }
    const zone = option(v[ITEMS.zone]);
    const who = option(v[ITEMS.for]) || 'Everyone';
    out.push({
      id: r.id,
      name,
      category,
      // An empty list means "every trip style / season / load".
      styles: known(options(v[ITEMS.styles]), STYLES, 'trip style'),
      seasons: known(options(v[ITEMS.seasons]), SEASONS, 'season'),
      loads: known(options(v[ITEMS.loads]), LOADS, 'load'),
      for: FOR.includes(who) ? who : 'Everyone',
      perDay: option(v[ITEMS.qty]) === 'Per day',
      maxQty: num(v[ITEMS.maxQty]),
      weightG: num(v[ITEMS.weight]) ?? 0,
      volumeL: num(v[ITEMS.volume]) ?? 0,
      zone: ZONES.includes(zone) ? zone : 'Anywhere',
      essential: bool(v[ITEMS.essential]),
      note: bi(text(v[ITEMS.noteTh]), text(v[ITEMS.noteEn])),
      rentAddOn: refIds(v[ITEMS.rent])[0] || null,
      order: num(v[ITEMS.order]),
    });
  }
  out.sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9));
  return out.map(({ order, ...item }) => item);
}

function readBikes(rows) {
  const out = [];
  for (const r of rows) {
    const v = r.values;
    if (!bool(v[BIKES.show])) continue;
    const model = text(v[BIKES.model]);
    if (!model) continue;
    out.push({
      id: r.id,
      model,
      type: option(v[BIKES.type]),
      pricePerDay: num(v[BIKES.price]),
      included: refIds(v[BIKES.included]),
      maxLuggageKg: num(v[BIKES.maxLuggage]),
      rack: text(v[BIKES.rack]) || null,
      available: option(v[BIKES.status]) === 'Available',
    });
  }
  return out;
}

/** Add-ons ticked for the website, plus any a shown bike or item points to (e.g. the free helmet). */
function readAddOns(rows, bikes, items) {
  const wanted = new Set([...bikes.flatMap((b) => b.included), ...items.map((i) => i.rentAddOn).filter(Boolean)]);
  const out = [];
  for (const r of rows) {
    const v = r.values;
    if (!bool(v[ADDONS.show]) && !wanted.has(r.id)) continue;
    out.push({
      id: r.id,
      name: bi(text(v[ADDONS.nameTh]), text(v[ADDONS.nameEn])),
      short: bi(text(v[ADDONS.shortTh]) || text(v[ADDONS.nameTh]), text(v[ADDONS.shortEn]) || text(v[ADDONS.nameEn])),
      category: option(v[ADDONS.category]),
      pricing: option(v[ADDONS.pricing]),
      price: num(v[ADDONS.price]),
      group: option(v[ADDONS.group]),
      capacityL: num(v[ADDONS.capacity]),
      waterproof: bool(v[ADDONS.waterproof]),
      needsRack: bool(v[ADDONS.needsRack]),
      available: option(v[ADDONS.status]) === 'Available',
      rentable: bool(v[ADDONS.show]),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------

let logger = console;
function warn(msg) {
  (logger.warn || console.warn).call(logger, `[packing] ${msg}`);
}
function info(msg) {
  (logger.info || console.log).call(logger, `[packing] ${msg}`);
}

export async function buildPackingContent(opts = {}) {
  if (opts.logger) logger = opts.logger;
  const token = process.env.CODA_API_TOKEN;
  let src = token ? codaSource(token) : fixtureSource(FIXTURE_DIR);
  if (!token) info('CODA_API_TOKEN is not set: using the saved snapshot in fixtures/packing.');

  let tables;
  try {
    tables = await Promise.all([ITEMS.table, BIKES.table, ADDONS.table].map((t) => src.rows(t)));
  } catch (e) {
    if (src.name !== 'coda') throw e;
    warn(`could not read the live doc (${e.message}); using the saved snapshot instead.`);
    src = fixtureSource(FIXTURE_DIR);
    tables = await Promise.all([ITEMS.table, BIKES.table, ADDONS.table].map((t) => src.rows(t)));
  }
  const [itemRows, bikeRows, addOnRows] = tables;

  const items = readItems(itemRows);
  const bikes = readBikes(bikeRows);
  const addOns = readAddOns(addOnRows, bikes, items);

  await fs.mkdir(path.dirname(OUT_JSON), { recursive: true });
  await fs.writeFile(OUT_JSON, JSON.stringify({ source: src.name, items, bikes, addOns }, null, 1));
  info(`${items.length} items, ${bikes.length} bikes, ${addOns.length} add-ons (from ${src.name}).`);
}
