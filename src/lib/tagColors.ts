export interface TagColorStyle {
  /** ピル背景・文字・枠線クラス */
  pillClass: string;
  /** アクティブ選択時のクラス */
  activeClass: string;
  /** 左側ドット色 */
  dotColor: string;
}

const TAG_PALETTE = {
  orange: {
    pillClass:
      "bg-[#FF7A00]/14 text-[#B85300] border-[#FF7A00]/60 dark-tag-orange",
    activeClass: "bg-[#FF7A00] text-white border-[#1C1917]",
    dotColor: "#FF7A00",
  },
  yellow: {
    pillClass:
      "bg-[#F5C518]/22 text-[#8A6900] border-[#D9A700]/70 dark-tag-yellow",
    activeClass: "bg-[#F5C518] text-[#1C1917] border-[#1C1917]",
    dotColor: "#F5C518",
  },
  blue: {
    pillClass:
      "bg-[#0077FF]/14 text-[#0055BA] border-[#0077FF]/60 dark-tag-blue",
    activeClass: "bg-[#0077FF] text-white border-[#1C1917]",
    dotColor: "#0077FF",
  },
  green: {
    pillClass:
      "bg-[#16A34A]/14 text-[#0F7033] border-[#16A34A]/60 dark-tag-green",
    activeClass: "bg-[#16A34A] text-white border-[#1C1917]",
    dotColor: "#16A34A",
  },
  pink: {
    pillClass:
      "bg-[#EC4899]/14 text-[#B0246A] border-[#EC4899]/60 dark-tag-pink",
    activeClass: "bg-[#EC4899] text-white border-[#1C1917]",
    dotColor: "#EC4899",
  },
  brown: {
    pillClass:
      "bg-[#8B5A2B]/15 text-[#663F1B] border-[#8B5A2B]/60 dark-tag-brown",
    activeClass: "bg-[#8B5A2B] text-white border-[#1C1917]",
    dotColor: "#8B5A2B",
  },
} as const satisfies Record<string, TagColorStyle>;

type PaletteKey = keyof typeof TAG_PALETTE;

const TAG_COLOR_MAP: Record<string, PaletteKey> = {
  文理: "blue",
  寝たら: "orange",
  十字架: "brown",
  旅行: "green",
  クイズ: "yellow",
  料理: "pink",
  検証: "blue",
  "1週間": "orange",
  選手権: "yellow",
  ドッキリ: "pink",
};

const PALETTE_KEYS: PaletteKey[] = [
  "orange",
  "yellow",
  "blue",
  "green",
  "pink",
  "brown",
];

export function getTagColorStyle(tag: string): TagColorStyle {
  const mapped = TAG_COLOR_MAP[tag];
  if (mapped) {
    return TAG_PALETTE[mapped];
  }
  let hash = 0;
  for (let i = 0; i < tag.length; i += 1) {
    hash = (hash * 31 + tag.charCodeAt(i)) >>> 0;
  }
  const key = PALETTE_KEYS[hash % PALETTE_KEYS.length];
  return TAG_PALETTE[key];
}
