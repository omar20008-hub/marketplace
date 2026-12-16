import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ar } from "@/i18n/dictionary";
import { makeTranslate } from "@/i18n/core";

/**
 * The Arabic dictionary is keyed by the English text, so nothing at build time
 * notices a string that was written in English and never added. This does: every
 * literal `t("…")` in the source must have an Arabic entry, and an entry must keep
 * the {placeholders} its English text has.
 */

const root = join(__dirname, "..", "src");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "generated") return [];
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

const CALL = /(?<![\w.])(?:t(?:\.(?:n|rich))?|msg)\(\s*"((?:\\.|[^"\\])*)"/g;

function usedKeys() {
  const used = new Map<string, string>();
  for (const file of sources(root)) {
    if (file.includes(join("src", "i18n"))) continue;
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(CALL)) {
      used.set(JSON.parse(`"${match[1]}"`) as string, file.slice(root.length + 1));
    }
  }
  return used;
}

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("Arabic dictionary", () => {
  it("has an entry for every literal t() call in the source", () => {
    const missing = [...usedKeys()].filter(([key]) => !(key in ar));
    expect(
      missing.map(([key, file]) => `${file}: ${key}`),
      "add these to src/i18n/ar/*.ts",
    ).toEqual([]);
  });

  it("uses only the placeholders of the English text", () => {
    // Arabic may leave one out ({s} for a plural "s" has no Arabic counterpart) but never invent one.
    const wrong = Object.entries(ar).filter(([key, value]) => {
      const english = key.split("|").flatMap(placeholders);
      return value.split("|").flatMap(placeholders).some((p) => !english.includes(p));
    });
    expect(wrong.map(([key]) => key)).toEqual([]);
  });

  it("has no empty entries", () => {
    expect(Object.entries(ar).filter(([, value]) => !value.trim()).map(([key]) => key)).toEqual([]);
  });
});

describe("translate", () => {
  it("matches a server sentence against a placeholder key", () => {
    const t = makeTranslate("ar", { "Try again in {n} minute{s}.": "حاول بعد {n} دقيقة." });
    expect(t("Try again in 3 minutes.")).toBe("حاول بعد 3 دقيقة.");
    expect(t("Try again in 1 minute.")).toBe("حاول بعد 1 دقيقة.");
    expect(t("Something else entirely")).toBe("Something else entirely");
  });

  const t = makeTranslate("ar", { "Hello {name}": "مرحبًا {name}", "{n} agent|{n} agents": "لا وكلاء|وكيل واحد|وكيلان|{n} وكلاء|{n} وكيلًا|{n} وكيل" });
  const en = makeTranslate("en", { "Hello {name}": "مرحبًا {name}" });

  it("falls back to the English text", () => {
    expect(t("Unknown")).toBe("Unknown");
    expect(en("Hello {name}", { name: "Sam" })).toBe("Hello Sam");
  });

  it("fills placeholders", () => {
    expect(t("Hello {name}", { name: "سامي" })).toBe("مرحبًا سامي");
  });

  it("picks the Arabic plural form", () => {
    expect([0, 1, 2, 5, 11, 100].map((n) => t.n("{n} agent|{n} agents", n))).toEqual([
      "لا وكلاء",
      "وكيل واحد",
      "وكيلان",
      "5 وكلاء",
      "11 وكيلًا",
      "100 وكيل",
    ]);
  });

  it("uses the English singular and plural", () => {
    expect([1, 3].map((n) => en.n("{n} agent|{n} agents", n))).toEqual(["1 agent", "3 agents"]);
  });
});
