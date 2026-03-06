import { signal } from "@preact/signals";
import { useLocation } from "preact-iso";
import { login } from "../../signals/auth";

const email = signal("");
const password = signal("");
const error = signal("");
const loading = signal(false);

export function LoginForm() {
  const { route } = useLocation();

  async function handleSubmit(e: Event) {
    e.preventDefault();
    error.value = "";
    loading.value = true;
    try {
      await login(email.value, password.value);
      route("/app");
    } catch (err) {
      error.value = "Invalid email or password";
    } finally {
      loading.value = false;
    }
  }

  return (
    <form onSubmit={handleSubmit} class="w-full max-w-sm space-y-4">
      <h2 class="text-2xl font-bold text-white">Sign In</h2>
      {error.value && (
        <p class="text-red-400 text-sm">{error.value}</p>
      )}
      <input
        type="email"
        placeholder="Email"
        value={email.value}
        onInput={(e) => (email.value = (e.target as HTMLInputElement).value)}
        class="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-200/50 focus:outline-none focus:border-primary-500"
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={password.value}
        onInput={(e) => (password.value = (e.target as HTMLInputElement).value)}
        class="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-200/50 focus:outline-none focus:border-primary-500"
        required
      />
      <button
        type="submit"
        disabled={loading.value}
        class="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
      >
        {loading.value ? "Signing in..." : "Sign In"}
      </button>

      <div class="mt-6 p-4 bg-surface-800/50 border border-surface-700 rounded-lg">
        <p class="text-xs text-surface-400 font-medium uppercase tracking-wide mb-3">Demo Accounts</p>
        <div class="space-y-2">
          {[
            { name: "Alice Chen", mail: "alice@taskforge.dev" },
            { name: "Bob Martinez", mail: "bob@taskforge.dev" },
          ].map((u) => (
            <button
              key={u.mail}
              type="button"
              onClick={() => { email.value = u.mail; password.value = "password123"; }}
              class="w-full flex items-center justify-between px-3 py-2 rounded-md bg-surface-700/50 hover:bg-surface-700 transition-colors text-left"
            >
              <span class="text-sm text-white">{u.name}</span>
              <span class="text-xs text-surface-400">{u.mail}</span>
            </button>
          ))}
          <p class="text-xs text-surface-500 mt-1">Password: password123</p>
        </div>
      </div>
    </form>
  );
}
