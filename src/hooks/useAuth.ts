import { useState, useEffect } from 'react';
import { getAuth, FirebaseAuthTypes } from '@react-native-firebase/auth';

export function useAuth() {
  const [user, setUser] = useState<FirebaseAuthTypes.User | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // onAuthStateChanged fires immediately with current state,
    // then again whenever auth changes (sign in / sign out)
    const unsubscribe = getAuth().onAuthStateChanged((u) => {
      setUser(u);
      if (initializing) setInitializing(false);
    });

    // cleanup: remove the listener when component unmounts
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { user, initializing };
}
