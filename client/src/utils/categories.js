export const CATEGORIES = [
  { value: 'FOOD',          label: 'Food & Drink',   color: '#f97316' },
  { value: 'TRAVEL',        label: 'Travel',         color: '#3b82f6' },
  { value: 'RENT',          label: 'Rent',           color: '#8b5cf6' },
  { value: 'UTILITIES',     label: 'Utilities',      color: '#06b6d4' },
  { value: 'ENTERTAINMENT', label: 'Entertainment',  color: '#ec4899' },
  { value: 'SHOPPING',      label: 'Shopping',       color: '#f59e0b' },
  { value: 'HEALTH',        label: 'Health',         color: '#10b981' },
  { value: 'OTHER',         label: 'Other',          color: '#6b7280' },
];

export const getCategoryMeta = (value) =>
  CATEGORIES.find((c) => c.value === value) || CATEGORIES[CATEGORIES.length - 1];
