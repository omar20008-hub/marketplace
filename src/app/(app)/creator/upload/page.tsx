import { requireRole } from "@/lib/auth";
import { UploadForm } from "./upload-form";

import { getT } from "@/i18n/server";
export async function generateMetadata() {
  const t = await getT();
  return { title: t("Upload a product · Builder") };
}

export default async function UploadPage() {
  await requireRole("CREATOR");
  return <UploadForm />;
}
