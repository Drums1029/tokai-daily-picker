interface BrandLogoMarkProps {
  className?: string;
}

/**
 * 6色のカラーブロックで構成したオリジナルSVGアイコン（権利素材不使用）
 */
export function BrandLogoMark({ className = "h-10 w-10" }: BrandLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="#FFFBF2"
        stroke="#1C1917"
        strokeWidth="4"
      />
      {/* 上段3ブロック：オレンジ・イエロー・ブルー */}
      <rect
        x="8"
        y="9"
        width="14"
        height="21"
        rx="4"
        fill="#FF7A00"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      <rect
        x="25"
        y="9"
        width="14"
        height="21"
        rx="4"
        fill="#F5C518"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      <rect
        x="42"
        y="9"
        width="14"
        height="21"
        rx="4"
        fill="#0077FF"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      {/* 下段3ブロック：グリーン・ピンク・ブラウン */}
      <rect
        x="8"
        y="34"
        width="14"
        height="21"
        rx="4"
        fill="#16A34A"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      <rect
        x="25"
        y="34"
        width="14"
        height="21"
        rx="4"
        fill="#EC4899"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      <rect
        x="42"
        y="34"
        width="14"
        height="21"
        rx="4"
        fill="#8B5A2B"
        stroke="#1C1917"
        strokeWidth="2.5"
      />
      {/* 中央プレイバッジ */}
      <circle
        cx="32"
        cy="32"
        r="11"
        fill="#FFFBF2"
        stroke="#1C1917"
        strokeWidth="3"
      />
      <path d="M29 26.8L38 32L29 37.2V26.8Z" fill="#1C1917" />
    </svg>
  );
}
