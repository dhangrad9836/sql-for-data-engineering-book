import { bookStats, chapters, chaptersByPart, partById, parts } from '../content/book';
import type { Chapter } from '../content/types';
import { COURSE_LINKS } from '../pages';
import { CodeBlock } from './CodeBlock';
import { Inline } from './Inline';
import {
  ArrowRightIcon,
  BookIcon,
  CheckIcon,
  CompassIcon,
  ExternalIcon,
  SparkIcon,
} from './Icons';

interface HomeProps {
  completed: Set<string>;
  onOpenChapter: (id: string) => void;
}

const ATTACH_SQL = `ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93';
USE data_jobs;

-- Check what is inside
SHOW TABLES;

-- Ask your first question
SELECT job_title_short, COUNT(*) AS postings
FROM job_postings_fact
GROUP BY job_title_short
ORDER BY postings DESC;`;

const TABLE_GUIDE = [
  ['job_postings_fact', 'One row per job posting: title, location, salary, dates, and flags.'],
  ['company_dim', 'The company behind each posting: name, links, and logo.'],
  ['skills_dim', 'The skill catalogue: skill name and type.'],
  ['skills_job_dim', 'Bridge table. One row for each job and skill pair.'],
];

function PartCard({
  partId,
  completed,
  onOpenChapter,
}: {
  partId: string;
  completed: Set<string>;
  onOpenChapter: (id: string) => void;
}) {
  const part = partById.get(partId as Chapter['part']);
  if (!part) return null;
  const list = chaptersByPart.get(part.id) ?? [];
  return (
    <section className={`part-card part-card-${part.id}`}>
      <header className="part-card-head">
        <div className="part-label-row">
          <span className="part-label">{part.label}</span>
          <span className="part-count">{list.length} chapters</span>
        </div>
        <h3>{part.title}</h3>
        <p>{part.description}</p>
      </header>
      <ol className="part-chapters">
        {list.map((chapter) => {
          const isDone = completed.has(chapter.id);
          const meta = chapter.problems?.length
            ? `${chapter.problems.length} practice`
            : chapter.minutes
              ? `${chapter.minutes} min`
              : '';
          return (
            <li key={chapter.id}>
              <button
                type="button"
                className={`part-chapter${isDone ? ' is-done' : ''}`}
                onClick={() => onOpenChapter(chapter.id)}
              >
                <span className="part-ch-num">{isDone ? <CheckIcon size={13} /> : chapter.number}</span>
                <span className="part-ch-body">
                  <strong>{chapter.title}</strong>
                  <small><Inline text={chapter.subtitle} /></small>
                </span>
                <span className="part-ch-meta">{meta}</span>
                <span className="part-ch-arrow"><ArrowRightIcon size={15} /></span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function Home({ completed, onOpenChapter }: HomeProps) {
  const firstUnfinished = chapters.find((chapter) => !completed.has(chapter.id)) ?? chapters[0];
  const percent = Math.round((completed.size / bookStats.chapters) * 100);
  const leftColumn = parts.filter((part) => ['orientation', 'foundations', 'eda'].includes(part.id));
  const rightColumn = parts.filter((part) => ['production', 'warehouse'].includes(part.id));

  const scrollToContents = () => {
    document.getElementById('contents')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="home" id="main-content">
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-eyebrow">
              <span className="eyebrow-rule" />
              A first course in analytical SQL
            </p>
            <h1>
              SQL for
              <br />
              <em>Data Engineering</em>
            </h1>
            <p className="hero-lede">
              From your first <code>SELECT</code> to a warehouse you can ship. A complete,
              example-driven textbook that follows Luke Barousse&rsquo;s <em>SQL for Data
              Engineering</em> course.
            </p>
            <div className="hero-actions">
              <button type="button" className="button button-primary" onClick={() => onOpenChapter(firstUnfinished.id)}>
                {completed.size === 0 ? 'Start reading' : 'Continue the book'}
                <ArrowRightIcon size={17} />
              </button>
              <button type="button" className="button button-ghost" onClick={scrollToContents}>
                Explore the contents
              </button>
            </div>
            <dl className="hero-stats">
              <div><dt>Chapters</dt><dd>{bookStats.chapters}</dd></div>
              <div><dt>Practice problems</dt><dd>{bookStats.problems}</dd></div>
              <div><dt>Portfolio projects</dt><dd>{bookStats.projects}</dd></div>
              <div><dt>Units</dt><dd>{bookStats.parts}</dd></div>
            </dl>
            {completed.size > 0 ? (
              <div className="hero-resume">
                <span className="hero-resume-bar"><span style={{ width: `${percent}%` }} /></span>
                <span>{completed.size} of {bookStats.chapters} chapters complete</span>
              </div>
            ) : null}
          </div>

          <div className="hero-art" aria-label="Book cover: SQL for Data Engineering">
            <div className="hero-orbit orbit-one" aria-hidden="true" />
            <div className="hero-orbit orbit-two" aria-hidden="true" />
            <div className="book-stage">
              <div className="book-pages" aria-hidden="true" />
              <div className="book-cover">
                <div className="cover-top">
                  <span>Companion edition</span>
                  <span>2026</span>
                </div>
                <div className="cover-rule" />
                <p className="cover-overline">A first course in analytical SQL</p>
                <p className="cover-title">
                  SQL <span>for</span>
                  <br />
                  Data
                  <br />
                  Engineering
                </p>
                <p className="cover-sub">From first query to production pipeline</p>
                <div className="cover-schema" aria-hidden="true">
                  <span className="cover-node cover-node-a">SELECT</span>
                  <span className="cover-link cover-link-a" />
                  <span className="cover-node cover-node-b">JOIN</span>
                  <span className="cover-link cover-link-b" />
                  <span className="cover-node cover-node-c">GROUP BY</span>
                </div>
                <div className="cover-bottom">
                  <span>DuckDB · MotherDuck</span>
                  <span>1st ed.</span>
                </div>
              </div>
            </div>
            <div className="hero-float float-one">
              <span className="float-number">{bookStats.problems}</span>
              <span>worked problems</span>
            </div>
            <div className="hero-float float-two">
              <span className="float-number">02</span>
              <span>projects, start to finish</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-features" aria-label="What is inside">
        <div className="section-wrap feature-grid">
          <article className="feature-card">
            <span className="feature-icon"><BookIcon size={21} /></span>
            <h2>Read it like a book</h2>
            <p>Forty-two short chapters follow the course outline, with worked SQL, tables, and diagrams that build one idea at a time.</p>
          </article>
          <article className="feature-card">
            <span className="feature-icon"><SparkIcon size={21} /></span>
            <h2>Practice with intent</h2>
            <p>Every numbered exercise has a hint, a complete worked answer, and an explanation of why the query works.</p>
          </article>
          <article className="feature-card">
            <span className="feature-icon"><CompassIcon size={21} /></span>
            <h2>Build two real projects</h2>
            <p>Run three exploratory analyses, then build and validate a star-schema warehouse with focused data marts.</p>
          </article>
        </div>
      </section>

      <section className="home-contents" id="contents">
        <div className="section-wrap">
          <header className="home-section-head">
            <div>
              <p className="eyebrow">The course, bound into one volume</p>
              <h2>Contents</h2>
            </div>
            <p>
              Read front to back, or follow the numbered lessons next to the course videos.
              Each chapter ends with key terms, revision points, and practice.
            </p>
          </header>
          <div className="part-columns">
            <div className="part-column">
              {leftColumn.map((part) => (
                <PartCard key={part.id} partId={part.id} completed={completed} onOpenChapter={onOpenChapter} />
              ))}
            </div>
            <div className="part-column">
              {rightColumn.map((part) => (
                <PartCard key={part.id} partId={part.id} completed={completed} onOpenChapter={onOpenChapter} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="home-dataset" id="dataset">
        <div className="section-wrap dataset-grid">
          <div className="dataset-copy">
            <p className="eyebrow eyebrow-light">The dataset behind every chapter</p>
            <h2>
              Real job postings.
              <br />
              <em>One shared warehouse.</em>
            </h2>
            <p className="dataset-lede">
              Every example and exercise runs against <code>data_jobs</code>, the course dataset.
              It holds real data and analytics job postings from 2023 to mid-2025, shaped as a
              small star schema. You do not need to download anything: the database lives in
              MotherDuck and opens from a SQL worksheet.
            </p>
            <ul className="dataset-tables">
              {TABLE_GUIDE.map(([name, description]) => (
                <li key={name}>
                  <code>{name}</code>
                  <span>{description}</span>
                </li>
              ))}
            </ul>
            <div className="dataset-links">
              <a href={COURSE_LINKS.motherDuck} target="_blank" rel="noreferrer">
                Create a free MotherDuck account <ExternalIcon size={14} />
              </a>
              <a href={COURSE_LINKS.repository} target="_blank" rel="noreferrer">
                Course project repository <ExternalIcon size={14} />
              </a>
            </div>
          </div>
          <div className="dataset-code">
            <CodeBlock
              lang="sql"
              label="Open the shared course database"
              code={ATTACH_SQL}
              caption="Paste this into a MotherDuck worksheet. If your DuckDB build already has MotherDuck support, the same commands work in a local DuckDB session."
            />
          </div>
        </div>
      </section>

      <section className="home-path">
        <div className="section-wrap">
          <header className="home-section-head home-section-head-center">
            <div>
              <p className="eyebrow">A simple way through</p>
              <h2>How to use this book</h2>
            </div>
          </header>
          <div className="path-grid">
            <article className="path-card">
              <span className="path-num">01</span>
              <h3>Read the chapter first</h3>
              <p>Start with the plain-language explanation and the small examples. Then watch the matching course video, if you want a second pass.</p>
            </article>
            <article className="path-card">
              <span className="path-num">02</span>
              <h3>Attempt before you reveal</h3>
              <p>Write your own query before you open a hint or solution. Compare the logic, not just the text. Run it and test the edge cases.</p>
            </article>
            <article className="path-card">
              <span className="path-num">03</span>
              <h3>Finish with the projects</h3>
              <p>Use Project I to learn analysis and presentation. Use Project II to learn pipeline design. Publish both on GitHub when they are done.</p>
            </article>
          </div>
          <div className="home-callout">
            <div>
              <p className="eyebrow">Companion, not replacement</p>
              <p>
                This is an independent textbook built on the public course outline. The videos,
                dataset, and project briefs belong to Luke Barousse and the course team. The
                explanations and practice sets here are original. Use the official course page
                for the full video course and its resources.
              </p>
            </div>
            <a className="button button-dark" href={COURSE_LINKS.coursePage} target="_blank" rel="noreferrer">
              Visit the official course <ExternalIcon size={15} />
            </a>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="section-wrap footer-inner">
          <div className="footer-brand">
            <span className="footer-mark">SQL</span>
            <div>
              <strong>SQL for Data Engineering</strong>
              <span>A first course in analytical SQL</span>
            </div>
          </div>
          <div className="footer-links">
            <a href={COURSE_LINKS.youtube} target="_blank" rel="noreferrer">Full course on YouTube</a>
            <a href={COURSE_LINKS.coursePage} target="_blank" rel="noreferrer">Official course page</a>
            <a href={COURSE_LINKS.repository} target="_blank" rel="noreferrer">Course repository</a>
          </div>
        </div>
        <div className="section-wrap footer-fine">
          <p>
            Independent companion textbook. Not an official product of Luke Barousse or the course team.
            Built as a static site for GitHub Pages.
          </p>
        </div>
      </footer>
    </main>
  );
}
