import { signal } from "@preact/signals";
import { currentUser } from "../signals/auth";
import { api } from "../services/api";

const displayName = signal("");
const avatarUrl = signal("");
const tz = signal("UTC");
const saving = signal(false);
const saved = signal(false);
const initialized = signal(false);

function initForm() {
  if (initialized.value) return;
  const u = currentUser.value;
  if (!u) return;
  displayName.value = u.display_name || "";
  avatarUrl.value = u.avatar || "";
  initialized.value = true;
}

async function saveSettings() {
  saving.value = true;
  saved.value = false;
  try {
    await api("/auth/me/", {
      method: "PATCH",
      body: JSON.stringify({
        display_name: displayName.value,
        avatar: avatarUrl.value,
        timezone: tz.value,
      }),
    });
    if (currentUser.value) {
      currentUser.value = {
        ...currentUser.value,
        display_name: displayName.value,
        avatar: avatarUrl.value,
      };
    }
    saved.value = true;
    setTimeout(() => (saved.value = false), 2000);
  } catch {
    // handle error
  }
  saving.value = false;
}

export function Settings() {
  initForm();

  return (
    <div class="p-6 md:p-8 text-white max-w-2xl">
      <h1 class="text-2xl font-bold mb-6">Settings</h1>

      <div class="bg-surface-800 rounded-lg p-5 space-y-4">
        <div>
          <label class="block text-sm text-surface-200/60 mb-1">Display Name</label>
          <input
            type="text"
            value={displayName.value}
            onInput={(e) => (displayName.value = (e.target as HTMLInputElement).value)}
            class="w-full px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white focus:outline-none focus:border-primary-500"
          />
        </div>

        <div>
          <label class="block text-sm text-surface-200/60 mb-1">Avatar URL</label>
          <div class="flex gap-3 items-start">
            <input
              type="url"
              placeholder="https://example.com/avatar.png"
              value={avatarUrl.value}
              onInput={(e) => (avatarUrl.value = (e.target as HTMLInputElement).value)}
              class="flex-1 px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white placeholder-surface-400 focus:outline-none focus:border-primary-500"
            />
            {avatarUrl.value && (
              <img
                src={avatarUrl.value}
                alt="Avatar preview"
                class="w-10 h-10 rounded-full object-cover flex-shrink-0"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            )}
          </div>
        </div>

        <div>
          <label class="block text-sm text-surface-200/60 mb-1">Timezone</label>
          <select
            value={tz.value}
            onChange={(e) => (tz.value = (e.target as HTMLSelectElement).value)}
            class="w-full px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white focus:outline-none focus:border-primary-500"
          >
            {[
              "UTC",
              "America/New_York",
              "America/Chicago",
              "America/Denver",
              "America/Los_Angeles",
              "Europe/London",
              "Europe/Berlin",
              "Asia/Tokyo",
              "Asia/Shanghai",
              "Australia/Sydney",
            ].map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label class="block text-sm text-surface-200/60 mb-1">Email</label>
          <input
            type="email"
            value={currentUser.value?.email || ""}
            class="w-full px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-surface-400"
            readOnly
          />
        </div>

        <div class="flex items-center gap-3 pt-2">
          <button
            onClick={saveSettings}
            disabled={saving.value}
            class="px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 rounded-md text-sm font-medium transition-colors"
          >
            {saving.value ? "Saving..." : "Save Changes"}
          </button>
          {saved.value && (
            <span class="text-sm text-green-400">Settings saved!</span>
          )}
        </div>
      </div>
    </div>
  );
}
