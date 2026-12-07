import { getDatasetMeta } from "@/lib/dataset";
import PyqClient from "@/app/(dashboard)/pyqs/PYQClient";

export const dynamic = "force-dynamic";

export default async function PyqsPage() {
  const meta = await getDatasetMeta();

  // Only the small metadata object (subjects/chapters/counts) is passed to
  // the client. The 24 MB question dataset is served by /api/questions on
  // demand — shipping it as page props would bloat every response and can
  // exceed serverless payload limits (e.g. on Vercel).
  return <PyqClient meta={meta} />;
}
