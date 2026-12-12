import { supabase } from '../lib/supabaseClient';

const MEDIA_BUCKET = 'celebration-media';

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'audio/webm': 'webm',
  'audio/ogg': 'ogg',
  'audio/mp4': 'm4a',
  'audio/mpeg': 'mp3',
  'audio/wav': 'wav',
  'audio/x-wav': 'wav',
};

function sanitizeContentType(rawMime, fallbackMime) {
  const base = (rawMime || fallbackMime || '').split(';')[0].trim().toLowerCase();
  return base || fallbackMime;
}

function getFileExtension(contentType, fileName, fallbackExt) {
  if (MIME_EXT[contentType]) return MIME_EXT[contentType];
  if (fileName && fileName.includes('.')) {
    const ext = fileName.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (ext) return ext;
  }
  return fallbackExt;
}

function mapRowToMessage(row) {
  return {
    id: row.id,
    n: row.author_name,
    fr: row.message_fr || row.message_en || '',
    en: row.message_en || row.message_fr || '',
    img: row.image_url || undefined,
    aud: row.audio_url || undefined,
    createdAt: row.created_at,
  };
}

async function uploadMediaFile(folder, blobOrFile, fallbackMime, fallbackExt) {
  if (!supabase || !blobOrFile) return null;

  const contentType = sanitizeContentType(blobOrFile.type, fallbackMime);
  const ext = getFileExtension(contentType, blobOrFile.name, fallbackExt);
  const uniqueId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const filePath = `${folder}/${uniqueId}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, blobOrFile, {
      contentType,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return data?.publicUrl || null;
}

export async function fetchCelebrationMessages() {
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('celebration_messages')
    .select('id, author_name, message_fr, message_en, image_url, audio_url, created_at')
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return (data || []).map(mapRowToMessage);
}

export async function createCelebrationMessage({
  authorName,
  text,
  imageFile,
  audioBlob,
}) {
  if (!supabase) {
    throw new Error('Supabase client is not configured');
  }

  const cleanAuthor = (authorName || '').trim() || '♥';
  const cleanText = (text || '').trim();

  const [imageUrl, audioUrl] = await Promise.all([
    imageFile ? uploadMediaFile('images', imageFile, 'image/jpeg', 'jpg') : Promise.resolve(null),
    audioBlob ? uploadMediaFile('audio', audioBlob, 'audio/webm', 'webm') : Promise.resolve(null),
  ]);

  const { data, error } = await supabase
    .from('celebration_messages')
    .insert({
      author_name: cleanAuthor.slice(0, 80),
      message_fr: cleanText.slice(0, 1200),
      message_en: cleanText.slice(0, 1200),
      image_url: imageUrl,
      audio_url: audioUrl,
    })
    .select('id, author_name, message_fr, message_en, image_url, audio_url, created_at')
    .single();

  if (error) {
    throw error;
  }

  return mapRowToMessage(data);
}
