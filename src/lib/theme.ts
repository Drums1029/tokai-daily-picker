export type AccentThemeId =
  | "colorful"
  | "orange"
  | "yellow"
  | "blue"
  | "green"
  | "pink"
  | "brown";

export type ColorMode = "light" | "dark";

export interface ThemePreference {
  accent: AccentThemeId;
  mode: ColorMode;
}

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
    label: "カラフル標準",
    shortLabel: "標準",
    hex: "#FF7A00",
    isMulti: true,
  },
  { id: "orange", label: "オレンジ", shortLabel: "橙", hex: "#FF7A00" },
  { id: "yellow", label: "イエロー", shortLabel: "黄", hex: "#F5C518" },
  { id: "blue", label: "ブルー", shortLabel: "青", hex: "#0077FF" },
  { id: "green", label: "グリーン", shortLabel: "緑", hex: "#16A34A" },
  { id: "pink", label: "ピンク", shortLabel: "桃", hex: "#EC4899" },
  { id: "brown", label: "ブラウン", shortLabel: "茶", hex: "#8B5A2B" },
];

export const DEFAULT_THEME: ThemePreference = {
  accent: "colorful",
  mode: "light",
};

const THEME_STORAGE_KEY = "tokai_picker_theme_v1";

const VALID_ACCENTS = new Set<string>(ACCENT_THEME_OPTIONS.map((o) => o.id));

export function loadThemePreference(): ThemePreference {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ThemePreference>;
    const accent =
      parsed.accent && VALID_ACCENTS.has(parsed.accent)
        ? (parsed.accent as AccentThemeId)
        : DEFAULT_THEME.accent;
    const mode: ColorMode = parsed.mode === "dark" ? "dark" : "light";
    return { accent, mode };
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveThemePreference(pref: ThemePreference): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(pref));
  } catch {
    // プライベートモード等で保存できない場合は無視
  }
}

export function applyThemeToDocument(pref: ThemePreference): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-accent", pref.accent);
  root.setAttribute("data-mode", pref.mode);
}
