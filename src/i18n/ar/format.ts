import type { Dictionary } from "../core";

/** The words inside dates, durations, sizes and "how long ago". */
export const format: Dictionary = {
  "{n} GB": "{n} ج.ب",
  "{n} MB": "{n} م.ب",
  "{n} KB": "{n} ك.ب",
  "{n} B": "{n} بايت",
  "{n}ms": "{n} م.ث",
  "{n}s": "{n} ث",
  "{m}m {s}s": "{m} د {s} ث",
  "{n}h ago": "قبل {n} ساعة",
  "1d ago": "قبل يوم",
  "{n}d ago": "قبل {n} يومًا",
  "{n} month ago|{n} months ago": "قبل شهر|قبل شهر|قبل شهرين|قبل {n} أشهر|قبل {n} شهرًا|قبل {n} شهر",
  "just now": "الآن",
  "{n} min ago": "قبل {n} دقيقة",
  "{n}h": "{n} س",
  "{n}d": "{n} ي",
};
