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

/*
 * Demo login, for deployments with no API behind /api yet (the proxy answers 404 or the API is
 * unreachable). Only then are the demo credentials below accepted, and only in this browser: it
 * opens the in-browser demo store, not real data, and grants no access to any API. Once a real API
 * is connected it answers the login itself and this path is never taken. Set
 * NEXT_PUBLIC_DEMO_LOGIN=false to turn it off entirely.
 */
export const DEMO_LOGIN = { email: "owner@jkhandlooms.in", password: "handloom123" } as const;
const DEMO_ENABLED = process.env.NEXT_PUBLIC_DEMO_LOGIN !== "false";
const DEMO_KEY = "jk-admin-demo-session";
const DEMO_SESSION: Session = { id: "adm_1", email: DEMO_LOGIN.email, name: "Demo Owner", role: "owner", permissions: ["*"] };

/** True when the error means there is no API to ask (not deployed, or down). */
const apiMissing = (error: unknown) => error instanceof ApiError && (error.status === 404 || error.status === 0);

function readDemoSession(): Session | null {
  if (!DEMO_ENABLED || typeof window === "undefined") return null;
  try { return localStorage.getItem(DEMO_KEY) ? DEMO_SESSION : null; } catch { return null; }
}
function writeDemoSession(on: boolean) {
  try { if (on) localStorage.setItem(DEMO_KEY, "1"); else localStorage.removeItem(DEMO_KEY); } catch { /* ignore */ }
}

/** Asks the API who is signed in. Network errors leave the user signed out with the error re-thrown. */
export async function checkSession(): Promise<Session | null> {
  const demo = readDemoSession();
  if (demo) { set({ status: "signed-in", session: demo }); return demo; }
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
  let admin: Session;
  try {
    ({ admin } = await api.auth.login(email, password));
  } catch (error) {
    if (!DEMO_ENABLED || !apiMissing(error)) throw error;
    if (email.trim().toLowerCase() !== DEMO_LOGIN.email || password !== DEMO_LOGIN.password) {
      throw new ApiError("The server isn't connected yet. Use the demo login shown below.", 401);
    }
    writeDemoSession(true);
    admin = DEMO_SESSION;
  }
  clearResources();
  set({ status: "signed-in", session: admin });
  return admin;
}

export async function signOut() {
  if (readDemoSession()) {
    writeDemoSession(false);
    clearResources();
    set({ status: "signed-out" });
    return;
  }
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
