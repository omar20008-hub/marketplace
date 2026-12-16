import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { n8n } from "@/lib/n8n";
import {
  credentialLabel,
  fallbackCredentialSchema,
  hasFacebookSignIn,
  isPlatformOAuth,
  knownCredentialSchema,
  oauthStartUrl,
  platformSideConnections,
} from "@/lib/credentials";
import { connectErrorText, GOOGLE_DRIVE_CREDENTIAL } from "@/lib/google-oauth";
import { isPlatformHeld } from "@/lib/credentials";
import { SetupWizard, type SetupRequirement } from "./wizard";

import { getT } from "@/i18n/server";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Add to workspace · Builder") };
}

export default async function SetupPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    connected?: string;
    connect_error?: string;
  }>;
}) {
  const { slug } = await params;
  const {
    connected,
    connect_error: connectError,
  } = await searchParams;
  const user = await requireUser();

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { requirements: { orderBy: { sortOrder: "asc" } } },
  });
  if (!product) notFound();
  if (product.status !== "PUBLISHED") redirect(`/marketplace/${slug}`);

  const [accounts, adapters] = await Promise.all([
    prisma.connector.findMany({ where: { userId: user.id } }),
    prisma.storageAdapter.findMany(),
  ]);

  const byType = new Map(accounts.map((account) => [account.credentialType, account]));

  // The generated connection form. Fields come from n8n's own credential schema
  // so the user never types JSON, and the platform never guesses field names.
  // Connections the platform uses itself (Ads Campaign calls Meta from here) have no
  // row of their own, so they are added to what the wizard shows.
  const declared = new Set(product.requirements.map((r) => r.credentialType));
  const sideRequirements = platformSideConnections(product.templateId)
    .filter((type) => !declared.has(type))
    .map((type, index) => ({
      id: `side:${type}`,
      kind: "CONNECTION" as const,
      label: credentialLabel(type),
      note: null,
      credentialType: type,
      providedBy: "USER" as const,
      sortOrder: product.requirements.length + index,
    }));

  const requirements: SetupRequirement[] = await Promise.all(
    [...product.requirements, ...sideRequirements].map(async (requirement) => {
      const account = requirement.credentialType
        ? byType.get(requirement.credentialType)
        : undefined;
      // A connection the platform holds through its own sign-in flow has no
      // fields to fill in — the wizard shows a button instead.
      const platformOAuth =
        requirement.providedBy === "USER" &&
        requirement.credentialType !== null &&
        isPlatformOAuth(requirement.credentialType) &&
        account?.status !== "ACTIVE";

      // Facebook is signed in with first and a pasted token is the second way, so it
      // gets the button and the form both.
      const facebookSignIn =
        requirement.providedBy === "USER" &&
        requirement.credentialType !== null &&
        hasFacebookSignIn(requirement.credentialType) &&
        account?.status !== "ACTIVE";

      // A key the platform holds has no fields for the person either.
      const platformHeld =
        requirement.credentialType !== null && isPlatformHeld(requirement.credentialType);

      const schema =
        !platformOAuth &&
        !platformHeld &&
        requirement.providedBy === "USER" &&
        requirement.credentialType &&
        account?.status !== "ACTIVE"
          ? (knownCredentialSchema(requirement.credentialType) ??
            (await n8n.credentialSchema(requirement.credentialType)) ??
            fallbackCredentialSchema(requirement.credentialType))
          : null;

      return {
        id: requirement.id,
        kind: requirement.kind,
        label: requirement.label,
        note: requirement.note,
        credentialType: requirement.credentialType,
        providedBy: platformHeld ? "PLATFORM" : requirement.providedBy,
        connected: platformHeld || account?.status === "ACTIVE",
        accountRef: account?.accountRef ?? null,
        connectUrl:
          platformOAuth || facebookSignIn
            ? oauthStartUrl(`/marketplace/${slug}/setup`, requirement.credentialType!)
            : null,
        connectLabel: facebookSignIn
          ? account?.status === "EXPIRED"
            ? "Reconnect with Facebook"
            : "Continue with Facebook"
          : account?.status === "EXPIRED"
            ? "Reconnect"
            : "Connect",
        fields: schema
          ? Object.entries(schema.properties).map(([name, property]) => ({
              name,
              label: property.title ?? name,
              description: property.description ?? null,
              secret: property.format === "password",
              required: schema.required?.includes(name) ?? false,
              default:
                typeof property.default === "string" ? property.default : null,
            }))
          : [],
      };
    }),
  );

  return (
    <SetupWizard
      product={{
        id: product.id,
        slug: product.slug,
        title: product.title,
        version: product.version,
        invocationMode: product.invocationMode,
      }}
      requirements={requirements}
      knowledge={
        product.usesKnowledge
          ? {
              connected: byType.get(GOOGLE_DRIVE_CREDENTIAL)?.status === "ACTIVE",
              accountRef: byType.get(GOOGLE_DRIVE_CREDENTIAL)?.accountRef ?? null,
              connectUrl: oauthStartUrl(`/marketplace/${slug}/setup`),
              connectLabel:
                byType.get(GOOGLE_DRIVE_CREDENTIAL)?.status === "EXPIRED"
                  ? "Reconnect"
                  : "Connect",
            }
          : null
      }
      notice={
        connectError
          ? {
              tone: "error",
              text: connectErrorText(connectError),
            }
          : connected
            ? { tone: "ok", text: "Connected." }
            : null
      }
      // Only destinations with an active adapter are offered. A disabled one is
      // not shown at all, rather than shown and refused.
      backends={adapters
        .filter((adapter) => adapter.active)
        .map((adapter) => ({ backend: adapter.backend, label: adapter.displayName }))}
    />
  );
}
