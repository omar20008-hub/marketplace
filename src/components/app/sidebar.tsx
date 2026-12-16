"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brain, FileText, Languages, Layers, LogIn, LogOut, PanelLeft, PenSquare, Search, Shield, SquareCode, X } from "lucide-react";
import { Avatar } from "@/components/ds";
import { logout } from "@/server/auth-actions";
import { setLocale } from "@/server/locale-actions";
import { useLocale, useT } from "@/i18n/client";

export type SidebarThread = {
  id: string;
  title: string;
  time: string;
  group: string;
};

export type SidebarUser = {
  name: string;
  initials: string;
  avatarTint: string;
  avatarInk: string;
  line: string;
  isAdmin: boolean;
  isCreator: boolean;
};

export type SidebarCounts = {
  workspace: number;
  accountsNeedAttention: boolean;
};

const iconProps = {
  size: 18,
  strokeWidth: 1.8,
  className: "flex-none",
} as const;

export function Sidebar({
  user,
  threads,
  counts,
}: {
  user: SidebarUser | null;
  threads: SidebarThread[];
  counts: SidebarCounts;
}) {
  const t = useT();
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();

  const nav = [
    { href: "/", label: t("New task"), icon: <PenSquare {...iconProps} />, exact: true },
    {
      href: "/tuning",
      label: t("Tuning"),
      icon: <Layers {...iconProps} />,
      // Agent and connector pages still live under their old paths.
      alsoActive: ["/marketplace", "/workspace", "/accounts", "/logins"],
      trailing: user ? (
        <span className="flex items-center gap-1.5">
          {counts.accountsNeedAttention ? (
            <span className="size-[7px] rounded-full bg-warn" />
          ) : null}
          <span className="text-xs text-ink-3">{counts.workspace}</span>
        </span>
      ) : null,
    },
    ...(user ? [{ href: "/memory", label: t("Memory"), icon: <Brain {...iconProps} /> }] : []),
    ...(user ? [{ href: "/files", label: t("Files"), icon: <FileText {...iconProps} /> }] : []),
    ...(user?.isCreator
      ? [{ href: "/creator", label: t("Creator studio"), icon: <SquareCode {...iconProps} /> }]
      : []),
    ...(user?.isAdmin
      ? [{ href: "/admin", label: t("Admin"), icon: <Shield {...iconProps} /> }]
      : []),
  ];

  const isActive = (href: string, exact?: boolean, alsoActive: string[] = []) =>
    exact
      ? pathname === href
      : [href, ...alsoActive].some((base) => pathname === base || pathname.startsWith(`${base}/`));

  /**
   * Search filters the list already on screen rather than asking the server.
   * Every thread the sidebar can show is in this prop, so a round trip would
   * add latency and find nothing extra.
   */
  const needle = query.trim().toLowerCase();
  const found = needle
    ? threads.filter((thread) => thread.title.toLowerCase().includes(needle))
    : threads;

  const groups = found.reduce<Record<string, SidebarThread[]>>((acc, thread) => {
    (acc[thread.group] ??= []).push(thread);
    return acc;
  }, {});

  function closeSearch() {
    setSearching(false);
    setQuery("");
  }

  const panel = (
    <div className="flex h-full w-[260px] flex-none flex-col border-e border-selected bg-sidebar">
      <div className="flex h-14 items-center justify-between pe-3 ps-4">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <span className="flex size-[26px] items-center justify-center rounded-[8px] bg-ink text-sm font-semibold text-white">
            B
          </span>
          <span className="text-base font-semibold tracking-[-0.01em]">Builder</span>
        </Link>
        <div className="flex gap-0.5 text-ink-2">
          <button
            type="button"
            aria-label={searching ? t("Close search") : t("Search tasks")}
            aria-expanded={searching}
            onClick={() => (searching ? closeSearch() : setSearching(true))}
            className={clsx(
              "flex size-[34px] items-center justify-center rounded-[8px] hover:bg-selected",
              searching && "bg-selected text-ink",
            )}
          >
            <Search {...iconProps} />
          </button>
          <form action={setLocale}>
            <input type="hidden" name="locale" value={locale === "ar" ? "en" : "ar"} />
            <button
              type="submit"
              aria-label={t("Language")}
              title={locale === "ar" ? t("English") : t("العربية")}
              className="flex size-[34px] items-center justify-center rounded-[8px] hover:bg-selected"
            >
              <Languages {...iconProps} />
            </button>
          </form>
          <button
            type="button"
            aria-label={t("Close menu")}
            onClick={() => setOpen(false)}
            className="flex size-[34px] items-center justify-center rounded-[8px] hover:bg-selected md:hidden"
          >
            <X {...iconProps} />
          </button>
          <span className="hidden size-[34px] items-center justify-center rounded-[8px] text-ink-2 md:flex">
            <PanelLeft {...iconProps} className="flex-none rtl:-scale-x-100" />
          </span>
        </div>
      </div>

      {searching ? (
        <div className="px-2 pb-1">
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") closeSearch();
            }}
            placeholder={t("Search tasks…")}
            aria-label={t("Search tasks")}
            className="h-9 w-full rounded-row border border-line bg-canvas px-2.5 text-sm placeholder:text-ink-3 focus:outline-2 focus:outline-offset-[-1px] focus:outline-link"
          />
        </div>
      ) : null}

      <nav className="flex flex-col gap-px px-2 pb-1">
        {nav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={clsx(
              "flex h-9 items-center gap-2.5 rounded-row px-2.5 text-sm text-ink",
              isActive(item.href, item.exact, "alsoActive" in item ? item.alsoActive : undefined) ? "bg-selected" : "hover:bg-selected/60",
            )}
          >
            {item.icon}
            <span className="flex-1 truncate">{item.label}</span>
            {item.trailing}
          </Link>
        ))}
      </nav>

      <div className="flex-1 overflow-y-auto px-2 pt-4">
        {needle && found.length === 0 ? (
          <p className="px-2.5 py-2 text-sm text-ink-3">
            {t("No task matches “{query}”.", { query: query.trim() })}
          </p>
        ) : null}

        {Object.entries(groups).map(([group, items]) => (
          <div key={group}>
            <div className="px-2.5 pt-2.5 pb-1.5 text-xs text-ink-3">{t(group)}</div>
            {items.map((thread) => (
              <Link
                key={thread.id}
                href={`/tasks/${thread.id}`}
                onClick={() => setOpen(false)}
                className={clsx(
                  "flex h-[34px] items-center justify-between gap-2 rounded-row px-2.5 text-sm",
                  pathname === `/tasks/${thread.id}` ? "bg-selected" : "hover:bg-selected/60",
                )}
              >
                <span className="truncate text-ink">{thread.title}</span>
                {thread.time ? (
                  <span className="flex-none text-xs text-ink-3">{thread.time}</span>
                ) : null}
              </Link>
            ))}
          </div>
        ))}
      </div>

      <div className="flex items-center gap-1 border-t border-selected px-2 pt-2.5 pb-3">
        {user ? (
          <>
            <Link
              href="/tuning"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-row px-2.5 py-2 text-ink hover:bg-selected/60"
            >
              <Avatar initials={user.initials} tint={user.avatarTint} ink={user.avatarInk} />
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm font-medium">{user.name}</span>
                <span className="truncate text-xs text-ink-3">{user.line}</span>
              </span>
            </Link>
            <form action={logout}>
              <button
                type="submit"
                aria-label={t("Sign out")}
                title={t("Sign out")}
                className="flex size-8 items-center justify-center rounded-row text-ink-3 hover:bg-selected hover:text-ink"
              >
                <LogOut size={16} strokeWidth={1.8} />
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/login"
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-row px-2.5 py-2 text-ink hover:bg-selected/60"
          >
            <span className="flex size-8 flex-none items-center justify-center rounded-full bg-selected text-ink-2">
              <LogIn size={16} strokeWidth={1.8} />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{t("Log in")}</span>
              <span className="truncate text-xs text-ink-3">
                {t("Save your work and connect accounts")}
              </span>
            </span>
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Phone: a bar that opens the same panel as a sheet. */}
      <div className="flex h-14 items-center gap-2 border-b border-selected bg-sidebar px-3 md:hidden">
        <button
          type="button"
          aria-label={t("Open menu")}
          onClick={() => setOpen(true)}
          className="flex size-9 items-center justify-center rounded-[8px] text-ink-2 hover:bg-selected"
        >
          <PanelLeft {...iconProps} className="flex-none rtl:-scale-x-100" />
        </button>
        <Link href="/" className="flex items-center gap-2 text-ink">
          <span className="flex size-[26px] items-center justify-center rounded-[8px] bg-ink text-sm font-semibold text-white">
            B
          </span>
          <span className="text-base font-semibold tracking-[-0.01em]">Builder</span>
        </Link>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="h-full">{panel}</div>
          <button
            type="button"
            aria-label={t("Close menu")}
            className="flex-1 bg-ink/20"
            onClick={() => setOpen(false)}
          />
        </div>
      ) : null}

      <div className="hidden h-full md:block">{panel}</div>
    </>
  );
}
