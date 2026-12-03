// Reads the packing data written at build time by scripts/packing-content.mjs.
// Same pattern as berybikeco-website/src/lib/builds.ts.
import data from '../data/generated/packing.json';

export type Bi = { th: string; en: string };
export type Category = 'Documents' | 'Riding gear' | 'Clothing' | 'Repair' | 'Camping' | 'Food & water' | 'Personal care' | 'Electronics' | 'Safety';
export type TripStyle = 'Day' | 'Hotel' | 'Camping';
export type Season = 'Hot' | 'Rainy' | 'Cool';
export type Load = 'Light' | 'Full';
export type Zone = 'Access' | 'Heavy' | 'Bulky' | 'Valuable' | 'Worn' | 'Anywhere';

export interface PackingItem {
  id: string;
  name: Bi;
  category: Category;
  /** Empty = every trip style. Same for seasons and loads. */
  styles: TripStyle[];
  seasons: Season[];
  loads: Load[];
  for: 'Everyone' | 'Visitors' | 'Thai residents';
  /** true: one per day of the trip (up to maxQty). */
  perDay: boolean;
  maxQty: number | null;
  weightG: number;
  volumeL: number;
  zone: Zone;
  essential: boolean;
  note: Bi;
  /** Add-on the shop rents or lends for this item, if any. */
  rentAddOn: string | null;
}

export interface Bike {
  id: string;
  model: string;
  type: string;
  pricePerDay: number | null;
  /** Add-on IDs that come with the bike at no charge. */
  included: string[];
  maxLuggageKg: number | null;
  rack: string | null;
  available: boolean;
}

export interface AddOn {
  id: string;
  name: Bi;
  short: Bi;
  category: string;
  pricing: string;
  price: number | null;
  /** Where it sits on the bike: Handlebar, Frame, Rear rack, Safety, Kids… */
  group: string;
  capacityL: number | null;
  waterproof: boolean;
  needsRack: boolean;
  available: boolean;
  /** Shown on the website as something you can rent on its own. */
  rentable: boolean;
}

export interface PackingData {
  source: string;
  items: PackingItem[];
  bikes: Bike[];
  addOns: AddOn[];
}

export function loadPacking(): PackingData {
  return data as PackingData;
}
