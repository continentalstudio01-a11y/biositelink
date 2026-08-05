import { MediaItem } from '../types';

const DB_NAME = 'BioSystemMediaDB';
const DB_VERSION = 1;
const STORE_NAME = 'media_files';

// Default initial presets to seed the database if empty
const INITIAL_PRESET_MEDIA: Omit<MediaItem, 'id' | 'createdAt'>[] = [
  {
    name: 'Capa Nude & Spa Luxo',
    url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1000',
    type: 'image',
    category: 'cover',
    fileSize: 'Online HD',
  },
  {
    name: 'Vídeo Capa Estética Soft (Vídeo)',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-woman-receiving-a-facial-massage-at-a-spa-41484-large.mp4',
    type: 'video',
    category: 'cover',
    fileSize: 'MP4 HD',
  },
  {
    name: 'Vídeo Capa Spa & Relaxamento (Vídeo)',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-a-woman-receiving-a-head-massage-41483-large.mp4',
    type: 'video',
    category: 'cover',
    fileSize: 'MP4 HD',
  },
  {
    name: 'Logo / Avatar Profissional Elegante',
    url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400',
    type: 'image',
    category: 'avatar',
    fileSize: 'Online HD',
  },
  {
    name: 'Vídeo Avatar Apresentação Studio (Vídeo)',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-portrait-of-a-fashion-woman-with-makeup-40177-large.mp4',
    type: 'video',
    category: 'avatar',
    fileSize: 'MP4 HD',
  },
  {
    name: 'Procedimento Facial Led',
    url: 'https://images.unsplash.com/photo-1512290900673-0f73f2762294?auto=format&fit=crop&q=80&w=600',
    type: 'image',
    category: 'catalog',
    fileSize: 'Online HD',
  },
  {
    name: 'Vídeo Massagem Relaxante (Vídeo)',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-masseuse-massaging-a-womans-back-41488-large.mp4',
    type: 'video',
    category: 'catalog',
    fileSize: 'MP4 HD',
  }
];

// Open IndexedDB database
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB não suportado neste navegador'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('type', 'type', { unique: false });
      }
    };
  });
}

// Get all stored media items
export async function getAllMediaFromDB(): Promise<MediaItem[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = async () => {
        let results: MediaItem[] = request.result || [];
        
        // Seed default items if DB is empty
        if (results.length === 0) {
          results = await seedDefaultMedia();
        }

        resolve(results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      };

      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('IndexedDB fallback to memory/localStorage', e);
    return getFallbackMedia();
  }
}

// Seed defaults into database
async function seedDefaultMedia(): Promise<MediaItem[]> {
  const seededItems: MediaItem[] = [];
  for (const item of INITIAL_PRESET_MEDIA) {
    const newItem: MediaItem = {
      ...item,
      id: `media-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };
    await saveMediaToDB(newItem);
    seededItems.push(newItem);
  }
  return seededItems;
}

// Save media item to IndexedDB
export async function saveMediaToDB(media: MediaItem): Promise<MediaItem> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.put(media);

      request.onsuccess = () => resolve(media);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    saveFallbackMedia(media);
    return media;
  }
}

// Delete media item from IndexedDB
export async function deleteMediaFromDB(id: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    deleteFallbackMedia(id);
  }
}

// Convert uploaded File object to Base64 or Blob URL
export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

// Format file byte size to human readable text
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

// Fallback localStorage implementation
const FALLBACK_KEY = 'biosystem_media_fallback_v1';

function getFallbackMedia(): MediaItem[] {
  try {
    const data = localStorage.getItem(FALLBACK_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveFallbackMedia(item: MediaItem) {
  try {
    const current = getFallbackMedia();
    const updated = [item, ...current.filter((i) => i.id !== item.id)];
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(updated.slice(0, 20))); // limit to 20 for LS
  } catch (e) {
    console.error('LocalStorage quota exceeded', e);
  }
}

function deleteFallbackMedia(id: string) {
  try {
    const current = getFallbackMedia();
    const updated = current.filter((i) => i.id !== id);
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting fallback media', e);
  }
}
