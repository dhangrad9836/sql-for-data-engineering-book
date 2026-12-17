import { useState } from 'react';
import {
  chaptersByPart,
  estimateReadingMinutes,
  getNeighbours,
  partById,
} from '../content/book';
import type { Chapter } from '../content/types';
import { Inline } from './Inline';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  InfoIcon,
  ListIcon,
  MenuIcon,
  SparkIcon,
} from './Icons';
import { Problems } from './Problems';
import { Prose } from './Prose';
import { Quiz } from './Quiz';
import { Sidebar } from './Sidebar';

interface ReaderProps {
  chapter: Chapter;
  completed: Set<string>;
  onToggleComplete: (id: string) => void;
  onNavigate: (id: string) => void;
  onGoHome: () => void;
}

const SECTION_LABEL: Record<string, string> = {
  video: 'Video',
  note: 'Note',
  problem: 'Problem',
  solution: 'Solution',
  quiz: 'Quiz',
};

export function Reader({ chapter, completed, onToggleComplete, onNavigate, onGoHome }: ReaderProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const part = partById.get(chapter.part);
  const { previous, next } = getNeighbours(chapter.id);
  const isComplete = completed.has(chapter.id);
  const readMinutes = estimateReadingMinutes(chapter);
  const partChapters = chaptersByPart.get(chapter.part) ?? [];
  const partPosition = partChapters.findIndex((item) => item.id === chapter.id) + 1;

  const headings = chapter.blocks
    .map((block, index) => (block.kind === 'h' ? { text: block.text, index } : null))
    .filter((item): item is { text: string; index: number } => item !== null);

  const scrollToSection = (index: number) => {
    document.getElementById(`section-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goToChapter = (id: string) => {
    setSidebarOpen(false);
    onNavigate(id);
  };

  return (
    <div className="reader">
      <div className="reader-grid">
        <Sidebar
          currentId={chapter.id}
          completed={completed}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onNavigate={goToChapter}
        />
        {sidebarOpen ? <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} /> : null}

        <main className="reader-main" id="main-content">
          <div className="reader-topline">
            <button type="button" className="mobile-contents" onClick={() => setSidebarOpen(true)}>
              <MenuIcon size={17} />
              Contents
            </button>
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <button type="button" onClick={onGoHome}>Cover</button>
              <ChevronRightIcon size={12} />
              <span>{part?.label}</span>
              <ChevronRightIcon size={12} />
              <span>{part?.title}</span>
            </nav>
            <span className="reader-position">
              {part?.title} · {partPosition} of {partChapters.length}
            </span>
          </div>

          <header className="chapter-head">
            <p className="chapter-kicker">
              <span>{chapter.number}</span>
              <span className="kicker-line" />
              {part?.label} · {part?.title}
            </p>
            <h1>{chapter.title}</h1>
            <p className="chapter-subtitle"><Inline text={chapter.subtitle} /></p>
            <p className="chapter-lead"><Inline text={chapter.lead} /></p>
            <div className="chapter-meta">
              <span><ClockIcon size={15} /> About {readMinutes} min read</span>
              {typeof chapter.minutes === 'number' ? (
                <span><BookIcon size={15} /> {chapter.minutes} min in the course</span>
              ) : null}
              {chapter.problems?.length ? (
                <span><ListIcon size={15} /> {chapter.problems.length} practice {chapter.problems.length === 1 ? 'problem' : 'problems'}</span>
              ) : null}
              {chapter.quiz?.length ? (
                <span><SparkIcon size={15} /> {chapter.quiz.length} quiz questions</span>
              ) : null}
            </div>
          </header>

          {chapter.objectives.length > 0 ? (
            <section className="objectives" aria-label="Learning objectives">
              <p className="objectives-title">By the end of this chapter, you can</p>
              <ul>
                {chapter.objectives.map((objective, index) => (
                  <li key={index}><span className="objective-mark" /><span className="objective-text"><Inline text={objective} /></span></li>
                ))}
              </ul>
            </section>
          ) : null}

          {chapter.topics?.length ? (
            <section className={`lesson-map${mapOpen ? ' is-open' : ''}`} aria-label="Lesson map from the course outline">
              <button
                type="button"
                className="lesson-map-toggle"
                onClick={() => setMapOpen((open) => !open)}
                aria-expanded={mapOpen}
              >
                <span className="lesson-map-icon"><ListIcon size={17} /></span>
                <span className="lesson-map-text">
                  <strong>Lesson map</strong>
                  <small>{chapter.topics.length} topics in the course outline{chapter.minutes ? ` · ${chapter.minutes} min` : ''}</small>
                </span>
                <span className="lesson-map-action">
                  {mapOpen ? 'Hide' : 'Show'}
                  <ChevronDownIcon size={16} className={mapOpen ? 'flip-up' : ''} />
                </span>
              </button>
              {mapOpen ? (
                <ol className="lesson-topics">
                  {chapter.topics.map((topic, index) => {
                    const kind = topic.kind ?? 'video';
                    return (
                      <li key={index} className={`topic-row topic-row-${kind}`}>
                        <span className="topic-index">{String(index + 1).padStart(2, '0')}</span>
                        <span className="topic-kind">{SECTION_LABEL[kind] ?? 'Video'}</span>
                        <span className="topic-title"><Inline text={topic.title} /></span>
                        <span className="topic-length">{topic.length ?? ''}</span>
                      </li>
                    );
                  })}
                </ol>
              ) : null}
            </section>
          ) : null}

          <Prose blocks={chapter.blocks} />

          {chapter.terms?.length ? (
            <section className="chapter-terms" aria-label="Key terms">
              <header className="chapter-aside-head">
                <p className="eyebrow">Vocabulary</p>
                <h2 className="major-heading">Key terms</h2>
              </header>
              <dl className="terms-grid">
                {chapter.terms.map((term) => (
                  <div key={term.term}>
                    <dt>{term.term}</dt>
                    <dd><Inline text={term.definition} /></dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : null}

          {chapter.takeaways?.length ? (
            <section className="takeaways" aria-label="Chapter checkpoints">
              <header className="chapter-aside-head">
                <p className="eyebrow">Revision</p>
                <h2 className="major-heading">Chapter checkpoints</h2>
              </header>
              <ul>
                {chapter.takeaways.map((takeaway, index) => (
                  <li key={index}>
                    <span><CheckIcon size={14} /></span>
                    <p><Inline text={takeaway} /></p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {chapter.problems?.length ? <Problems problems={chapter.problems} /> : null}

          {chapter.quiz?.length ? <Quiz items={chapter.quiz} /> : null}

          {!chapter.problems?.length && chapter.practiceNote ? (
            <aside className="practice-empty">
              <InfoIcon size={19} />
              <div>
                <strong>Practice note</strong>
                <p><Inline text={chapter.practiceNote} /></p>
              </div>
            </aside>
          ) : null}

          <section className="chapter-finish" aria-label="Chapter complete and navigation">
            <div className="finish-card">
              <div>
                <p className="eyebrow">End of chapter</p>
                <h2>{isComplete ? 'Chapter complete' : 'Finished this chapter?'}</h2>
                <p>
                  {isComplete
                    ? 'Your progress is saved in this browser. Move on when you are ready.'
                    : 'Mark it complete to save your place in the book.'}
                </p>
              </div>
              <button
                type="button"
                className={`button ${isComplete ? 'button-done' : 'button-primary'}`}
                onClick={() => onToggleComplete(chapter.id)}
              >
                <CheckIcon size={17} />
                {isComplete ? 'Completed' : 'Mark as complete'}
              </button>
            </div>

            <nav className="chapter-nav" aria-label="Previous and next chapter">
              {previous ? (
                <button type="button" className="chap-nav-card chap-nav-prev" onClick={() => onNavigate(previous.id)}>
                  <span className="chap-nav-label"><ArrowLeftIcon size={14} /> Previous</span>
                  <strong><i>{previous.number}</i> {previous.title}</strong>
                </button>
              ) : <span />}
              {next ? (
                <button type="button" className="chap-nav-card chap-nav-next" onClick={() => onNavigate(next.id)}>
                  <span className="chap-nav-label">Next <ArrowRightIcon size={14} /></span>
                  <strong><i>{next.number}</i> {next.title}</strong>
                </button>
              ) : (
                <button type="button" className="chap-nav-card chap-nav-next" onClick={onGoHome}>
                  <span className="chap-nav-label">You reached the end <ArrowRightIcon size={14} /></span>
                  <strong>Back to the cover</strong>
                </button>
              )}
            </nav>
          </section>
        </main>

        <aside className="rail" aria-label="Chapter navigation">
          {headings.length > 0 ? (
            <div className="rail-block">
              <p className="rail-title">On this page</p>
              <ul className="rail-headings">
                {headings.map((heading) => (
                  <li key={heading.index}>
                    <button type="button" onClick={() => scrollToSection(heading.index)}>
                      {heading.text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {chapter.problems?.length ? (
            <div className="rail-block rail-practice">
              <p className="rail-title">Practice set</p>
              <p className="rail-practice-count"><strong>{chapter.problems.length}</strong> problems</p>
              <button type="button" className="rail-link" onClick={() => document.getElementById('practice')?.scrollIntoView({ behavior: 'smooth' })}>
                Jump to practice <ArrowRightIcon size={13} />
              </button>
            </div>
          ) : null}
          {chapter.quiz?.length ? (
            <div className="rail-block rail-practice">
              <p className="rail-title">Quiz</p>
              <p className="rail-practice-count"><strong>{chapter.quiz.length}</strong> questions</p>
              <button type="button" className="rail-link" onClick={() => document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })}>
                Jump to quiz <ArrowRightIcon size={13} />
              </button>
            </div>
          ) : null}
          <div className="rail-note">
            <span>Reading rule</span>
            <p>Try the query by hand before you reveal the solution.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
