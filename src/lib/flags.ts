// Country name (as written in the data) → flag file in public/flags (from flag-icons, MIT).
// A country with no entry simply gets no flag.
const codes: Record<string, string> = {
  'السعودية': 'sa',
  'الكويت': 'kw',
  'سوريا': 'sy',
  'الإمارات': 'ae',
  'قطر': 'qa',
  'البحرين': 'bh',
  'عُمان': 'om',
  'عمان': 'om',
  'الأردن': 'jo',
};

export const flagCode = (country?: string) => (country ? codes[country.trim()] : undefined);
