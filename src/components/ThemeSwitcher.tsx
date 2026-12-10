"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Moon, Palette, Sun } from "lucide-react";
import {
  ACCENT_THEME_OPTIONS,
  type AccentThemeId,
  type ColorMode,
} from "@/lib/theme";

interface ThemeSwitcherProps {
  accent: AccentThemeId;
  mode: ColorMode;
  onSelectAccent: (accent: AccentThemeId) => void;
  onToggleMode: () => void;
}

const MULTI_CONIC_GRADIENT =
  "conic-gradient(#FF7A00 0deg 60deg, #F5C518 60deg 120deg, #0077FF 120deg 180deg, #16A34A 180deg 240deg, #EC4899 240deg 300deg, #8B5A2B 300deg 360deg)";

export function ThemeSwitcher({
  accent,
  mode,
  onSelectAccent,
  onToggleMode,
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
    <div ref={containerRef} className="relative flex items-center gap-2">
      {/* デスクトップ用：1タップのカラフル＋6色スウォッチバー */}
      <div
        className="hidden items-center gap-1.5 rounded-full border-2 border-[var(--border-ink)] bg-[var(--bg-surface)] px-2.5 py-1 shadow-[2px_2px_0_var(--shadow-ink)] lg:flex"
        role="group"
        aria-label="カラーテーマ選択"
      >
        <span className="mr-0.5 text-[11px] font-extrabold text-[var(--text-muted)]">
          推し色
        </span>
        {ACCENT_THEME_OPTIONS.map((option) => {
          const isSelected = accent === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelectAccent(option.id)}
              title={option.label}
              aria-label={`カラーテーマ: ${option.label}`}
              aria-pressed={isSelected}
              className={`relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#1C1917] transition-transform hover:scale-110 ${
                isSelected
                  ? "scale-110 ring-2 ring-[var(--text-main)] ring-offset-2 ring-offset-[var(--bg-surface)]"
                  : "opacity-85 hover:opacity-100"
              }`}
              style={{
                background: option.isMulti ? MULTI_CONIC_GRADIENT : option.hex,
              }}
            >
              {isSelected && (
                <Check
                  className={`h-3.5 w-3.5 stroke-[3] ${
                    option.id === "yellow" || option.isMulti
                      ? "text-[#1C1917] drop-shadow-[0_0_2px_rgba(255,255,255,0.9)]"
                      : "text-white"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* モバイル〜タブレット用：片手で押しやすいカラーパレット切替ボタン */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="カラーテーマを開く"
        className="pop-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-extrabold text-[var(--text-main)] lg:hidden"
      >
        <span
          className="inline-block h-4 w-4 rounded-full border-2 border-[#1C1917]"
          style={{
            background: currentOption.isMulti
              ? MULTI_CONIC_GRADIENT
              : currentOption.hex,
          }}
        />
        <Palette className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{currentOption.shortLabel}</span>
      </button>

      {/* ダーク視聴モード切替トグル */}
      <button
        type="button"
        onClick={onToggleMode}
        aria-pressed={mode === "dark"}
        title={
          mode === "dark"
            ? "ライトモード（オフホワイト）へ切替"
            : "ダーク視聴モードへ切替"
        }
        className={`pop-btn inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
          mode === "dark"
            ? "bg-[#2B3142] text-[#F5C518]"
            : "bg-[var(--bg-surface)] text-[var(--text-main)]"
        }`}
      >
        {mode === "dark" ? (
          <>
            <Sun className="h-4 w-4 text-[#F5C518]" />
            <span className="hidden sm:inline">ライト</span>
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-[#0077FF]" />
            <span className="hidden sm:inline">ダーク視聴</span>
          </>
        )}
      </button>

      {/* モバイル用パレットポップオーバー */}
      {open && (
        <div className="pop-card absolute top-full right-0 z-50 mt-2 w-64 rounded-2xl p-3.5 lg:hidden">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-black text-[var(--text-main)]">
              カラーテーマ切替
            </span>
            <span className="rounded-md bg-[var(--bg-surface-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-muted)]">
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
                  className={`flex min-h-[40px] items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left text-xs font-extrabold transition ${
                    option.isMulti ? "col-span-2" : ""
                  } ${
                    isSelected
                      ? "border-[var(--border-ink)] bg-[var(--accent-soft)] text-[var(--text-main)] shadow-[2px_2px_0_var(--shadow-ink)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--border-ink)]"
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
                        className={`h-3 w-3 stroke-[3] ${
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
