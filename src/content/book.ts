import type { Chapter, Part, Topic } from './types';
import { introChapters } from './intro';
import { foundationsAChapters } from './foundations-a';
import { foundationsBChapters } from './foundations-b';
import { projectOneChapters } from './project-one';
import { productionAChapters } from './production-a';
import { productionBChapters } from './production-b';
import { productionCChapters } from './production-c';
import { projectTwoChapters } from './project-two';

export const parts: Part[] = [
  {
    id: 'orientation',
    label: 'Front Matter',
    title: 'Orientation',
    description:
      'Start with the big picture: what SQL is, why data engineers depend on it, and how a pipeline turns raw records into trusted answers.',
  },
  {
    id: 'foundations',
    label: 'Part I',
    title: 'SQL Foundations',
    description:
      'The grammar of analytical SQL. Learn to read, filter, sort, summarize, join, and reason about the order in which a query runs.',
  },
  {
    id: 'eda',
    label: 'Project I',
    title: 'Exploratory Data Analysis',
    description:
      'Turn questions about the data engineering job market into three polished SQL analyses, then document and publish them with Git and GitHub.',
  },
  {
    id: 'production',
    label: 'Part II',
    title: 'Production SQL',
    description:
      'Go beyond reading data. Define schemas, change records safely, write reusable logic, classify rows, work with dates and arrays, and run window functions.',
  },
  {
    id: 'warehouse',
    label: 'Project II',
    title: 'Data Warehouse & ETL Pipeline',
    description:
      'Build an end-to-end pipeline: load a flat CSV, model a star schema warehouse, validate it, and publish flat, skills, and priority data marts.',
  },
];

/**
 * Every problem in the practice set also appears in the outline as a Problem
 * and a Solution entry. Some source modules list those entries explicitly; for
 * the others, add them here so the lesson map always mirrors the full outline.
 */
function withOutlineProblems(chapter: Chapter): Chapter {
  const problems = chapter.problems ?? [];
  const existing = chapter.topics ?? [];
  if (problems.length === 0) return chapter;

  const additions: Topic[] = [];
  for (const problem of problems) {
    const marker = `(${problem.id})`;
    const hasProblem = existing.some((topic) => topic.kind === 'problem' && topic.title.includes(marker));
    const hasSolution = existing.some((topic) => topic.kind === 'solution' && topic.title.includes(marker));
    if (!hasProblem) {
      additions.push({ title: `${problem.title} ${marker} - Problem`, length: 'Problem', kind: 'problem' });
    }
    if (!hasSolution) {
      additions.push({ title: `${problem.title} ${marker} - Solution`, length: 'Solution', kind: 'solution' });
    }
  }

  return additions.length > 0 ? { ...chapter, topics: [...existing, ...additions] } : chapter;
}

export const chapters: Chapter[] = [
  ...introChapters,
  ...foundationsAChapters,
  ...foundationsBChapters,
  ...projectOneChapters,
  ...productionAChapters,
  ...productionBChapters,
  ...productionCChapters,
  ...projectTwoChapters,
].map(withOutlineProblems);

export const chapterById = new Map(chapters.map((chapter) => [chapter.id, chapter]));

export const partById = new Map(parts.map((part) => [part.id, part]));

export const chaptersByPart = new Map(
  parts.map((part) => [part.id, chapters.filter((chapter) => chapter.part === part.id)]),
);

export const bookStats = {
  chapters: chapters.length,
  parts: parts.length,
  problems: chapters.reduce((total, chapter) => total + (chapter.problems?.length ?? 0), 0),
  quizQuestions: chapters.reduce((total, chapter) => total + (chapter.quiz?.length ?? 0), 0),
  projects: 2,
};

export function getChapterIndex(id: string): number {
  return chapters.findIndex((chapter) => chapter.id === id);
}

export function getNeighbours(id: string): { previous?: Chapter; next?: Chapter } {
  const index = getChapterIndex(id);
  if (index < 0) return {};
  return {
    previous: index > 0 ? chapters[index - 1] : undefined,
    next: index < chapters.length - 1 ? chapters[index + 1] : undefined,
  };
}

export function estimateReadingMinutes(chapter: Chapter): number {
  let words = chapter.lead.split(/\s+/).length;
  for (const block of chapter.blocks) {
    if (block.kind === 'p' || block.kind === 'h' || block.kind === 'note') {
      words += block.text.split(/\s+/).length;
    } else if (block.kind === 'list') {
      words += block.items.join(' ').split(/\s+/).length;
    } else if (block.kind === 'table') {
      words += block.rows.flat().join(' ').split(/\s+/).length;
    } else if (block.kind === 'code') {
      words += block.code.split(/\s+/).length / 3;
    }
  }
  return Math.max(3, Math.round(words / 210));
}
