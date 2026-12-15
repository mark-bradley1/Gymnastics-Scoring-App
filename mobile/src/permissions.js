// What each account role can do. The server enforces the same rules; these checks only decide
// which buttons and screens to show.
//   ADMIN:     everything
//   PARENT:    add, change, and delete their gymnasts; add/remove gymnasts in meets; enter scores;
//              create meets and gyms
//   SUPPORTER: family members and others who only add, change, and delete scores

export const ROLE_LABELS = {
  ADMIN: 'Admin',
  PARENT: 'Parent',
  SUPPORTER: 'Supporter',
};

// Every role, for an admin changing an account's role
export const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'PARENT', label: 'Parent' },
  { value: 'SUPPORTER', label: 'Supporter' },
];

// Roles a person can choose when they sign up (admin is never offered here)
export const SIGNUP_ROLE_OPTIONS = [
  {
    value: 'PARENT',
    label: 'Parent',
    description: 'Manage your gymnasts, add them to meets, and enter scores.',
  },
  {
    value: 'SUPPORTER',
    label: 'Supporter',
    description: 'Family members or others who only enter and correct scores.',
  },
];

// True when this account is one of the gymnast's linked parents
export const isLinkedTo = (gymnast, user) =>
  Boolean(gymnast && user) && (gymnast.parents || []).some((parent) => parent.id === user.id);

const isAdmin = (user) => user?.role === 'ADMIN';
const isParentOrAdmin = (user) => user?.role === 'ADMIN' || user?.role === 'PARENT';

// A parent can change a meet or gym they created. Admins can change any of them.
const wasCreatedBy = (item, user) => Boolean(item && user) && item.createdById === user.id;
export const canEditMeet = (meet, user) => isAdmin(user) || (isParentOrAdmin(user) && wasCreatedBy(meet, user));
export const canEditGym = (gym, user) => isAdmin(user) || (isParentOrAdmin(user) && wasCreatedBy(gym, user));

export const can = {
  isAdmin,
  // Parents and admins can create meets and gyms. Only admins change or delete them.
  createMeets: isParentOrAdmin,
  createGyms: isParentOrAdmin,
  manageMeets: isAdmin,
  manageGyms: isAdmin,
  manageAccounts: isAdmin,
  manageGymnasts: isParentOrAdmin,
  manageMeetEntries: isParentOrAdmin,
  enterScores: (user) => Boolean(user),
};
