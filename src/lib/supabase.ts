import { createClient, RealtimeChannel, type SupabaseClient, type User, type Session, type AuthChangeEvent } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  // Fails loudly at startup instead of producing a confusing runtime error
  // the first time someone tries to upload.
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill in your project values."
  );
}

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/** Name of the public storage bucket that holds uploaded .raidioboard files. */
export const RAIDIOBOARD_BUCKET = "raidioboards";

export interface RaidioboardEntry {
  /** Storage object name (also the file name shown in the UI). */
  name: string;
  /** ISO timestamp of when the object was created. */
  createdAt: string;
  /** File size in bytes, if known. */
  size: number | null;
  /** Public URL for downloading the file. */
  publicUrl: string;
}

export interface RaidioChatMessage {
  id: string;
  author: string;
  text: string;
  created_at?: string;
}

/**
 * Fetches the latest `limit` chat messages, ordered oldest-first.
 */
export async function fetchChatMessages(limit: number): Promise<RaidioChatMessage[]> {
  const { data, error } = await supabase
    .from('chat_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    throw new Error(`Chat-Nachrichten konnten nicht geladen werden: ${error.message}`);
  }

  // Reverse so the oldest message appears at the top
  return [...(data ?? [])].reverse() as RaidioChatMessage[];
}

/**
 * Opens a realtime subscription on `chat_messages`.
 * Calls `onMessage` for every new INSERT.
 * Returns the unsubscribe function.
 */
export function subscribeToChatMessages(
  onMessage: (msg: RaidioChatMessage) => void
): () => void {
  const channel = supabase
    .channel('public:chat_messages')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'chat_messages' },
      (payload) => onMessage(payload.new as RaidioChatMessage)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

/**
 * Inserts a new chat message into the database.
 * Throws on error so the caller can handle it.
 */
export async function sendChatMessage(author: string, text: string): Promise<void> {
  const { error } = await supabase.from('chat_messages').insert([{ author, text }]);

  if (error) {
    throw new Error(`Nachricht konnte nicht gesendet werden: ${error.message}`);
  }
}

/**
 * Lists every object in the raidioboards bucket and maps it to a
 * RaidioboardEntry with a ready-to-use public download URL.
 */
export async function listRaidioboards(): Promise<RaidioboardEntry[]> {
  const { data, error } = await supabase.storage.from(RAIDIOBOARD_BUCKET).list("", {
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error) {
    throw new Error(`Galerie konnte nicht geladen werden: ${error.message}`);
  }

  return (data ?? [])
    .filter((entry) => entry.name.endsWith(".raidioboard"))
    .map((entry) => {
      const { data: urlData } = supabase.storage
        .from(RAIDIOBOARD_BUCKET)
        .getPublicUrl(entry.name);

      return {
        name: entry.name,
        createdAt: entry.created_at ?? new Date().toISOString(),
        size: entry.metadata?.size ?? null,
        publicUrl: urlData.publicUrl,
      };
    });
}

/**
 * Uploads a .raidioboard file's binary content to the public bucket.
 * File names are prefixed with a timestamp to avoid collisions between
 * uploads that share the same original file name.
 */
export async function uploadRaidioboard(
  fileName: string,
  content: Uint8Array
): Promise<RaidioboardEntry> {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectName = `${Date.now()}_${safeName}`;

  const { error } = await supabase.storage
    .from(RAIDIOBOARD_BUCKET)
    .upload(objectName, content, {
      contentType: "application/octet-stream",
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload fehlgeschlagen: ${error.message}`);
  }

  const { data: urlData } = supabase.storage.from(RAIDIOBOARD_BUCKET).getPublicUrl(objectName);

  return {
    name: objectName,
    createdAt: new Date().toISOString(),
    size: content.byteLength,
    publicUrl: urlData.publicUrl,
  };
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

/** Slim user shape exposed to the UI. */
export type RaidioUser = Pick<User, 'id' | 'email'>;

/**
 * Sign in with email + password.
 * Returns the authenticated user on success, throws on failure.
 */
export async function signInWithEmail(email: string, password: string): Promise<RaidioUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return { id: data.user.id, email: data.user.email };
}

/**
 * Register a new account with email + password.
 * Returns the created user on success, throws on failure.
 */
export async function signUpWithEmail(email: string, password: string): Promise<RaidioUser> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Registrierung fehlgeschlagen: Kein User zurückgegeben.');
  return { id: data.user.id, email: data.user.email };
}

/**
 * Sign out the currently authenticated user.
 */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

/**
 * Returns the active session, or null if the user is not logged in.
 */
export async function getCurrentSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/**
 * Subscribes to auth state changes (SIGNED_IN, SIGNED_OUT, etc.).
 * Returns the unsubscribe function.
 */
export function onAuthStateChange(
  callback: (event: AuthChangeEvent, user: RaidioUser | null) => void
): () => void {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user
      ? { id: session.user.id, email: session.user.email }
      : null;
    callback(event, user);
  });
  return () => subscription.unsubscribe();
}
