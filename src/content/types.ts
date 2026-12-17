export type PartId = 'orientation' | 'foundations' | 'eda' | 'production' | 'warehouse';

export type Level = 'easy' | 'medium' | 'hard' | 'project';

export type TopicKind = 'video' | 'note' | 'problem' | 'solution' | 'quiz';

export interface Topic {
  title: string;
  length?: string;
  kind?: TopicKind;
}

export interface Problem {
  /** Problem number from the course outline, e.g. "1.2.1". */
  id: string;
  title: string;
  level: Level;
  prompt: string;
  hint?: string;
  /** The worked answer. Plain code only: no Markdown fences. */
  answer: string;
  lang?: 'sql' | 'bash' | 'text';
  explain: string;
}

export interface QuizItem {
  id: string;
  question: string;
  options: string[];
  /** Zero-based index of the correct option. */
  correct: number;
  explain: string;
}

export type FigureName = 'query-order' | 'pipeline' | 'star-schema' | 'erd' | 'project-roadmap';

export type Block =
  | { kind: 'p'; text: string }
  | { kind: 'h'; text: string }
  | {
      kind: 'code';
      lang?: 'sql' | 'bash' | 'text';
      label?: string;
      code: string;
      caption?: string;
    }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'table'; headers: string[]; rows: string[][]; caption?: string }
  | {
      kind: 'note';
      variant?: 'key' | 'tip' | 'warn' | 'note' | 'history';
      title?: string;
      text: string;
    }
  | { kind: 'figure'; figure: FigureName; caption?: string }
  | { kind: 'quote'; text: string; source?: string };

export interface Term {
  term: string;
  definition: string;
}

export interface Chapter {
  /** Stable route id. Use the chapter number, e.g. "1.2" or "0.1". */
  id: string;
  part: PartId;
  number: string;
  title: string;
  subtitle: string;
  /** Approximate video time from the course outline, when listed. */
  minutes?: number;
  /** Short chapter introduction shown under the title. */
  lead: string;
  objectives: string[];
  /** Lesson topics from the course outline, in order. */
  topics?: Topic[];
  blocks: Block[];
  terms?: Term[];
  problems?: Problem[];
  quiz?: QuizItem[];
  takeaways?: string[];
  /** Use for lessons with a note about missing or special practice work. */
  practiceNote?: string;
}

export interface Part {
  id: PartId;
  label: string;
  title: string;
  description: string;
}
