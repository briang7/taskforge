import { signal } from "@preact/signals";
import { useLocation } from "preact-iso";
import { register } from "../../signals/auth";

const email = signal("");
const password = signal("");
const displayName = signal("");
const error = signal("");
const loading = signal(false);

export function RegisterForm() {
  const { route } = useLocation();

  async function handleSubmit(e: Event) {
    e.preventDefault();
    error.value = "";
    loading.value = true;
    try {
      await register(email.value, password.value, displayName.value);
      route("/app");
    } catch (err) {
      error.value = "Registration failed. Try a different email.";
    } finally {
      loading.value = false;
    }
  }

  return (
    <form onSubmit={handleSubmit} class="w-full max-w-sm space-y-4">
      <h2 class="text-2xl font-bold text-white">Create Account</h2>
      {error.value && (
        <p class="text-red-400 text-sm">{error.value}</p>
      )}
      <input
        type="text"
        placeholder="Display Name"
        value={displayName.value}
        onInput={(e) => (displayName.value = (e.target as HTMLInputElement).value)}
        class="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-200/50 focus:outline-none focus:border-primary-500"
        required
      />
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
        placeholder="Password (min 8 characters)"
        value={password.value}
        onInput={(e) => (password.value = (e.target as HTMLInputElement).value)}
        class="w-full px-4 py-2.5 bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-200/50 focus:outline-none focus:border-primary-500"
        required
        minLength={8}
      />
      <button
        type="submit"
        disabled={loading.value}
        class="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
      >
        {loading.value ? "Creating account..." : "Create Account"}
      </button>
    </form>
  );
}
