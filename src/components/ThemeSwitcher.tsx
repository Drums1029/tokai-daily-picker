"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { ACCENT_THEME_OPTIONS, type AccentThemeId } from "@/lib/theme";

interface ThemeSwitcherProps {
  accent: AccentThemeId;
  onSelectAccent: (accent: AccentThemeId) => void;
}

const MULTI_CONIC_GRADIENT =
  "conic-gradient(#FF7A00 0deg 60deg, #F5C518 60deg 120deg, #0077FF 120deg 180deg, #16A34A 180deg 240deg, #EC4899 240deg 300deg, #8B5A2B 300deg 360deg)";

export function ThemeSwitcher({
  accent,
  onSelectAccent,
}: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentOption =
    ACCENT_THEME_OPTIONS.find((opt) => opt.id === accent) ??
    ACCENT_THEME_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative flex items-center">
      {/* デスクトップ用：現在カラー名表示＋7色スウォッチバー */}
      <div
        className="hidden items-center gap-2 rounded-full border-2 border-[var(--card-border)] bg-[var(--bg-surface)] px-3 py-1.5 shadow-[2.5px_2.5px_0_var(--card-shadow)] lg:flex"
        role="group"
        aria-label="カラーテーマ選択"
      >
        <span
          className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#1C1917] px-2.5 py-0.5 text-[11px] font-black"
          style={{
            backgroundColor: "var(--accent)",
            color: "var(--accent-fg)",
          }}
        >
          <Palette className="h-3 w-3" />
          {currentOption.label}
        </span>

        <div className="flex items-center gap-1.5">
          {ACCENT_THEME_OPTIONS.map((option) => {
            const isSelected = accent === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectAccent(option.id)}
                title={`テーマ: ${option.label}`}
                aria-label={`カラーテーマ: ${option.label}`}
                aria-pressed={isSelected}
                className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1C1917] transition-transform hover:scale-110 ${
                  isSelected
                    ? "scale-110 ring-2 ring-[var(--text-main)] ring-offset-2 ring-offset-[var(--bg-surface)]"
                    : "opacity-80 hover:opacity-100"
                }`}
                style={{
                  background: option.isMulti ? MULTI_CONIC_GRADIENT : option.hex,
                }}
              >
                {isSelected && (
                  <Check
                    className={`h-3.5 w-3.5 stroke-[3.2] ${
                      option.id === "yellow" || option.isMulti
                        ? "text-[#1C1917] drop-shadow-[0_0_2px_rgba(255,255,255,0.95)]"
                        : "text-white"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* モバイル〜タブレット用：選択中カラーが一目で分かるトリガーボタン */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={`カラーテーマ選択（現在: ${currentOption.label}）`}
        className="pop-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-black text-[var(--text-main)] lg:hidden"
      >
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1C1917]"
          style={{
            background: currentOption.isMulti
              ? MULTI_CONIC_GRADIENT
              : currentOption.hex,
          }}
        >
          <Check
            className={`h-2.5 w-2.5 stroke-[3.5] ${
              currentOption.id === "yellow" || currentOption.isMulti
                ? "text-[#1C1917]"
                : "text-white"
            }`}
          />
        </span>
        <span className="max-w-[5.5rem] truncate">{currentOption.shortLabel}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* モバイル用パレットポップオーバー */}
      {open && (
        <div className="pop-card absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl p-3.5 lg:hidden">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-[var(--text-main)]">
              <Palette className="h-3.5 w-3.5 text-[var(--accent)]" />
              カラーテーマ
            </span>
            <span
              className="rounded-full border-[1.5px] border-[#1C1917] px-2.5 py-0.5 text-[11px] font-black"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-fg)",
              }}
            >
              {currentOption.label}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {ACCENT_THEME_OPTIONS.map((option) => {
              const isSelected = accent === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onSelectAccent(option.id);
                    setOpen(false);
                  }}
                  aria-pressed={isSelected}
                  className={`flex min-h-[42px] items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left text-xs font-black transition ${
                    option.isMulti ? "col-span-2" : ""
                  } ${
                    isSelected
                      ? "border-[var(--card-border)] bg-[var(--accent-soft)] text-[var(--text-main)] shadow-[2px_2px_0_var(--card-shadow)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--card-border)]"
                  }`}
                >
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-[#1C1917]"
                    style={{
                      background: option.isMulti
                        ? MULTI_CONIC_GRADIENT
                        : option.hex,
                    }}
                  >
                    {isSelected && (
                      <Check
                        className={`h-3 w-3 stroke-[3.2] ${
                          option.id === "yellow" || option.isMulti
                            ? "text-[#1C1917]"
                            : "text-white"
                        }`}
                      />
                    )}
                  </span>
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
