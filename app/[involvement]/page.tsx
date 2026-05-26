import { notFound } from "next/navigation";
import {
  CommerceStudyMockup,
  type InvolvementSlug
} from "@/src/components/CommerceStudyMockup";

const validInvolvementSlugs = ["low", "middle", "high"] as const;

export function generateStaticParams() {
  return validInvolvementSlugs.map((involvement) => ({ involvement }));
}

export default async function InvolvementPage({
  params
}: {
  params: Promise<{ involvement: string }>;
}) {
  const { involvement } = await params;

  if (!validInvolvementSlugs.includes(involvement as InvolvementSlug)) {
    notFound();
  }

  return (
    <CommerceStudyMockup
      initialCondition="dial"
      initialLevel="L1"
      involvement={involvement as InvolvementSlug}
    />
  );
}
