"use client";

/**
 * Admin session, backed by the jk-handlooms API (POST /api/admin/auth/login, GET /me, POST /logout).
 *
 * The session itself is an httpOnly cookie the browser cannot read; this module only mirrors who
 * is signed in so the UI can show their name and hide sections their role cannot use. Real access
 * control happens on the API, which checks the session and role on every admin request.
 */
import { useSyncExternalStore } from "react";
import { api, ApiError, SESSION_EXPIRED_EVENT, type AdminSession } from "./api";
import type { Permission } from "./data/types";
import { clearResources } from "./data/remote";

export type Session = AdminSession;

type State = { status: "unknown" | "checking" } | { status: "signed-in"; session: Session } | { status: "signed-out" };
let state: State = { status: "unknown" };
const listeners = new Set<() => void>();
const set = (next: State) => { state = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

if (typeof window !== "undefined") {
  window.addEventListener(SESSION_EXPIRED_EVENT, () => { if (state.status === "signed-in") { clearResources(); set({ status: "signed-out" }); } });
}

/** Asks the API who is signed in. Network errors leave the user signed out with the error re-thrown. */
export async function checkSession(): Promise<Session | null> {
  set({ status: "checking" });
  try {
    const { admin } = await api.auth.me();
    set({ status: "signed-in", session: admin });
    return admin;
  } catch (error) {
    set({ status: "signed-out" });
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function signIn(email: string, password: string): Promise<Session> {
  const { admin } = await api.auth.login(email, password);
  clearResources();
  set({ status: "signed-in", session: admin });
  return admin;
}

export async function signOut() {
  try { await api.auth.logout(); } catch { /* the cookie is cleared server-side when reachable; sign out locally regardless */ }
  clearResources();
  set({ status: "signed-out" });
}

export function useAuthState() {
  return useSyncExternalStore(subscribe, () => state, () => state);
}

export function useSession(): Session | null {
  const s = useAuthState();
  return s.status === "signed-in" ? s.session : null;
}

/** UI-only permission check (the API enforces the same rules). */
export const can = (session: Session | null, permission: Permission) =>
  !!session && (session.permissions.includes("*") || session.permissions.includes(permission));
