import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import { saveUserProfile, updateFcmToken } from '../services/store';
import { registerForPushNotificationsAsync } from '../services/notifications';
import type { UserProfile, UserRole } from '../types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDealer: boolean;
  signIn: (email: string, password: string, expectedRole: 'customer' | 'dealer') => Promise<void>;
  register: (params: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'customer' | 'dealer';
    businessName?: string;
    gstNumber?: string;
    referredBy?: string;
  }) => Promise<void>;
  demoLogin: (role: 'customer' | 'dealer') => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function makeReferralCode(name: string): string {
  const prefix = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 5) || 'PURE';
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}${num}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }
    const firestore = db;
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      const snap = await getDoc(doc(firestore, 'users', fbUser.uid));
      if (snap.exists()) {
        setUser(snap.data() as UserProfile);
      }
      setLoading(false);

      const token = await registerForPushNotificationsAsync();
      if (token) {
        await updateFcmToken(fbUser.uid, token).catch(() => {});
      }
    });
    return unsub;
  }, []);

  const signIn = async (email: string, password: string, expectedRole: 'customer' | 'dealer') => {
    if (isFirebaseConfigured && auth && db) {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const snap = await getDoc(doc(db, 'users', cred.user.uid));
      if (snap.exists()) {
        setUser(snap.data() as UserProfile);
        return;
      }
    }
    await demoLogin(expectedRole, email);
  };

  const register = async (params: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: 'customer' | 'dealer';
    businessName?: string;
    gstNumber?: string;
    referredBy?: string;
  }) => {
    const uid =
      isFirebaseConfigured && auth
        ? (await createUserWithEmailAndPassword(auth, params.email.trim(), params.password)).user.uid
        : `user-${Date.now()}`;

    const profile: UserProfile = {
      uid,
      name: params.name.trim(),
      email: params.email.trim(),
      phone: params.phone.trim(),
      role: params.role as UserRole,
      ...(params.role === 'dealer'
        ? {
            dealerStatus: 'pending',
            businessName: params.businessName?.trim() || params.name.trim(),
            gstNumber: params.gstNumber?.trim() || '',
          }
        : {}),
      referralCode: makeReferralCode(params.name),
      ...(params.referredBy?.trim() ? { referredBy: params.referredBy.trim().toUpperCase() } : {}),
      referralCredits: params.referredBy?.trim() ? 500 : 0,
      createdAt: new Date().toISOString(),
    };
    await saveUserProfile(profile);
    setUser(profile);
  };

  const demoLogin = async (role: 'customer' | 'dealer', customEmail?: string) => {
    const profile: UserProfile =
      role === 'dealer'
        ? {
            uid: 'dealer-pure-care',
            name: 'Meera Nair',
            email: customEmail || 'meera@purecaretraders.in',
            phone: '+91 98450 77821',
            role: 'dealer',
            dealerStatus: 'approved',
            businessName: 'PureCare Water Solutions',
            gstNumber: '29AABCP5678K1Z2',
            referralCode: 'PURECARE15',
            referralCredits: 1500,
            createdAt: new Date().toISOString(),
          }
        : {
            uid: 'cust-demo-01',
            name: 'Ananya Verma',
            email: customEmail || 'ananya.verma@example.com',
            phone: '+91 98111 22334',
            role: 'customer',
            referralCode: 'ANANYA500',
            referralCredits: 500,
            createdAt: new Date().toISOString(),
          };
    await saveUserProfile(profile);
    setUser(profile);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await fbSignOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDealer: user?.role === 'dealer',
        signIn,
        register,
        demoLogin,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
