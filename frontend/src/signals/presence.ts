import { signal } from "@preact/signals";

export interface ActiveUser {
  id: number;
  display_name: string;
  avatar: string;
}

export const activeUsers = signal<ActiveUser[]>([]);

export function handlePresenceJoin(user: ActiveUser) {
  if (!activeUsers.value.find((u) => u.id === user.id)) {
    activeUsers.value = [...activeUsers.value, user];
  }
}

export function handlePresenceLeave(userId: number) {
  activeUsers.value = activeUsers.value.filter((u) => u.id !== userId);
}
