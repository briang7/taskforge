import { LocationProvider, Router, Route, useLocation } from "preact-iso";
import { useEffect } from "preact/hooks";
import { signal } from "@preact/signals";
import { isAuthenticated, loadUser } from "./signals/auth";
import { LoginForm } from "./components/auth/LoginForm";
import { RegisterForm } from "./components/auth/RegisterForm";
import { AppShell } from "./components/layout/AppShell";
import { Dashboard } from "./components/Dashboard";
import { TeamOverview } from "./components/TeamOverview";
import { ProjectOverview } from "./components/ProjectOverview";
import { Settings } from "./components/Settings";

const showRegister = signal(false);

function AuthPage() {
  return (
    <div class="min-h-screen flex flex-col items-center justify-center bg-surface-900 px-4">
      <h1 class="text-4xl font-bold text-white mb-2">TaskForge</h1>
      <p class="text-surface-200/60 mb-8">Project management, reimagined.</p>
      {showRegister.value ? <RegisterForm /> : <LoginForm />}
      <button
        onClick={() => (showRegister.value = !showRegister.value)}
        class="mt-4 text-sm text-primary-500 hover:text-primary-400"
      >
        {showRegister.value ? "Already have an account? Sign in" : "Need an account? Register"}
      </button>
    </div>
  );
}

function AuthGuard({ children }: { children: any }) {
  const { route } = useLocation();

  useEffect(() => {
    loadUser().then(() => {
      if (!isAuthenticated.value) route("/");
    });
  }, []);

  if (!isAuthenticated.value) return null;
  return <AppShell>{children}</AppShell>;
}

function AppDashboard() {
  return (
    <AuthGuard>
      <Dashboard />
    </AuthGuard>
  );
}

function ProjectPage({ id }: { id: string }) {
  return (
    <AuthGuard>
      <ProjectOverview projectId={id} />
    </AuthGuard>
  );
}

function TeamPage() {
  return (
    <AuthGuard>
      <TeamOverview />
    </AuthGuard>
  );
}

function SettingsPage() {
  return (
    <AuthGuard>
      <Settings />
    </AuthGuard>
  );
}

export function App() {
  return (
    <LocationProvider>
      <Router>
        <Route path="/" component={AuthPage} />
        <Route path="/app" component={AppDashboard} />
        <Route path="/app/team" component={TeamPage} />
        <Route path="/app/settings" component={SettingsPage} />
        <Route path="/app/project/:id" component={ProjectPage} />
      </Router>
    </LocationProvider>
  );
}
