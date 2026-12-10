import { onAuthStateChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { checkIsAuthorizedAdmin } from '../services/authService';
import { auth, isFirebaseConfigured } from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(!isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setUser(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      const authorized = await checkIsAuthorizedAdmin(currentUser);
      setUser(currentUser);
      setIsAdmin(authorized);
      setAuthReady(true);
    });

    return () => unsubscribe();
  }, []);

  const refreshAuth = async () => {
    if (!auth) {
      setUser(null);
      setIsAdmin(false);
      return false;
    }
    const currentUser = auth.currentUser;
    if (!currentUser) {
      setUser(null);
      setIsAdmin(false);
      return false;
    }
    const authorized = await checkIsAuthorizedAdmin(currentUser);
    setUser(currentUser);
    setIsAdmin(authorized);
    return authorized;
  };

  return (
    <AuthContext.Provider value={{ user, isAdmin, authReady, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
