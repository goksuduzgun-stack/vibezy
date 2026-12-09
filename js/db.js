/**
 * Vibezzy Modular Database Service Layer (db.js)
 * ------------------------------------------------------------
 * - Varsayilan mod: LocalStorage Mock (API anahtari olmadan localhost'ta calisir).
 * - Canli Supabase'e gecmek icin:
 *   1) USE_SUPABASE degerini `true` yapin.
 *   2) SUPABASE_URL ve SUPABASE_ANON_KEY bilgilerini girin.
 *
 * Supabase SQL Semasi:
 * CREATE TABLE rooms (
 *   id TEXT PRIMARY KEY,
 *   slug TEXT UNIQUE NOT NULL,
 *   nickname TEXT NOT NULL,
 *   mode TEXT NOT NULL,
 *   config JSONB DEFAULT '{}'::jsonb,
 *   owner_token TEXT NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT now()
 * );
 * CREATE TABLE submissions (
 *   id TEXT PRIMARY KEY,
 *   room_slug TEXT REFERENCES rooms(slug) ON DELETE CASCADE,
 *   author TEXT NOT NULL,
 *   payload JSONB NOT NULL,
 *   created_at TIMESTAMPTZ DEFAULT now()
 * );
 */

const USE_SUPABASE = false; // <-- Canliya gecerken `true` yapin
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

const LS_ROOMS_KEY = 'vibezzy_rooms_v1';
const LS_SUBS_KEY = 'vibezzy_submissions_v1';
const LS_TOKENS_KEY = 'vibezzy_owner_tokens_v1';

function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function slugifyNickname(name) {
  const trMap = {
    ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u',
    Ç: 'c', Ğ: 'g', Ö: 'o', Ş: 's', Ü: 'u'
  };
  const clean = (name || 'arkadas')
    .split('')
    .map((ch) => trMap[ch] || ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 20) || 'oyuncu';

  const suffix = Math.random().toString(36).slice(2, 6);
  return `${clean}-${suffix}`;
}

export function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

async function supabaseFetch(path, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers || {})
    }
  });
  if (!res.ok) {
    throw new Error(`Supabase hatasi: ${res.status}`);
  }
  return res.json();
}

export const DB = {
  isMockMode() {
    return !USE_SUPABASE;
  },

  saveOwnerToken(slug, token) {
    const tokens = readJSON(LS_TOKENS_KEY, {});
    tokens[slug] = token;
    writeJSON(LS_TOKENS_KEY, tokens);
  },

  getOwnerToken(slug) {
    const tokens = readJSON(LS_TOKENS_KEY, {});
    return tokens[slug] || null;
  },

  isOwner(room) {
    if (!room) return false;
    const localToken = this.getOwnerToken(room.slug);
    return Boolean(localToken && localToken === room.owner_token);
  },

  getMyOwnedSlugs() {
    const tokens = readJSON(LS_TOKENS_KEY, {});
    return Object.keys(tokens);
  },

  async createRoom({ nickname, mode, config = {} }) {
    const slug = slugifyNickname(nickname);
    const ownerToken = generateId('own');
    const room = {
      id: generateId('room'),
      slug,
      nickname: nickname.trim(),
      mode,
      config,
      owner_token: ownerToken,
      created_at: new Date().toISOString()
    };

    if (USE_SUPABASE) {
      await supabaseFetch('rooms', {
        method: 'POST',
        body: JSON.stringify(room)
      });
    } else {
      const rooms = readJSON(LS_ROOMS_KEY, {});
      rooms[slug] = room;
      writeJSON(LS_ROOMS_KEY, rooms);
    }

    this.saveOwnerToken(slug, ownerToken);
    return room;
  },

  async getRoom(slug) {
    if (!slug) return null;
    if (USE_SUPABASE) {
      const rows = await supabaseFetch(`rooms?slug=eq.${encodeURIComponent(slug)}&limit=1`);
      return rows[0] || null;
    }
    const rooms = readJSON(LS_ROOMS_KEY, {});
    return rooms[slug] || null;
  },

  async updateRoomConfig(slug, newConfig) {
    if (USE_SUPABASE) {
      const token = this.getOwnerToken(slug);
      await supabaseFetch(`rooms?slug=eq.${encodeURIComponent(slug)}&owner_token=eq.${encodeURIComponent(token)}`, {
        method: 'PATCH',
        body: JSON.stringify({ config: newConfig })
      });
      return;
    }
    const rooms = readJSON(LS_ROOMS_KEY, {});
    if (rooms[slug]) {
      rooms[slug].config = { ...rooms[slug].config, ...newConfig };
      writeJSON(LS_ROOMS_KEY, rooms);
    }
  },

  async addSubmission({ roomSlug, author, payload }) {
    const sub = {
      id: generateId('sub'),
      room_slug: roomSlug,
      author: (author || 'Anonim Kanka').trim(),
      payload,
      created_at: new Date().toISOString()
    };

    if (USE_SUPABASE) {
      const rows = await supabaseFetch('submissions', {
        method: 'POST',
        body: JSON.stringify(sub)
      });
      return rows[0] || sub;
    }

    const subs = readJSON(LS_SUBS_KEY, []);
    subs.unshift(sub);
    writeJSON(LS_SUBS_KEY, subs);
    return sub;
  },

  async getSubmissions(roomSlug) {
    if (USE_SUPABASE) {
      return supabaseFetch(
        `submissions?room_slug=eq.${encodeURIComponent(roomSlug)}&order=created_at.desc`
      );
    }
    const subs = readJSON(LS_SUBS_KEY, []);
    return subs.filter((s) => s.room_slug === roomSlug);
  },

  async deleteSubmission(subId) {
    if (USE_SUPABASE) {
      await supabaseFetch(`submissions?id=eq.${encodeURIComponent(subId)}`, {
        method: 'DELETE'
      });
      return;
    }
    const subs = readJSON(LS_SUBS_KEY, []);
    writeJSON(
      LS_SUBS_KEY,
      subs.filter((s) => s.id !== subId)
    );
  }
};
