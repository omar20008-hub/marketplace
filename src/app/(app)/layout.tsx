import { AppShell } from "@/components/app/app-shell";
import { requireUser } from "@/lib/auth";

/**
 * Every screen in this group needs an account: a visitor is sent to /login. Only the
 * sign-in and sign-up pages (and the privacy policy they link to) stay open.
 */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <AppShell>{children}</AppShell>;
}
