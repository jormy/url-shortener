import { customAlphabet } from "nanoid";

export type SlugMode = "random" | "words" | "custom";

export const RESERVED_SLUGS = new Set([
  // Admin / impersonation / trust
  "admin",
  "administrator",
  "root",
  "sysadmin",
  "system",
  "owner",
  "mod",
  "moderator",
  "staff",
  "team",
  "official",
  "verified",
  "security",
  "support",
  "help",
  "contact",
  "about",
  "info",
  // Auth / account / billing
  "auth",
  "login",
  "logout",
  "signin",
  "signout",
  "signup",
  "register",
  "account",
  "accounts",
  "profile",
  "settings",
  "config",
  "dashboard",
  "panel",
  "console",
  "portal",
  "billing",
  "pay",
  "payment",
  "checkout",
  "pricing",
  // Policies / meta
  "terms",
  "tos",
  "privacy",
  "legal",
  "dmca",
  "abuse",
  "report",
  "status",
  "health",
  "ping",
  "docs",
  "blog",
  "news",
  "press",
  // App / infrastructure / common route conflicts
  "home",
  "index",
  "main",
  "app",
  "api",
  "urls",
  "shorten",
  "recent",
  "recents",
  "stats",
  "analytics",
  "cdn",
  "static",
  "assets",
  "public",
  "media",
  "uploads",
  "files",
  "images",
  "img",
  "www",
  "mail",
  "email",
  "ftp",
  "smtp",
  "dns",
  "localhost",
  "robots",
  "sitemap",
  "favicon",
  "manifest",
  "_next",
  "new",
  "edit",
  "delete",
  "create",
  "update",
  "null",
  "undefined",
]);

// 180 unique short words -> 32,220 ordered hyphenated pairs
const SHORT_WORDS = [
  "ash",
  "bay",
  "birch",
  "bloom",
  "brook",
  "cedar",
  "clay",
  "cloud",
  "cove",
  "creek",
  "dew",
  "dune",
  "fern",
  "field",
  "fog",
  "frost",
  "gale",
  "grove",
  "hill",
  "lake",
  "leaf",
  "marsh",
  "meadow",
  "mist",
  "moon",
  "moss",
  "oak",
  "path",
  "peak",
  "pine",
  "pond",
  "rain",
  "reed",
  "ridge",
  "river",
  "rock",
  "root",
  "sand",
  "seed",
  "sky",
  "snow",
  "star",
  "stone",
  "sun",
  "thorn",
  "tide",
  "trail",
  "tree",
  "vale",
  "wave",
  "wind",
  "wood",
  "ant",
  "bear",
  "bee",
  "bird",
  "crab",
  "crow",
  "deer",
  "dove",
  "duck",
  "fawn",
  "finch",
  "fish",
  "fox",
  "frog",
  "goat",
  "hare",
  "hawk",
  "jay",
  "lark",
  "lynx",
  "moth",
  "newt",
  "owl",
  "seal",
  "swan",
  "toad",
  "wasp",
  "wren",
  "arch",
  "beam",
  "bell",
  "bolt",
  "book",
  "bowl",
  "brick",
  "brush",
  "card",
  "cart",
  "chalk",
  "clip",
  "clock",
  "coin",
  "comb",
  "cord",
  "cork",
  "cup",
  "desk",
  "dial",
  "dice",
  "door",
  "drum",
  "film",
  "flag",
  "flute",
  "fork",
  "frame",
  "gate",
  "gear",
  "glass",
  "globe",
  "grid",
  "harp",
  "hook",
  "horn",
  "ink",
  "jar",
  "key",
  "kite",
  "knot",
  "lamp",
  "latch",
  "lens",
  "line",
  "lock",
  "loom",
  "map",
  "mask",
  "mill",
  "mint",
  "mug",
  "nail",
  "nest",
  "note",
  "oar",
  "page",
  "pail",
  "pan",
  "pen",
  "pin",
  "pipe",
  "plank",
  "plate",
  "plug",
  "post",
  "pot",
  "quay",
  "quill",
  "raft",
  "rail",
  "ring",
  "rope",
  "rug",
  "sail",
  "salt",
  "saw",
  "shelf",
  "shed",
  "ship",
  "amber",
  "basil",
  "berry",
  "bread",
  "cider",
  "clove",
  "cocoa",
  "coral",
  "crisp",
  "fig",
  "flint",
  "gold",
  "honey",
  "ivory",
  "jade",
  "lemon",
  "linen",
  "maple",
  "melon",
  "olive",
];

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.includes(".")
    );
  } catch {
    return false;
  }
}

export function normalizeSlug(value: string): string {
  return value.trim().toLowerCase();
}

export function validateCustomSlug(
  raw: string,
): { ok: true; slug: string } | { ok: false; error: string } {
  const slug = normalizeSlug(raw);

  if (!slug) {
    return { ok: false, error: "enter a custom slug" };
  }
  if (slug.length < 3) {
    return { ok: false, error: "must be at least 3 characters" };
  }
  if (slug.length > 32) {
    return { ok: false, error: "must be 32 characters or fewer" };
  }
  if (!SLUG_REGEX.test(slug)) {
    return {
      ok: false,
      error: "use only letters, numbers, and single hyphens",
    };
  }
  if (RESERVED_SLUGS.has(slug)) {
    return { ok: false, error: "slug is reserved" };
  }

  return { ok: true, slug };
}

const randomSlug = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 8);

export function generateRandomSlug(): string {
  const candidate = randomSlug();
  return RESERVED_SLUGS.has(candidate) ? generateRandomSlug() : candidate;
}

export function generateWordSlug(): string {
  const firstIndex = Math.floor(Math.random() * SHORT_WORDS.length);
  let secondIndex = Math.floor(Math.random() * (SHORT_WORDS.length - 1));
  if (secondIndex >= firstIndex) secondIndex += 1;

  const candidate = `${SHORT_WORDS[firstIndex]}-${SHORT_WORDS[secondIndex]}`;
  return RESERVED_SLUGS.has(candidate) ? generateWordSlug() : candidate;
}

export function mergeQueryParams(
  targetUrl: string,
  incoming: URLSearchParams | Record<string, string | string[] | undefined>,
): string {
  const pairs: [string, string][] =
    incoming instanceof URLSearchParams
      ? Array.from(incoming.entries())
      : Object.entries(incoming).flatMap(([key, value]) => {
          if (value === undefined) return [];
          return Array.isArray(value)
            ? value.map((item): [string, string] => [key, item])
            : [[key, value]];
        });

  if (pairs.length === 0) return targetUrl;

  try {
    const parsed = new URL(targetUrl);
    const existingKeys = new Set(parsed.searchParams.keys());

    for (const [key, value] of pairs) {
      if (!existingKeys.has(key)) {
        parsed.searchParams.append(key, value);
      }
    }

    return parsed.toString();
  } catch {
    return targetUrl;
  }
}
