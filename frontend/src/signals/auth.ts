import { signal, computed } from "@preact/signals";
import { api, setToken } from "../services/api";

export interface User {
  id: number;
  email: string;
  display_name: string;
  avatar: string;
}

export const currentUser = signal<User | null>(null);
export const isAuthenticated = computed(() => currentUser.value !== null);

export async function login(email: string, password: string) {
  const data = await api<{ access: string; refresh: string; user: User }>("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.access);
  localStorage.setItem("tf_refresh", data.refresh);
  currentUser.value = data.user;
}

export async function register(email: string, password: string, displayName: string) {
  const data = await api<{ access: string; refresh: string; user: User }>("/auth/register/", {
    method: "POST",
    body: JSON.stringify({ email, password, display_name: displayName }),
  });
  setToken(data.access);
  localStorage.setItem("tf_refresh", data.refresh);
  currentUser.value = data.user;
}

export async function loadUser() {
  try {
    currentUser.value = await api<User>("/auth/me/");
  } catch {
    currentUser.value = null;
  }
}

export function logout() {
  setToken(null);
  localStorage.removeItem("tf_refresh");
  currentUser.value = null;
}
