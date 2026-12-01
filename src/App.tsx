
import { useEffect, useState } from 'react';

import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

import { auth, db } from './lib/firebase';
import { logoutAdmin } from './services/adminAuth';

import AdminLogin from './components/auth/AdminLogin';
import Dashboard from './components/dashboard/Dashboard';

function App() {
  const [admin, setAdmin] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setAdmin(null);
        setChecking(false);
        return;
      }

      try {
        const userRef = doc(db, 'users', user.uid);
        const userSnapshot = await getDoc(userRef);

        if (
          userSnapshot.exists() &&
          userSnapshot.data().role === 'admin'
        ) {
          setAdmin(user);
        } else {
          await logoutAdmin();
          setAdmin(null);
        }
      } catch (error) {
        console.error('Admin verification failed:', error);
        await logoutAdmin();
        setAdmin(null);
      } finally {
        setChecking(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (checking) {
    return <div style={{ padding: 40 }}>Checking access...</div>;
  }

  if (!admin) {
    return <AdminLogin />;
  }

 return (
  <Dashboard
    adminEmail={admin.email ?? ''}
    onLogout={logoutAdmin}
  />
);

}

export default App;
