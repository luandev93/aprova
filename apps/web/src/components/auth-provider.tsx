"use client";

import { type User, onAuthStateChanged } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";

import { getFirebaseAuth } from "@/lib/firebase";

type AuthState = {
  user: User | null;
  loading: boolean;
};

const AuthContext = createContext<AuthState>({ user: null, loading: true });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    try {
      return onAuthStateChanged(getFirebaseAuth(), (user) => {
        setState({ user, loading: false });
      });
    } catch (err) {
      // Firebase isn't configured yet (see apps/web/.env.example) — treat as
      // signed-out instead of crashing every page in the app. Deferred so
      // this doesn't set state synchronously within the effect body.
      console.error("Firebase auth unavailable:", err);
      queueMicrotask(() => setState({ user: null, loading: false }));
    }
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  return useContext(AuthContext);
}
