import { createContext, useContext } from 'react';

// Holds the signed-in parent (from GET /users/me) and the sign-out action
export const AuthContext = createContext({ user: null, signOut: () => {} });

export function useAuth() {
  return useContext(AuthContext);
}
