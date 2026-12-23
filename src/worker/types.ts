export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface Fetcher {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  GEMINI_API_KEY?: string;
}

export interface UserSettingsRow {
  user_id: string;
  entry_date: string;
  dorm_address: string;
  checklist_done_ids_json: string;
  icebreaker_done_ids_json: string;
  packing_done_ids_json: string;
  mood_logs_json: string;
  updated_at: string;
}
