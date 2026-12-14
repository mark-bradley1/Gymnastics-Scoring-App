const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Turns "2026-11-14" into a local Date (avoids time zone shifts)
export function parseIsoDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// "2026-11-14" -> "Sat, Nov 14, 2026"
export function formatMeetDate(iso) {
  const d = parseIsoDate(iso);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

// Shows a meet's date or date range.
// Single day: "Sat, Dec 5, 2026". Same month: "Dec 5-6, 2026". Otherwise both full dates.
export function formatMeetDates(meet) {
  if (!meet) return '';
  if (!meet.endDate || meet.endDate === meet.date) return formatMeetDate(meet.date);

  const start = parseIsoDate(meet.date);
  const end = parseIsoDate(meet.endDate);
  const sameMonth = start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth();
  if (sameMonth) {
    return `${MONTHS[start.getMonth()]} ${start.getDate()}-${end.getDate()}, ${start.getFullYear()}`;
  }
  return `${formatMeetDate(meet.date)} - ${formatMeetDate(meet.endDate)}`;
}

// The last day of a meet, used to decide whether it is still upcoming
export function meetLastDay(meet) {
  return meet.endDate || meet.date;
}

// Fixes date typing on blur: "20261205" (or "2026-12-05", "2026/12/05") becomes "2026-12-05".
// Input that isn't a real date is returned unchanged so the form can show its own error.
export function normalizeIsoDateInput(text) {
  const value = (text || '').trim();
  const digits = value.replace(/[-/.\s]/g, '');
  if (!/^\d{8}$/.test(digits)) return value;

  const year = Number(digits.slice(0, 4));
  const month = Number(digits.slice(4, 6));
  const day = Number(digits.slice(6, 8));
  const check = new Date(year, month - 1, day);
  const isRealDate = check.getFullYear() === year && check.getMonth() === month - 1 && check.getDate() === day;
  if (!isRealDate) return value;

  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

// Age in whole years on today's date, from a "YYYY-MM-DD" birth date. Null if the date isn't valid.
export function ageFromIsoDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return null;
  const birth = parseIsoDate(iso);
  if (Number.isNaN(birth.getTime())) return null;
  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  const hadBirthdayYet =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hadBirthdayYet) years -= 1;
  return years;
}

// Today's date as "YYYY-MM-DD" in the phone's time zone
export function todayIso() {
  const t = new Date();
  const mm = String(t.getMonth() + 1).padStart(2, '0');
  const dd = String(t.getDate()).padStart(2, '0');
  return `${t.getFullYear()}-${mm}-${dd}`;
}

export function isUpcoming(iso) {
  return iso >= todayIso();
}

export function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

// Short label for lists: "SLGC" if the gym has an abbreviation, otherwise the full name
export function gymShortLabel(gym) {
  if (!gym) return '';
  return gym.abbreviation || gym.name;
}

// Full label for pickers: "Saint Louis Gym Center (SLGC)"
export function gymFullLabel(gym) {
  if (!gym) return '';
  return gym.abbreviation ? `${gym.name} (${gym.abbreviation})` : gym.name;
}

// Place number to words: 1 -> "1st", 2 -> "2nd", 3 -> "3rd", 4 -> "4th", 11 -> "11th", 21 -> "21st"
export function ordinal(n) {
  const lastTwo = n % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export function todayLabel() {
  const t = new Date();
  return `${DAYS[t.getDay()]}, ${MONTHS[t.getMonth()]} ${t.getDate()}`;
}
