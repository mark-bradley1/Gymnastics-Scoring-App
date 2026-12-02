// Dropdown choices for gymnast profiles. These must match the backend validation in GymnastDTO.
export const LEVEL_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: String(i + 1),
  label: `Level ${i + 1}`,
}));

export const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
];

// Shows "Level 4" for stored value "4". Other text is shown as-is.
export function formatLevel(level) {
  if (level && /^\d+$/.test(level)) return `Level ${level}`;
  return level || '';
}
