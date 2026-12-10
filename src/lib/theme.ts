export type AccentThemeId =
  | "colorful"
  | "orange"
  | "yellow"
  | "blue"
  | "green"
  | "pink"
  | "brown";

export interface AccentThemeOption {
  id: AccentThemeId;
  label: string;
  shortLabel: string;
  hex: string;
  isMulti?: boolean;
}

export const MEMBER_COLORS = [
  { id: "orange", name: "オレンジ", hex: "#FF7A00" },
  { id: "yellow", name: "イエロー", hex: "#F5C518" },
  { id: "blue", name: "ブルー", hex: "#0077FF" },
  { id: "green", name: "グリーン", hex: "#16A34A" },
  { id: "pink", name: "ピンク", hex: "#EC4899" },
  { id: "brown", name: "ブラウン", hex: "#8B5A2B" },
] as const;

export const ACCENT_THEME_OPTIONS: AccentThemeOption[] = [
  {
    id: "colorful",
    label: "6色ミックス",
    shortLabel: "6色",
    hex: "#FF7A00",
    isMulti: true,
  },
  { id: "orange", label: "オレンジ", shortLabel: "オレンジ", hex: "#FF7A00" },
  { id: "yellow", label: "イエロー", shortLabel: "イエロー", hex: "#F5C518" },
  { id: "blue", label: "ブルー", shortLabel: "ブルー", hex: "#0077FF" },
  { id: "green", label: "グリーン", shortLabel: "グリーン", hex: "#16A34A" },
  { id: "pink", label: "ピンク", shortLabel: "ピンク", hex: "#EC4899" },
  { id: "brown", label: "ブラウン", shortLabel: "ブラウン", hex: "#8B5A2B" },
];

export const DEFAULT_ACCENT: AccentThemeId = "colorful";

const ACCENT_STORAGE_KEY = "tokai_picker_accent_v2";
const LEGACY_THEME_STORAGE_KEY = "tokai_picker_theme_v1";

const VALID_ACCENTS = new Set<string>(ACCENT_THEME_OPTIONS.map((o) => o.id));

export function loadAccentTheme(): AccentThemeId {
  if (typeof window === "undefined") return DEFAULT_ACCENT;
  try {
    const direct = window.localStorage.getItem(ACCENT_STORAGE_KEY)?.trim();
    if (direct && VALID_ACCENTS.has(direct)) {
      return direct as AccentThemeId;
    }

    // 以前の保存形式からアクセント設定のみ引き継ぎ
    const legacy = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (legacy) {
      const parsed = JSON.parse(legacy) as { accent?: string };
      if (parsed?.accent && VALID_ACCENTS.has(parsed.accent)) {
        return parsed.accent as AccentThemeId;
      }
    }
    return DEFAULT_ACCENT;
  } catch {
    return DEFAULT_ACCENT;
  }
}

export function saveAccentTheme(accent: AccentThemeId): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACCENT_STORAGE_KEY, accent);
    window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
  } catch {
    // プライベートモード等で保存できない場合は無視
  }
}

export function applyAccentToDocument(accent: AccentThemeId): void {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-accent", accent);
}
