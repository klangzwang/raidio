import { supabase } from './supabase';

// Generiert einen 6-stelligen Share-Code (z. B. "x7k9p2")
function generateShareCode(): string {
  return Math.random().toString(36).substring(2, 8);
}

/**
 * Lädt eine binäre Config-Datei hoch und liefert den Teilen-Code zurück
 */
export async function uploadConfig(fileData: ArrayBuffer | Blob): Promise<string> {
  const shareCode = generateShareCode();
  const filePath = `${shareCode}.bin`;

  const { error } = await supabase.storage
    .from('configs')
    .upload(filePath, fileData, {
      contentType: 'application/octet-stream', // Für beliebige Binärdaten
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload fehlgeschlagen: ${error.message}`);
  }

  return shareCode;
}

/**
 * Lädt die binäre Config anhand des Teilen-Codes herunter
 */
export async function downloadConfig(shareCode: string): Promise<ArrayBuffer> {
  const filePath = `${shareCode}.bin`;

  const { data, error } = await supabase.storage
    .from('configs')
    .download(filePath);

  if (error || !data) {
    throw new Error('Config nicht gefunden oder Code ungültig.');
  }

  return await data.arrayBuffer();
}