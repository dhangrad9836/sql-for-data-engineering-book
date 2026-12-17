import { useEffect, useMemo, useRef, useState } from 'react';
import { chapters, partById } from '../content/book';
import type { Block, Chapter, Problem } from '../content/types';
import { CloseIcon, SearchIcon } from './Icons';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

interface SearchHit {
  chapter: Chapter;
  problem?: Problem;
  title: string;
  snippet: string;
  score: number;
}

const START_HERE = ['0.1', '1.1', '1.2', '1.11', '1.30', '1.34'];
const SUGGESTIONS = ['JOIN', 'window function', 'MERGE', 'CTE', 'Git', 'star schema'];

function stripInline(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\*([^*]+)\*/g, '$1');
}

function blockText(block: Block): string {
  switch (block.kind) {
    case 'p':
    case 'h':
      return stripInline(block.text);
    case 'note':
      return `${block.title ?? ''} ${stripInline(block.text)}`;
    case 'code':
      return `${block.label ?? ''} ${block.code}`;
    case 'list':
      return block.items.map(stripInline).join(' ');
    case 'table':
      return [block.headers, ...block.rows].flat().map(stripInline).join(' ');
    case 'quote':
      return stripInline(block.text);
    default:
      return '';
  }
}

function makeSnippet(text: string, query: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const lower = clean.toLowerCase();
  let at = -1;
  for (const term of terms) {
    const found = lower.indexOf(term);
    if (found >= 0 && (at < 0 || found < at)) at = found;
  }
  if (at < 0) return clean.slice(0, 130) + (clean.length > 130 ? '…' : '');
  const start = Math.max(0, at - 44);
  const end = Math.min(clean.length, at + 100);
  return `${start > 0 ? '…' : ''}${clean.slice(start, end)}${end < clean.length ? '…' : ''}`;
}

const index = chapters.map((chapter) => {
  const problemText = (chapter.problems ?? [])
    .map((problem) => `${problem.id} ${problem.title} ${stripInline(problem.prompt)} ${stripInline(problem.explain)}`)
    .join(' ');
  const text = [
    chapter.title,
    chapter.subtitle,
    chapter.lead,
    chapter.objectives.join(' '),
    (chapter.terms ?? []).map((term) => `${term.term} ${stripInline(term.definition)}`).join(' '),
    chapter.blocks.map(blockText).join(' '),
    problemText,
  ]
    .join(' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
  return { chapter, text };
});

function search(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const hits: SearchHit[] = [];

  for (const entry of index) {
    const { chapter, text } = entry;
    if (!terms.every((term) => text.includes(term))) continue;

    const titleLower = chapter.title.toLowerCase();
    const titleHit = titleLower.includes(q);
    let score = 0;
    if (titleLower.startsWith(q)) score += 30;
    else if (titleHit) score += 20;
    if (terms.every((term) => titleLower.includes(term))) score += 15;
    if (chapter.id === q || chapter.id.startsWith(`${q}.`)) score += 25;

    let snippetSource = chapter.lead;
    for (const block of chapter.blocks) {
      if (block.kind === 'p' && terms.some((term) => stripInline(block.text).toLowerCase().includes(term))) {
        snippetSource = stripInline(block.text);
        break;
      }
    }
    hits.push({
      chapter,
      title: `${chapter.number} · ${chapter.title}`,
      snippet: makeSnippet(snippetSource, q),
      score: score + 2,
    });

    for (const problem of chapter.problems ?? []) {
      const pText = `${problem.title} ${stripInline(problem.prompt)} ${problem.id}`.toLowerCase();
      if (!terms.every((term) => pText.includes(term))) continue;
      const pTitle = problem.title.toLowerCase();
      let pScore = 8;
      if (pTitle.startsWith(q)) pScore += 18;
      else if (pTitle.includes(q)) pScore += 10;
      if (problem.id === q) pScore += 20;
      hits.push({
        chapter,
        problem,
        title: problem.title,
        snippet: `Practice ${problem.id} · ${makeSnippet(stripInline(problem.prompt), q)}`,
        score: pScore,
      });
    }
  }

  return hits.sort((a, b) => b.score - a.score || a.chapter.number.localeCompare(b.chapter.number, undefined, { numeric: true })).slice(0, 14);
}

export function SearchDialog({ open, onClose, onNavigate }: SearchDialogProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const results = useMemo(() => search(query), [query]);
  const hasQuery = query.trim().length >= 2;

  if (!open) return null;

  const go = (id: string) => {
    onNavigate(id);
    onClose();
  };

  return (
    <div className="search-layer" role="presentation">
      <div className="search-backdrop" onClick={onClose} />
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search the book">
        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            if (results[0]) go(results[0].chapter.id);
          }}
        >
          <span className="search-input-icon"><SearchIcon size={20} /></span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search chapters, concepts, and practice problems…"
            aria-label="Search the book"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="icon-button search-close" onClick={onClose} aria-label="Close search">
            <CloseIcon size={19} />
          </button>
        </form>

        <div className="search-body">
          {!hasQuery ? (
            <>
              <div className="search-block">
                <p className="search-block-title">Start here</p>
                <div className="search-quick-list">
                  {START_HERE.map((id) => {
                    const chapter = chapters.find((item) => item.id === id);
                    if (!chapter) return null;
                    return (
                      <button type="button" className="search-quick" key={id} onClick={() => go(id)}>
                        <span>{chapter.number}</span>
                        <strong>{chapter.title}</strong>
                        <small>{chapter.subtitle}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="search-block">
                <p className="search-block-title">Try a topic</p>
                <div className="search-chips">
                  {SUGGESTIONS.map((suggestion) => (
                    <button type="button" key={suggestion} onClick={() => setQuery(suggestion)}>
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : results.length === 0 ? (
            <div className="search-empty">
              <p>No results for “{query.trim()}”.</p>
              <span>Try a shorter term, a problem number such as 1.30.5, or a SQL keyword.</span>
            </div>
          ) : (
            <>
              <p className="search-count">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
              <div className="search-results">
                {results.map((hit) => {
                  const part = partById.get(hit.chapter.part);
                  return (
                    <button
                      type="button"
                      className="search-result"
                      key={`${hit.chapter.id}-${hit.problem?.id ?? 'chapter'}`}
                      onClick={() => go(hit.chapter.id)}
                    >
                      <span className="search-result-meta">
                        <span>{part?.label} · Chapter {hit.chapter.number}</span>
                        {hit.problem ? <span className={`search-problem-tag tag-${hit.problem.level}`}>Practice {hit.problem.id}</span> : null}
                      </span>
                      <strong>{hit.title}</strong>
                      <span className="search-result-snippet">{hit.snippet}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
        <div className="search-footer">
          <span>Search title, prose, code, terms, and {chapters.reduce((n, c) => n + (c.problems?.length ?? 0), 0)} practice problems</span>
          <span><kbd>Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}
