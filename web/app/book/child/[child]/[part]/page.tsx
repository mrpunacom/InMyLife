import { ChildQuestion } from '@/components/ChildQuestion';
import { childQuestion, MAX_CHILDREN } from '@/lib/book';

export const dynamicParams = false;
export function generateStaticParams() {
  return Array.from({ length: MAX_CHILDREN }, (_, i) => childQuestion.question.perChild!.map((p) => ({ child: String(i + 1), part: p.id }))).flat();
}

export default async function ChildPage({ params }: { params: Promise<{ child: string; part: string }> }) {
  const { child, part } = await params;
  return <ChildQuestion child={Number(child)} part={part} />;
}
