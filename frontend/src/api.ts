// Every API call goes through here. A hardcoded http://localhost:8000 in a
// component works in dev and breaks the instant it is deployed.
const BASE = (import.meta.env.VITE_API_URL ?? '') + '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export async function getJson<T>(path: string): Promise<T> {
  return request<T>(path);
}

export async function postJson<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export async function putJson<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export async function deleteJson(path: string): Promise<void> {
  await request<void>(path, { method: 'DELETE' });
}

export interface Note {
  id: number;
  content: string;
  created_at: string;
  updated_at: string;
}

export const notesApi = {
  list: () => getJson<Note[]>('/notes'),
  create: () => postJson<Note>('/notes'),
  get: (id: number) => getJson<Note>(`/notes/${id}`),
  update: (id: number, content: string) => putJson<Note>(`/notes/${id}`, { content }),
  remove: (id: number) => deleteJson(`/notes/${id}`),
};
