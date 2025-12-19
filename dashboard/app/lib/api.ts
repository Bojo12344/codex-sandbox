const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:4000";

async function fetchJson(path: string, options?: RequestInit) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json();
}

export function getLogs() {
  return fetchJson("/api/logs");
}

export function getSettings() {
  return fetchJson("/api/settings");
}

export function saveSettings(body: unknown, adminPassword: string) {
  return fetchJson("/api/settings", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "x-admin-password": adminPassword },
  });
}

export function getProfile() {
  return fetchJson("/api/profile");
}

export function saveProfile(body: unknown, adminPassword: string) {
  return fetchJson("/api/profile", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "x-admin-password": adminPassword },
  });
}

export function sandboxJudge(body: unknown, adminPassword: string) {
  return fetchJson("/api/sandbox/judge", {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "x-admin-password": adminPassword },
  });
}
