import { currentUser, logout } from "../../signals/auth";
import { syncStatus, pendingCount } from "../../signals/sync";
import { useLocation } from "preact-iso";
import { Sidebar } from "./Sidebar";
import { OfflineBanner } from "./OfflineBanner";
import { Timer } from "../time/Timer";
import { ConflictDialog } from "../shared/ConflictDialog";

const syncStatusConfig: Record<string, { color: string; label: string }> = {
  synced: { color: "bg-green-500", label: "Synced" },
  syncing: { color: "bg-blue-500 animate-pulse", label: "Syncing..." },
  offline: { color: "bg-amber-500", label: "Offline" },
  conflict: { color: "bg-red-500", label: "Conflicts" },
};

export function AppShell({ children }: { children: any }) {
  const { route } = useLocation();
  const user = currentUser.value;

  function handleLogout() {
    logout();
    route("/");
  }

  const status = syncStatusConfig[syncStatus.value] || syncStatusConfig.synced;

  return (
    <div class="min-h-screen flex flex-col bg-surface-900">
      <OfflineBanner />
      <ConflictDialog />

      <div class="flex flex-1">
        <Sidebar />

        <div class="flex-1 flex flex-col">
          <header class="h-14 bg-surface-800 border-b border-surface-700 flex items-center justify-between px-6">
            <div class="flex items-center gap-4">
              <Timer />
            </div>

            <div class="flex items-center gap-4">
              {/* Sync status */}
              <div class="flex items-center gap-1.5" title={status.label}>
                <div class={`w-2 h-2 rounded-full ${status.color}`} />
                {pendingCount.value > 0 && (
                  <span class="text-xs text-surface-200/40">{pendingCount.value}</span>
                )}
              </div>

              {/* Notification bell slot */}
              <div id="notification-slot" />

              {/* User avatar & menu */}
              <div class="flex items-center gap-2">
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.display_name}
                    class="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div class="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-medium">
                    {user?.display_name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                )}
                {user && (
                  <span class="text-sm text-surface-200/70 hidden sm:block">
                    {user.display_name}
                  </span>
                )}
                <button
                  onClick={handleLogout}
                  class="text-xs text-surface-200/40 hover:text-white ml-2"
                >
                  Logout
                </button>
              </div>
            </div>
          </header>

          <main class="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
