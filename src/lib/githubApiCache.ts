import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharpService from "astro/assets/services/sharp";

const CACHE_FILE = join(process.cwd(), ".cache", "github.json");
const CACHE_TTL = 24 * 60 * 60 * 1000;

let store: Record<string, { data: unknown; cachedAt: number }> | null = null;

function load() {
  if (store) return store;
  try {
    if (existsSync(CACHE_FILE))
      store = JSON.parse(readFileSync(CACHE_FILE, "utf-8"));
  } catch {}
  store ??= {};
  return store;
}

function save() {
  mkdirSync(join(process.cwd(), ".cache"), { recursive: true });
  writeFileSync(CACHE_FILE, JSON.stringify(store));
}

function jsonResponse(data: unknown) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
}

export async function cachedFetch(
  url: string,
  headers: Record<string, string>,
): Promise<Response> {
  const cache = load();
  const entry = cache[url];

  if (entry && Date.now() - entry.cachedAt < CACHE_TTL) {
    return jsonResponse(entry.data);
  }

  const response = await fetch(url, { headers });
  if (response.ok) {
    const data = await response.json();
    cache[url] = { data, cachedAt: Date.now() };
    save();
    return jsonResponse(data);
  }

  if (entry) {
    cache[url] = { ...entry, cachedAt: Date.now() };
    save();
    return jsonResponse(entry.data);
  }
  return response;
}

const IMG_CACHE_FILE = join(process.cwd(), ".cache", "image-sizes.json");
const IMG_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
let imgStore: Record<string, { data: unknown; cachedAt: number }> | null = null;

function imgLoad() {
  if (imgStore) return imgStore;
  try {
    if (existsSync(IMG_CACHE_FILE))
      imgStore = JSON.parse(readFileSync(IMG_CACHE_FILE, "utf-8"));
  } catch {}
  imgStore ??= {};
  return imgStore;
}

function imgSave() {
  mkdirSync(join(process.cwd(), ".cache"), { recursive: true });
  writeFileSync(IMG_CACHE_FILE, JSON.stringify(imgStore));
}

export default {
  ...sharpService,
  async getRemoteSize(url: string, imageConfig: any) {
    const cache = imgLoad();
    const entry = cache[url];
    if (entry && Date.now() - entry.cachedAt < IMG_CACHE_TTL) return entry.data;
    try {
      const data = await sharpService.getRemoteSize!(url, imageConfig);
      cache[url] = { data, cachedAt: Date.now() };
      imgSave();
      return data;
    } catch (err) {
      if (entry) return entry.data;
      throw err;
    }
  },
};
