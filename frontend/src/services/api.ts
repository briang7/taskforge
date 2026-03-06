const API_BASE = "/api/v1";

let accessToken: string | null = null;

export function setToken(token: string | null) {
  accessToken = token;
  if (token) localStorage.setItem("tf_token", token);
  else localStorage.removeItem("tf_token");
}

export function getToken(): string | null {
  return accessToken || localStorage.getItem("tf_token");
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const resp = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (resp.status === 401) {
    const refreshToken = localStorage.getItem("tf_refresh");
    if (refreshToken) {
      const refreshResp = await fetch(`${API_BASE}/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
      });
      if (refreshResp.ok) {
        const data = await refreshResp.json();
        setToken(data.access);
        headers["Authorization"] = `Bearer ${data.access}`;
        const retry = await fetch(`${API_BASE}${path}`, { ...options, headers });
        return retry.json();
      }
    }
    setToken(null);
    localStorage.removeItem("tf_refresh");
    window.location.href = "/";
  }

  if (!resp.ok) throw new Error(await resp.text());
  return resp.json();
}
