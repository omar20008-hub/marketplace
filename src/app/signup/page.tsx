import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { AuthShell } from "../login/auth-shell";
import { SignupForm } from "./signup-form";

import { getT } from "@/i18n/server";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Create an account · Builder") };
}

export default async function SignupPage() {
  const t = await getT();
  if (await currentUser()) redirect("/");

  return (
    <AuthShell title={t("Create an account")} lede={t("Agents you can run, from a marketplace you can trust.")}>
      <SignupForm minPasswordLength={MIN_PASSWORD_LENGTH} />
    </AuthShell>
  );
}
