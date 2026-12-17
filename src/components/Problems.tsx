import { useState } from 'react';
import type { Level, Problem } from '../content/types';
import { CodeBlock } from './CodeBlock';
import { Inline } from './Inline';
import { ChevronDownIcon, EyeIcon, LightbulbIcon } from './Icons';

const LEVEL_LABEL: Record<Level, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  project: 'Project',
};

export function DifficultyBadge({ level }: { level: Level }) {
  return <span className={`difficulty difficulty-${level}`}>{LEVEL_LABEL[level]}</span>;
}

function ProblemCard({ problem, index }: { problem: Problem; index: number }) {
  const [hintOpen, setHintOpen] = useState(false);
  const [answerOpen, setAnswerOpen] = useState(false);

  return (
    <article className="problem-card" id={`problem-${problem.id}`}>
      <div className="problem-topline">
        <span className="problem-number">Problem {problem.id}</span>
        <DifficultyBadge level={problem.level} />
      </div>
      <h3 className="problem-title">
        <span className="problem-index">{String(index + 1).padStart(2, '0')}.</span> {problem.title}
      </h3>
      <p className="problem-prompt"><Inline text={problem.prompt} /></p>

      <div className="problem-actions">
        {problem.hint ? (
          <button
            type="button"
            className={`problem-button${hintOpen ? ' is-active' : ''}`}
            onClick={() => setHintOpen((open) => !open)}
            aria-expanded={hintOpen}
            aria-controls={`hint-${problem.id}`}
          >
            <LightbulbIcon size={16} />
            {hintOpen ? 'Hide hint' : 'Show hint'}
          </button>
        ) : null}
        <button
          type="button"
          className={`problem-button problem-button-primary${answerOpen ? ' is-active' : ''}`}
          onClick={() => setAnswerOpen((open) => !open)}
          aria-expanded={answerOpen}
          aria-controls={`answer-${problem.id}`}
        >
          <EyeIcon size={16} />
          {answerOpen ? 'Hide solution' : 'Show solution'}
          <ChevronDownIcon size={15} className={answerOpen ? 'flip-up' : ''} />
        </button>
      </div>

      {hintOpen && problem.hint ? (
        <div className="problem-hint" id={`hint-${problem.id}`}>
          <span className="problem-hint-label">Hint</span>
          <p><Inline text={problem.hint} /></p>
        </div>
      ) : null}

      {answerOpen ? (
        <div className="problem-solution" id={`answer-${problem.id}`}>
          <CodeBlock code={problem.answer} lang={problem.lang ?? 'sql'} label="Worked solution" />
          <div className="solution-explain">
            <span className="solution-explain-label">Why it works</span>
            <p><Inline text={problem.explain} /></p>
          </div>
        </div>
      ) : null}
    </article>
  );
}

export function Problems({ problems }: { problems: Problem[] }) {
  const counts = problems.reduce<Record<Level, number>>(
    (total, problem) => {
      total[problem.level] += 1;
      return total;
    },
    { easy: 0, medium: 0, hard: 0, project: 0 },
  );

  return (
    <section className="practice-section" id="practice">
      <header className="practice-head">
        <div>
          <p className="eyebrow">Practice set</p>
          <h2 className="major-heading">Put the chapter to work</h2>
        </div>
        <div className="practice-legend" aria-label="Problem difficulty counts">
          {(['easy', 'medium', 'hard', 'project'] as Level[])
            .filter((level) => counts[level] > 0)
            .map((level) => (
              <span key={level} className={`legend-item legend-${level}`}>
                <i /> {counts[level]} {LEVEL_LABEL[level].toLowerCase()}
              </span>
            ))}
        </div>
      </header>
      <p className="practice-intro">
        Try each problem before you open the solution. These practice sets are original companions to the
        course videos. The numbers match the lesson outline so you can pair each problem with the course.
      </p>
      <div className="problem-list">
        {problems.map((problem, index) => (
          <ProblemCard key={problem.id} problem={problem} index={index} />
        ))}
      </div>
    </section>
  );
}
