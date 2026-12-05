import { notFound } from 'next/navigation';
import { book, chapter, neighbours } from '@/lib/book';
import { ChildrenScreen } from '@/components/ChildrenScreen';
import { QuestionScreen } from '@/components/QuestionScreen';

export function generateStaticParams() {
  return book.chapters.flatMap((c) => c.questions.map((q) => ({ n: String(c.n), q: q.id })));
}

export default async function QuestionPage({ params }: { params: Promise<{ n: string; q: string }> }) {
  const { n, q } = await params;
  const c = chapter(Number(n));
  const question = c?.questions.find((x) => x.id === decodeURIComponent(q));
  if (!c || !question) notFound();
  const { prev, next } = neighbours(c.n, question.id);
  const idx = c.questions.indexOf(question);
  const prevHref = prev ? `/book/${prev.n}/${prev.id}` : `/book/${c.n}`;
  const nextHref = next ? `/book/${next.n}/${next.id}` : '/book';
  const common = { chapterNo: c.n, chapterTitle: c.shortTitle, index: idx, total: c.questions.length, prevHref, nextHref, nextLabel: next ? 'Next' : 'Finish' };
  if (question.perChild) return <ChildrenScreen {...common} />;
  return <QuestionScreen key={question.id} {...common} question={question} />;
}
