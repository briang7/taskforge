import { LocationProvider, Router, Route } from "preact-iso";

function Home() {
  return (
    <div class="min-h-screen flex items-center justify-center bg-surface-900 text-white">
      <h1 class="text-4xl font-bold">TaskForge</h1>
    </div>
  );
}

export function App() {
  return (
    <LocationProvider>
      <Router>
        <Route path="/" component={Home} />
      </Router>
    </LocationProvider>
  );
}
