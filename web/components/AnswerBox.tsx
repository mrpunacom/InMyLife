'use client';
import { Mark } from '@tiptap/core';
import Document from '@tiptap/extension-document';
import Paragraph from '@tiptap/extension-paragraph';
import Text from '@tiptap/extension-text';
import { UndoRedo } from '@tiptap/extensions';
import { EditorContent, useEditor } from '@tiptap/react';
import { forwardRef, useEffect, useImperativeHandle } from 'react';
import { fromDoc, toDoc, type Range } from '@/lib/spoken';

/** Marks words that came from a recording. Not inclusive: typing straight after them is ordinary typing. */
const Spoken = Mark.create({
  name: 'spoken',
  inclusive: false,
  parseHTML: () => [{ tag: 'span.spoken' }],
  renderHTML: () => ['span', { class: 'spoken' }, 0],
});

export type AnswerHandle = { addSpoken: (words: string) => void };

type Props = { text: string; spoken: Range[]; disabled: boolean; onChange: (text: string, spoken: Range[]) => void };

/** The written answer: one box holding both typed words and words added from recordings. */
export const AnswerBox = forwardRef<AnswerHandle, Props>(function AnswerBox({ text, spoken, disabled, onChange }, ref) {
  const editor = useEditor({
    extensions: [Document, Paragraph, Text, UndoRedo, Spoken],
    content: toDoc(text, spoken), // read once; after that the editor holds the words
    editable: !disabled,
    immediatelyRender: false,
    parseOptions: { preserveWhitespace: 'full' },
    editorProps: { attributes: { role: 'textbox', 'aria-multiline': 'true', 'aria-label': 'Your answer', autocapitalize: 'sentences', spellcheck: 'true' } },
    onUpdate: ({ editor }) => { const v = fromDoc(editor.getJSON()); onChange(v.text, v.spoken); },
  });

  useEffect(() => { editor?.setEditable(!disabled, false); }, [editor, disabled]);

  useImperativeHandle(ref, () => ({
    // Spoken words go on a fresh line, after a blank one, at the end of the answer.
    addSpoken(words: string) {
      if (!editor) return;
      const cur = fromDoc(editor.getJSON());
      const before = cur.text.trimEnd();
      const start = before ? before.length + 2 : 0;
      const added = words.trim();
      if (!added) return;
      const next = (before ? `${before}\n\n` : '') + added;
      const kept = cur.spoken.map(([a, b]): Range => [a, Math.min(b, before.length)]).filter(([a, b]) => a < b);
      editor.commands.setContent(toDoc(next, [...kept, [start, next.length]]), { emitUpdate: true });
    },
  }), [editor]);

  const empty = editor ? editor.isEmpty : !text;
  return <EditorContent editor={editor} className={`answer${empty ? ' empty' : ''}${disabled ? ' off' : ''}`} />;
});
