"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { UserRole } from "@/lib/auth";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  xp: number;
  coins: number;
  badges: number;
  linkCode: string | null;
  plan: string;
  aiRequestsToday: number;
  aiDailyLimit: number;
  ownedTitles?: string[];
  group: { id: string; name: string; schedule: string; inviteCode: string } | null;
  children?: Array<{
    id: string;
    name: string;
    email: string;
    xp: number;
    coins: number;
    badges: number;
    plan: string;
    aiRequestsToday: number;
    aiDailyLimit: number;
    linkCode: string | null;
    group: { id: string; name: string; schedule: string } | null;
  }>;
}

interface UserContextValue {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  logout: async () => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active) setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.assign("/login");
  }, []);

  return (
    <UserContext.Provider
      value={{ user, loading, refreshUser, logout }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
