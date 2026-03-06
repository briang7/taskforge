import { currentUser, logout } from "../../signals/auth";
import { useLocation } from "preact-iso";
import { Sidebar } from "./Sidebar";
import { OfflineBanner } from "./OfflineBanner";

export function AppShell({ children }: { children: any }) {
  const { route } = useLocation();
  const user = currentUser.value;

  function handleLogout() {
    logout();
    route("/");
  }

  return (
    <div class="min-h-screen flex flex-col bg-surface-900">
      <OfflineBanner />

      <div class="flex flex-1">
        {/* Sidebar */}
        <Sidebar />

        {/* Main content area */}
        <div class="flex-1 flex flex-col">
          {/* Top bar */}
          <header class="h-14 bg-surface-800 border-b border-surface-700 flex items-center justify-between px-6">
            <div class="flex items-center gap-4">
              {/* Timer widget slot */}
              <div id="timer-slot" />
            </div>

            <div class="flex items-center gap-4">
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

          {/* Page content */}
          <main class="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
