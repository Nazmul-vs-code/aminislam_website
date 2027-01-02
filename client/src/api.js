const BASE = import.meta.env.VITE_API_URL || "";

export async function api(path, options = {}) {
  if (!BASE && path.startsWith("/api/")) {
    throw new Error("The API is not configured. Add VITE_API_URL in Vercel and redeploy.");
  }

  const response = await fetch(`${BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error("The API returned an invalid response. Check VITE_API_URL and backend hosting.");
  }

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
