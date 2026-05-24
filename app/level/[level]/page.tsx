import { notFound } from "next/navigation";
import { ChatMockup } from "@/src/components/ChatMockup";
import type { AutonomyLevel } from "@/src/types";

const validLevels = ["l1", "l2", "l3", "l4"] as const;

export function generateStaticParams() {
  return validLevels.map((level) => ({ level }));
}

export default async function LevelPage({
  params
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = await params;

  if (!validLevels.includes(level as (typeof validLevels)[number])) {
    notFound();
  }

  return <ChatMockup level={level.toUpperCase() as AutonomyLevel} />;
}
