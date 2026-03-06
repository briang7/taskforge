import { signal } from "@preact/signals";
import { api } from "../services/api";

export interface NotificationItem {
  id: number;
  title: string;
  body: string;
  task_id: number | null;
  read: boolean;
  created_at: string;
}

export const notifications = signal<NotificationItem[]>([]);
export const unreadCount = signal(0);

export async function loadNotifications() {
  const resp = await api<{ results: NotificationItem[] }>("/notifications/");
  notifications.value = resp.results || [];
}

export async function loadUnreadCount() {
  const resp = await api<{ count: number }>("/notifications/unread_count/");
  unreadCount.value = resp.count;
}

export async function markAsRead(id: number) {
  await api(`/notifications/${id}/read/`, { method: "POST" });
  notifications.value = notifications.value.map((n) =>
    n.id === id ? { ...n, read: true } : n
  );
  unreadCount.value = Math.max(0, unreadCount.value - 1);
}

export async function markAllRead() {
  await api("/notifications/mark_all_read/", { method: "POST" });
  notifications.value = notifications.value.map((n) => ({ ...n, read: true }));
  unreadCount.value = 0;
}
