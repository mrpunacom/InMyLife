import { notFound } from 'next/navigation';
import { book, chapter, neighbours } from '@/lib/book';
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
  return <QuestionScreen chapterNo={c.n} chapterTitle={c.shortTitle} question={question} index={idx} total={c.questions.length} prev={prev} next={next} />;
}
