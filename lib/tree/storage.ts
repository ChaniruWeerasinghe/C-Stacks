import {
  ChristmasTreeRecord,
  DEFAULT_TREE_CUSTOMIZATION,
  GiftDesign,
  TreeCustomization,
  TreeGift,
  TreeStyleId,
  getChristmasUnlockDate,
} from "./types";

const LOCAL_STORAGE_KEY = "cstacks_christmas_trees_v1";
const OWNER_TOKENS_KEY = "cstacks_tree_owner_tokens_v1";
const LAST_GIFT_SUBMIT_KEY = "cstacks_tree_last_gift_ms_v1";
const GIFT_COOLDOWN_MS = 6000;
const MAX_GIFTS_PER_TREE = 20;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? "";
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isCloudStorageEnabled(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function generateShortId(length = 6): string {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  let result = "";
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < length; i++) {
      result += alphabet[bytes[i] % alphabet.length];
    }
    return result;
  }
  for (let i = 0; i < length; i++) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

function generateOwnerToken(): string {
  return generateShortId(16);
}

export function saveLocalOwnerToken(treeId: string, token: string): void {
  try {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    map[treeId] = token;
    window.localStorage.setItem(OWNER_TOKENS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or private mode issues
  }
}

export function getLocalOwnerToken(treeId: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    if (!raw) return null;
    const map: Record<string, string> = JSON.parse(raw);
    return map[treeId] ?? null;
  } catch {
    return null;
  }
}

export function getSavedOwnedTreeIds(): string[] {
  try {
    if (typeof window === "undefined") return [];
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    if (!raw) return [];
    const map: Record<string, string> = JSON.parse(raw);
    return Object.keys(map).filter(Boolean).reverse();
  } catch {
    return [];
  }
}

export function removeLocalOwnerToken(treeId: string): void {
  try {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(OWNER_TOKENS_KEY);
    if (!raw) return;
    const map: Record<string, string> = JSON.parse(raw);
    if (treeId in map) {
      delete map[treeId];
      window.localStorage.setItem(OWNER_TOKENS_KEY, JSON.stringify(map));
    }
  } catch {
    // Ignore storage issues
  }
}

export async function verifyAndSaveOwnerToken(
  treeId: string,
  candidateToken: string
): Promise<boolean> {
  const cleanId = treeId.trim().toLowerCase();
  const cleanToken = candidateToken.trim();
  if (!cleanId || !cleanToken) return false;

  if (isCloudStorageEnabled()) {
    try {
      const rows = await supabaseFetch<{ id: string }[]>(
        `christmas_trees?id=eq.${encodeURIComponent(cleanId)}&owner_token=eq.${encodeURIComponent(cleanToken)}&select=id&limit=1`
      );
      if (rows && rows.length > 0) {
        saveLocalOwnerToken(cleanId, cleanToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  saveLocalOwnerToken(cleanId, cleanToken);
  return true;
}

function readLocalTrees(): Record<string, ChristmasTreeRecord> {
  try {
    if (typeof window === "undefined") return {};
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalTrees(trees: Record<string, ChristmasTreeRecord>): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trees));
  } catch {
    // Ignore storage errors
  }
}

async function supabaseFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const isLegacyJwt = SUPABASE_ANON_KEY.startsWith("eyJ");
  const authHeaders: Record<string, string> = isLegacyJwt
    ? {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      }
    : {
        apikey: SUPABASE_ANON_KEY,
      };

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `Cloud storage request failed (${response.status}): ${errorText || response.statusText}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }
  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export async function createTree(input: {
  ownerName: string;
  ownerEmail?: string;
  style: TreeStyleId;
  customization?: TreeCustomization;
}): Promise<{ tree: ChristmasTreeRecord; ownerToken: string }> {
  const id = generateShortId(6);
  const ownerToken = generateOwnerToken();
  const createdAt = new Date().toISOString();
  const unlockDate = getChristmasUnlockDate().toISOString();
  const customization = input.customization ?? DEFAULT_TREE_CUSTOMIZATION;
  const cleanEmail = input.ownerEmail?.trim() || undefined;

  const newTree: ChristmasTreeRecord = {
    id,
    ownerName: input.ownerName.trim(),
    ...(cleanEmail ? { ownerEmail: cleanEmail } : {}),
    style: input.style,
    customization,
    createdAt,
    unlockDate,
    gifts: [],
  };

  if (!isCloudStorageEnabled()) {
    throw new Error(
      "Cloud storage is unavailable right now. Please check your connection and try again."
    );
  }

  await supabaseFetch("christmas_trees", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      id: newTree.id,
      owner_name: newTree.ownerName,
      ...(cleanEmail ? { owner_email: cleanEmail } : {}),
      style: newTree.style,
      customization: newTree.customization ?? DEFAULT_TREE_CUSTOMIZATION,
      created_at: newTree.createdAt,
      unlock_date: newTree.unlockDate,
      owner_token: ownerToken,
    }),
  });
  saveLocalOwnerToken(id, ownerToken);
  return { tree: newTree, ownerToken };
}

interface CloudTreeRow {
  id: string;
  owner_name: string;
  style: TreeStyleId;
  customization?: TreeCustomization | null;
  created_at: string;
  unlock_date: string;
}

interface CloudGiftRow {
  id: string;
  tree_id: string;
  sender_name: string;
  message: string;
  design: GiftDesign;
  created_at: string;
}

export async function getTreeById(
  treeId: string
): Promise<ChristmasTreeRecord | null> {
  const cleanId = treeId.trim().toLowerCase();
  if (!cleanId) return null;

  // Sample demo tree always lives locally so test gifts stay persisted across reloads
  if (cleanId === "demo26") {
    const all = readLocalTrees();
    return all[cleanId] ?? createSampleDemoTree();
  }

  if (!isCloudStorageEnabled()) {
    throw new Error(
      "Cloud storage is unavailable right now. Please check your connection and try again."
    );
  }

  const trees = await supabaseFetch<CloudTreeRow[]>(
    `christmas_trees?id=eq.${encodeURIComponent(cleanId)}&select=id,owner_name,style,customization,created_at,unlock_date&limit=1`
  );
  if (!trees || trees.length === 0) return null;

  const row = trees[0];
  const giftRows = await supabaseFetch<CloudGiftRow[]>(
    `christmas_gifts?tree_id=eq.${encodeURIComponent(cleanId)}&select=id,tree_id,sender_name,message,design,created_at&order=created_at.asc`
  );

  return {
    id: row.id,
    ownerName: row.owner_name,
    style: row.style,
    customization:
      row.customization && Object.keys(row.customization).length > 0
        ? { ...DEFAULT_TREE_CUSTOMIZATION, ...row.customization }
        : DEFAULT_TREE_CUSTOMIZATION,
    createdAt: row.created_at,
    unlockDate: row.unlock_date,
    gifts: (giftRows ?? []).map((g) => ({
      id: g.id,
      treeId: g.tree_id,
      senderName: g.sender_name,
      message: g.message,
      design: g.design,
      createdAt: g.created_at,
    })),
  };
}

export async function addGiftToTree(input: {
  treeId: string;
  senderName: string;
  message: string;
  design: GiftDesign;
  currentGiftCount?: number;
}): Promise<TreeGift> {
  const cleanTreeId = input.treeId.trim().toLowerCase();

  if ((input.currentGiftCount ?? 0) >= MAX_GIFTS_PER_TREE) {
    throw new Error("This tree is already full of gifts (20 max)!");
  }

  // Gentle client-side cooldown against accidental double taps / spam
  try {
    if (typeof window !== "undefined") {
      const last = Number(window.sessionStorage.getItem(LAST_GIFT_SUBMIT_KEY) ?? "0");
      if (Date.now() - last < GIFT_COOLDOWN_MS) {
        throw new Error("Please wait a few seconds before placing another gift.");
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes("wait a few seconds")) {
      throw err;
    }
  }

  const gift: TreeGift = {
    id: generateShortId(10),
    treeId: cleanTreeId,
    senderName: input.senderName.trim(),
    message: input.message.trim(),
    design: input.design,
    createdAt: new Date().toISOString(),
  };

  // Sample demo tree always operates locally so visitors can test it without filling up Supabase
  if (cleanTreeId !== "demo26") {
    if (!isCloudStorageEnabled()) {
      throw new Error(
        "Cloud storage is unavailable right now. Please check your connection and try again."
      );
    }
    await supabaseFetch("christmas_gifts", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: gift.id,
        tree_id: gift.treeId,
        sender_name: gift.senderName,
        message: gift.message,
        design: gift.design,
        created_at: gift.createdAt,
      }),
    });
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(LAST_GIFT_SUBMIT_KEY, String(Date.now()));
      }
    } catch {
      // ignore
    }
    return gift;
  }

  const all = readLocalTrees();
  const target = all[gift.treeId] ?? createSampleDemoTree();
  if (!target) {
    throw new Error("This tree could not be found.");
  }
  target.gifts = [...target.gifts, gift];
  all[gift.treeId] = target;
  writeLocalTrees(all);
  try {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(LAST_GIFT_SUBMIT_KEY, String(Date.now()));
    }
  } catch {
    // ignore
  }
  return gift;
}

export async function sendKeepsakeEmail(input: {
  treeId: string;
  ownerEmail: string;
}): Promise<{ ok: boolean; count: number }> {
  if (!isCloudStorageEnabled()) {
    throw new Error(
      "Cloud storage is unavailable right now. Please check your connection and try again."
    );
  }
  const cleanTreeId = input.treeId.trim().toLowerCase();
  const cleanEmail = input.ownerEmail.trim();
  const response = await fetch(
    `${SUPABASE_URL}/functions/v1/send-christmas-emails`,
    {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        treeId: cleanTreeId,
        ownerEmail: cleanEmail,
      }),
    }
  );
  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    count?: number;
    error?: string;
  };
  if (!response.ok) {
    throw new Error(data.error || "Could not send your keepsake email right now.");
  }
  return { ok: true, count: data.count ?? 0 };
}

export function createSampleDemoTree(): ChristmasTreeRecord {
  const id = "demo26";
  const unlockDate = getChristmasUnlockDate().toISOString();
  const demo: ChristmasTreeRecord = {
    id,
    ownerName: "Chaniru",
    style: "nordic-pine",
    createdAt: new Date().toISOString(),
    unlockDate,
    gifts: [
      {
        id: "g1",
        treeId: id,
        senderName: "Tharun",
        message: "Merry Christmas machan! Wishing you an awesome year ahead with C-Stacks.",
        design: {
          shape: "cube",
          material: "kraft",
          color: "#D2B086",
          ribbon: "#5E714B",
        },
        createdAt: new Date(Date.now() - 3600_000 * 5).toISOString(),
      },
      {
        id: "g2",
        treeId: id,
        senderName: "Amaya",
        message: "Hope your holidays are filled with good coffee, peace, and big wins!",
        design: {
          shape: "tall",
          material: "glossy",
          color: "#B91C2E",
          ribbon: "#C8A055",
        },
        createdAt: new Date(Date.now() - 3600_000 * 4).toISOString(),
      },
      {
        id: "g3",
        treeId: id,
        senderName: "Kavindu",
        message: "Saved a little surprise note for the 25th. Keep shipping cool stuff!",
        design: {
          shape: "hatbox",
          material: "tartan",
          color: "#9E2A2B",
          ribbon: "#C8A055",
        },
        createdAt: new Date(Date.now() - 3600_000 * 3).toISOString(),
      },
      {
        id: "g4",
        treeId: id,
        senderName: "Nethmi",
        message: "Warmest wishes this Christmas! May 2027 bring everything you planned for.",
        design: {
          shape: "flat",
          material: "snowflakes",
          color: "#264427",
          ribbon: "#F3ECE0",
        },
        createdAt: new Date(Date.now() - 3600_000 * 2).toISOString(),
      },
    ],
  };

  const all = readLocalTrees();
  if (!all[id]) {
    all[id] = demo;
    writeLocalTrees(all);
  }
  return all[id];
}
