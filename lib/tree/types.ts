export type TreeStyleId =
  | "nordic-pine"
  | "frosted-ivory"
  | "midnight-spruce"
  | "blue-cedar"
  | "rosewood-berry";

export type TreeLightThemeId = "warm" | "candle" | "ice" | "festive";
export type TreeOrnamentThemeId =
  | "classic"
  | "crimson-gold"
  | "champagne"
  | "forest"
  | "frost";
export type TreeTopperShapeId =
  | "star"
  | "unicorn"
  | "heart"
  | "snowflake"
  | "crown"
  | "moon"
  | "bow"
  | "angel";
export type TreeTopperFinishId = "brass" | "silver" | "crimson" | "ivory";
export type TreeSnowLevelId = "none" | "light" | "heavy";

export interface TreeCustomization {
  lightTheme: TreeLightThemeId;
  ornamentTheme: TreeOrnamentThemeId;
  topperShape: TreeTopperShapeId;
  topperFinish: TreeTopperFinishId;
  snowLevel: TreeSnowLevelId;
}

export const DEFAULT_TREE_CUSTOMIZATION: TreeCustomization = {
  lightTheme: "warm",
  ornamentTheme: "classic",
  topperShape: "star",
  topperFinish: "brass",
  snowLevel: "light",
};

export type GiftShapeId = "cube" | "tall" | "flat" | "hatbox";

export type GiftMaterialId =
  | "kraft"
  | "matte"
  | "glossy"
  | "metallic"
  | "holographic"
  | "polka"
  | "stripes"
  | "tartan"
  | "snowflakes";

export interface GiftColorOption {
  id: string;
  label: string;
  hex: string;
}

export interface RibbonColorOption {
  id: string;
  label: string;
  hex: string;
  metalness: number;
  roughness: number;
}

export interface GiftDesign {
  shape: GiftShapeId;
  material: GiftMaterialId;
  color: string;
  ribbon: string;
}

export interface TreeGift {
  id: string;
  treeId: string;
  senderName: string;
  message: string;
  design: GiftDesign;
  createdAt: string;
  opened?: boolean;
}

export interface ChristmasTreeRecord {
  id: string;
  ownerName: string;
  ownerEmail?: string;
  style: TreeStyleId;
  customization?: TreeCustomization;
  createdAt: string;
  unlockDate: string; // ISO date string, e.g. 2026-12-25T00:00:00
  ownerPinHash?: string; // Simple client-side passcode for owner unwrap
  gifts: TreeGift[];
}

export interface TreeStyleOption {
  id: TreeStyleId;
  name: string;
  subtitle: string;
  foliagePrimary: string;
  foliageSecondary: string;
  snowTips: boolean;
  ornamentPalette: string[];
  lightColor: string;
  starColor: string;
  swatch: string;
}

export const TREE_STYLES: TreeStyleOption[] = [
  {
    id: "nordic-pine",
    name: "Nordic Pine",
    subtitle: "Fresh evergreen, crimson & warm brass",
    foliagePrimary: "#224729",
    foliageSecondary: "#356236",
    snowTips: false,
    ornamentPalette: ["#B81D2A", "#D4AE6A", "#F4EFE6", "#5E714B", "#9E1B24"],
    lightColor: "#FFD99B",
    starColor: "#D6AE5E",
    swatch: "#264D2D",
  },
  {
    id: "frosted-ivory",
    name: "Frosted Linen",
    subtitle: "Dove-silver frost, berry red & brass",
    foliagePrimary: "#C8CFC9",
    foliageSecondary: "#DEE3DF",
    snowTips: true,
    ornamentPalette: ["#B41E2D", "#C8A055", "#4D6346", "#2B4358", "#8F6E4A"],
    lightColor: "#FFE2AD",
    starColor: "#C8A055",
    swatch: "#D3D9D4",
  },
  {
    id: "midnight-spruce",
    name: "Midnight Spruce",
    subtitle: "Deep spruce, silver & lantern red",
    foliagePrimary: "#17332F",
    foliageSecondary: "#254D45",
    snowTips: true,
    ornamentPalette: ["#C72434", "#CFD7DF", "#D8B36A", "#F4EFE6", "#4D6B59"],
    lightColor: "#FFCE85",
    starColor: "#E0C078",
    swatch: "#1D403A",
  },
  {
    id: "blue-cedar",
    name: "Blue Cedar",
    subtitle: "Glacial blue-green, copper & ivory",
    foliagePrimary: "#2C4B5A",
    foliageSecondary: "#436B7D",
    snowTips: true,
    ornamentPalette: ["#C97C4F", "#F4EFE6", "#D4AE6A", "#98B6C7", "#7D303A"],
    lightColor: "#FFE4B5",
    starColor: "#D4AE6A",
    swatch: "#35596B",
  },
  {
    id: "rosewood-berry",
    name: "Rosewood",
    subtitle: "Deep burgundy pine, gold & cream",
    foliagePrimary: "#4A232B",
    foliageSecondary: "#66343F",
    snowTips: false,
    ornamentPalette: ["#D4AE6A", "#F5EFE6", "#5E714B", "#C87E84", "#B89552"],
    lightColor: "#FFD699",
    starColor: "#DFB968",
    swatch: "#592A34",
  },
];

export const TREE_LIGHT_THEMES: {
  id: TreeLightThemeId;
  label: string;
  colors: string[];
  pointColor: string;
  swatch: string;
}[] = [
  {
    id: "warm",
    label: "Warm",
    colors: ["#FFD99B"],
    pointColor: "#FFD99B",
    swatch: "#FFD99B",
  },
  {
    id: "candle",
    label: "Amber",
    colors: ["#FFB86B"],
    pointColor: "#FFB566",
    swatch: "#FFB566",
  },
  {
    id: "ice",
    label: "Frost",
    colors: ["#DCEEFF"],
    pointColor: "#D6EAFF",
    swatch: "#CFE6FF",
  },
  {
    id: "festive",
    label: "Multi",
    colors: ["#FF6B6B", "#FFD66E", "#6FE0A0", "#7EC2FF"],
    pointColor: "#FFE0AA",
    swatch:
      "conic-gradient(#FF6B6B 0deg 90deg, #FFD66E 90deg 180deg, #6FE0A0 180deg 270deg, #7EC2FF 270deg 360deg)",
  },
];

export const TREE_ORNAMENT_THEMES: {
  id: TreeOrnamentThemeId;
  label: string;
  palette: string[];
}[] = [
  {
    id: "classic",
    label: "Matched",
    palette: [],
  },
  {
    id: "crimson-gold",
    label: "Crimson",
    palette: ["#B81D2A", "#D4AE6A", "#9B1D26", "#E5C88B", "#F4EFE6"],
  },
  {
    id: "champagne",
    label: "Pearl",
    palette: ["#EFE8DC", "#D5B885", "#C7C0B5", "#E5D3B3", "#B89A68"],
  },
  {
    id: "forest",
    label: "Olive",
    palette: ["#5E714B", "#D4AE6A", "#F2ECE1", "#3D563B", "#A9895B"],
  },
  {
    id: "frost",
    label: "Silver",
    palette: ["#CBD5DF", "#2E4A66", "#F4F7FA", "#8BA6BF", "#6D859B"],
  },
];

export const TREE_TOPPERS: {
  id: TreeTopperShapeId;
  label: string;
}[] = [
  { id: "star", label: "Star" },
  { id: "unicorn", label: "Unicorn" },
  { id: "heart", label: "Heart" },
  { id: "snowflake", label: "Flake" },
  { id: "crown", label: "Crown" },
  { id: "moon", label: "Moon" },
  { id: "bow", label: "Bow" },
  { id: "angel", label: "Angel" },
];

export const TREE_TOPPER_FINISHES: {
  id: TreeTopperFinishId;
  label: string;
  hex: string;
  metalness: number;
  roughness: number;
}[] = [
  { id: "brass", label: "Brass", hex: "#D6AE5E", metalness: 0.88, roughness: 0.16 },
  { id: "silver", label: "Silver", hex: "#CFD6DC", metalness: 0.92, roughness: 0.14 },
  { id: "crimson", label: "Ruby", hex: "#B82534", metalness: 0.25, roughness: 0.18 },
  { id: "ivory", label: "Pearl", hex: "#F4EEE4", metalness: 0.12, roughness: 0.26 },
];

export const TREE_SNOW_LEVELS: {
  id: TreeSnowLevelId;
  label: string;
}[] = [
  { id: "none", label: "Bare" },
  { id: "light", label: "Dusted" },
  { id: "heavy", label: "Heavy" },
];

export const GIFT_SHAPES: { id: GiftShapeId; label: string }[] = [
  { id: "cube", label: "Square" },
  { id: "tall", label: "Tower" },
  { id: "flat", label: "Parcel" },
  { id: "hatbox", label: "Round" },
];

export const GIFT_MATERIALS: {
  id: GiftMaterialId;
  label: string;
  subtitle: string;
}[] = [
  { id: "kraft", label: "Kraft", subtitle: "Brown paper" },
  { id: "glossy", label: "Glossy", subtitle: "Shiny finish" },
  { id: "matte", label: "Matte", subtitle: "Soft & smooth" },
  { id: "metallic", label: "Metallic", subtitle: "Foil shine" },
  { id: "holographic", label: "Holo", subtitle: "Rainbow sheen" },
  { id: "polka", label: "Dots", subtitle: "Spotted print" },
  { id: "stripes", label: "Stripes", subtitle: "Diagonal bands" },
  { id: "tartan", label: "Plaid", subtitle: "Check pattern" },
  { id: "snowflakes", label: "Snow", subtitle: "Winter print" },
];

export const GIFT_COLORS: GiftColorOption[] = [
  { id: "kraft-tan", label: "Natural kraft", hex: "#D2B086" },
  { id: "crimson", label: "Lantern red", hex: "#B91C2E" },
  { id: "sealing-red", label: "Sealing wax", hex: "#9E2A2B" },
  { id: "satin-olive", label: "Satin olive", hex: "#5F734C" },
  { id: "pine-green", label: "Evergreen", hex: "#264427" },
  { id: "cinnamon", label: "Cinnamon", hex: "#A85E3B" },
  { id: "blush-rose", label: "Rosewood", hex: "#C48A90" },
  { id: "antique-gold", label: "Antique gold", hex: "#C49A45" },
  { id: "sage-mist", label: "Sage leaf", hex: "#8B9E82" },
  { id: "winter-teal", label: "Winter spruce", hex: "#2E6B6E" },
  { id: "frost-blue", label: "Ice sky", hex: "#93B7CE" },
  { id: "midnight-navy", label: "Midnight", hex: "#24344D" },
  { id: "plum-wine", label: "Mulled plum", hex: "#542B3E" },
  { id: "warm-ivory", label: "Woven ivory", hex: "#EFE8DC" },
];

export const RIBBON_COLORS: RibbonColorOption[] = [
  { id: "olive-satin", label: "Satin olive", hex: "#5E714B", metalness: 0.25, roughness: 0.35 },
  { id: "brass", label: "Warm brass", hex: "#C8A055", metalness: 0.72, roughness: 0.25 },
  { id: "crimson", label: "Velvet red", hex: "#B41E2D", metalness: 0.15, roughness: 0.45 },
  { id: "ivory", label: "Cream silk", hex: "#F3ECE0", metalness: 0.1, roughness: 0.4 },
  { id: "silver", label: "Brushed silver", hex: "#C2C9CF", metalness: 0.8, roughness: 0.22 },
  { id: "pine", label: "Deep pine", hex: "#213E24", metalness: 0.2, roughness: 0.4 },
  { id: "espresso", label: "Espresso", hex: "#2C2623", metalness: 0.15, roughness: 0.5 },
];

export const DEFAULT_GIFT_DESIGN: GiftDesign = {
  shape: "cube",
  material: "kraft",
  color: "#D2B086",
  ribbon: "#5E714B",
};

export function getChristmasUnlockDate(): Date {
  const now = new Date();
  const year = now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  return new Date(year, 11, 25, 0, 0, 0);
}

export function getCountdownInfo(unlockIso?: string): {
  isUnlocked: boolean;
  daysLeft: number;
  hoursLeft: number;
  totalHours: number;
  shortLabel: string;
  label: string;
} {
  const target = unlockIso ? new Date(unlockIso) : getChristmasUnlockDate();
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();

  if (diffMs <= 0) {
    return {
      isUnlocked: true,
      daysLeft: 0,
      hoursLeft: 0,
      totalHours: 0,
      shortLabel: "Open now",
      label: "Gifts are ready to unwrap!",
    };
  }

  const totalHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)));
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const hoursLeft = totalHours % 24;

  const dateText = target.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });

  if (totalHours <= 24) {
    return {
      isUnlocked: false,
      daysLeft: 1,
      hoursLeft: totalHours,
      totalHours,
      shortLabel: `${totalHours}h to go`,
      label: `Unlocks in ${totalHours}h (${dateText})`,
    };
  }

  return {
    isUnlocked: false,
    daysLeft,
    hoursLeft,
    totalHours,
    shortLabel: `${daysLeft} days to go`,
    label: `Unlocks in ${daysLeft} days (${dateText})`,
  };
}

export function validatePersonName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "Please enter a name.";
  if (trimmed.length < 2) return "Name must be at least 2 characters.";
  if (trimmed.length > 32) return "Name must be 32 characters or fewer.";
  if (/\d/.test(trimmed)) return "Names cannot contain numbers.";
  if (!/^[a-zA-Z\s'.-]+$/.test(trimmed)) {
    return "Use letters, spaces, apostrophes, or hyphens only.";
  }
  return null;
}

export function validateGiftMessage(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "Write a short holiday note before placing your gift.";
  if (trimmed.length > 400) return "Message cannot exceed 400 characters.";
  return null;
}

export function validateOptionalEmail(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return null;
}
