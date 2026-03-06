import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { api } from "../services/api";

interface Member {
  id: number;
  email: string;
  display_name: string;
  avatar: string;
  role: string;
}

interface TeamData {
  id: number;
  name: string;
  slug: string;
  members: Member[];
}

const team = signal<TeamData | null>(null);
const inviteEmail = signal("");
const loading = signal(true);

async function loadTeam() {
  loading.value = true;
  try {
    const resp = await api<{ results: TeamData[] }>("/teams/");
    team.value = resp.results?.[0] || null;
  } catch {
    // Team endpoint may not exist yet
  }
  loading.value = false;
}

export function TeamOverview() {
  useEffect(() => {
    loadTeam();
  }, []);

  return (
    <div class="p-6 md:p-8 text-white max-w-4xl">
      <h1 class="text-2xl font-bold mb-6">Team</h1>

      {loading.value ? (
        <p class="text-surface-200/50">Loading...</p>
      ) : !team.value ? (
        <div class="bg-surface-800 rounded-lg p-6">
          <p class="text-surface-200/60">No team found. Create one to get started.</p>
        </div>
      ) : (
        <>
          <div class="bg-surface-800 rounded-lg p-5 mb-6">
            <h2 class="text-lg font-semibold">{team.value.name}</h2>
            <p class="text-sm text-surface-200/50 mt-1">Slug: {team.value.slug}</p>
          </div>

          {/* Invite */}
          <div class="bg-surface-800 rounded-lg p-5 mb-6">
            <h3 class="font-semibold mb-3">Invite Member</h3>
            <div class="flex gap-2">
              <input
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail.value}
                onInput={(e) => (inviteEmail.value = (e.target as HTMLInputElement).value)}
                class="flex-1 px-3 py-2 bg-surface-700 border border-surface-600 rounded-md text-sm text-white placeholder-surface-400 focus:outline-none focus:border-primary-500"
              />
              <button
                onClick={() => {
                  alert(`Invite sent to ${inviteEmail.value} (mock)`);
                  inviteEmail.value = "";
                }}
                class="px-4 py-2 bg-primary-600 hover:bg-primary-500 rounded-md text-sm font-medium transition-colors"
              >
                Invite
              </button>
            </div>
          </div>

          {/* Members */}
          <div class="bg-surface-800 rounded-lg p-5">
            <h3 class="font-semibold mb-3">Members</h3>
            <div class="space-y-3">
              {(team.value.members || []).map((m) => (
                <div key={m.id} class="flex items-center gap-3 p-3 bg-surface-700 rounded-md">
                  <div class="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-sm font-bold flex-shrink-0">
                    {(m.display_name || m.email)[0].toUpperCase()}
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium truncate">{m.display_name || m.email}</div>
                    <div class="text-xs text-surface-200/50">{m.email}</div>
                  </div>
                  <span class="text-xs bg-surface-600 px-2 py-1 rounded capitalize">{m.role}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
