import { Languages } from "lucide-react"
import { useLanguage } from "@/app/i18n"

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage()
  const nextLanguage = language === "en" ? "bm" : "en"
  const label =
    language === "en"
      ? "Switch language to Bahasa Malaysia"
      : "Tukar bahasa ke Bahasa Inggeris"

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setLanguage(nextLanguage)}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-semibold text-ink-soft transition-colors hover:bg-surface-2 hover:text-ink"
    >
      <Languages className="size-4" />
      {nextLanguage === "bm" ? "BM" : "EN"}
    </button>
  )
}
