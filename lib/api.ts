const API_BASE = process.env.NEXT_PUBLIC_API_URL;

type FetchOptions = RequestInit & {
  params?: Record<string, string>;
  /** Pass session.user.expressToken here to authenticate against the Express backend */
  token?: string;
};

export async function apiFetch<T = any>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<{ success: boolean; data?: T; message?: string; error?: string }> {
  const { params, token, ...init } = options;

  let url = `${API_BASE}${endpoint}`;
  if (params) {
    const searchParams = new URLSearchParams(params);
    url += `?${searchParams}`;
  }

  const headers: Record<string, string> = {
    ...(init.headers as Record<string, string>),
  };

  if (!(init.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  // Attach the Express JWT so the backend identifier middleware can verify it
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers,
  });

  let json: { success?: boolean; data?: T; message?: string; error?: string };
  try {
    json = await res.json();
  } catch (parseErr) {
    throw new Error(
      `apiFetch: non-JSON response (status ${res.status}) from ${endpoint}: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`
    );
  }

  if (!res.ok || json.success === false) {
    console.error('[apiFetch] non-OK response', {
      endpoint,
      status: res.status,
      body: json,
    });
  }

  return json;
}
