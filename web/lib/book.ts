import raw from '../content/book.json';

export type Part = { id: string; text: string };
/** perChild: asked once for each child on the family tree, with {name} filled in. */
export type Question = { id: string; ref: string; type: string; text: string; lines?: number; perChild?: Part[] };
export type Quote = { text: string; source: string };
export type Chapter = {
  n: number; title: string; shortTitle: string; subtitle: string; titleInsert?: string;
  openerQuote?: Quote; closingQuote?: Quote; openerPrompt?: string; mementoHint?: string;
  questions: Question[];
};
export const book = raw as { title: string; tagline: string; chapters: Chapter[] };

export const chapter = (n: number) => book.chapters.find((c) => c.n === n);
export const typeLabel: Record<string, string> = {
  Fun: 'Just for fun', People: 'The people', Deep: 'Take your time', Message: 'A letter to you',
};
export const childQuestion = book.chapters.flatMap((c) => c.questions.map((question) => ({ c, question }))).find((x) => x.question.perChild)!;
export const MAX_CHILDREN = 20;
/** Where each child's pages keep their writing, recordings and photos: "6.5.2.birth". The number is the child's box on the tree. */
export const childQid = (child: number, part: string) => `${childQuestion.question.id}.${child}.${part}`;
/** First name only, so a question reads naturally. */
export const firstName = (full: string | undefined) => full?.trim().split(/\s+/)[0] ?? '';

/** Previous / next question across chapters, for the one-question-per-screen flow. */
export function neighbours(n: number, qid: string) {
  const flat = book.chapters.flatMap((c) => c.questions.map((q) => ({ n: c.n, id: q.id })));
  const i = flat.findIndex((x) => x.n === n && x.id === qid);
  return { prev: flat[i - 1], next: flat[i + 1] };
}
