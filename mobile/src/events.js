// Labels for the Event enum values used by the backend
export const EVENT_LABELS = {
  VAULT: 'Vault',
  UNEVEN_BARS: 'Uneven Bars',
  BALANCE_BEAM: 'Balance Beam',
  FLOOR_EXERCISE: 'Floor Exercise',
  POMMEL_HORSE: 'Pommel Horse',
  STILL_RINGS: 'Still Rings',
  PARALLEL_BARS: 'Parallel Bars',
  HORIZONTAL_BAR: 'High Bar',
};

const WOMENS_EVENTS = ['VAULT', 'UNEVEN_BARS', 'BALANCE_BEAM', 'FLOOR_EXERCISE'];
const MENS_EVENTS = ['FLOOR_EXERCISE', 'POMMEL_HORSE', 'STILL_RINGS', 'VAULT', 'PARALLEL_BARS', 'HORIZONTAL_BAR'];

// Shows the apparatus for a gymnast's gender. Unknown gender shows every event.
export function eventsForGender(gender) {
  const g = (gender || '').trim().toLowerCase();
  if (g.startsWith('f') || g.startsWith('w')) return WOMENS_EVENTS;
  if (g.startsWith('m')) return MENS_EVENTS;
  return Object.keys(EVENT_LABELS);
}

export function formatScore(value) {
  return Number(value).toFixed(3);
}
