// Shared language setup, cut down from berybikeco-website/src/i18n/ui.ts.
// When this tool moves into the website, delete this file and use the website's ui.ts.

export type Lang = 'th' | 'en';

export const ui = {
  th: {
    meta: {
      title: 'เตรียมของออกทริปจักรยาน · Bery Bike & Co',
      description: 'ใส่ข้อมูลทริป แล้วรับรายการของที่ต้องเตรียมและวิธีจัดของลงกระเป๋าบนจักรยาน',
    },
    switchLang: 'English',
  },
  en: {
    meta: {
      title: 'What to bring on a bike trip · Bery Bike & Co',
      description: 'Tell us about your trip and get a packing list, plus where each item goes on the bike.',
    },
    switchLang: 'ภาษาไทย',
  },
} as const;
