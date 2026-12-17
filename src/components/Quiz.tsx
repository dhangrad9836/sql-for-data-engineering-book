import { useState } from 'react';
import type { QuizItem } from '../content/types';
import { Inline } from './Inline';
import { CheckIcon, CloseIcon } from './Icons';

export function Quiz({ items }: { items: QuizItem[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const answered = items.filter((item) => answers[item.id] !== undefined);
  const correct = answered.filter((item) => answers[item.id] === item.correct);

  const choose = (id: string, optionIndex: number) => {
    setAnswers((current) => ({ ...current, [id]: optionIndex }));
  };

  return (
    <section className="quiz-section" id="quiz">
      <header className="quiz-head">
        <div>
          <p className="eyebrow">Check your understanding</p>
          <h2 className="major-heading">Lesson quiz</h2>
        </div>
        <div className="quiz-score" aria-live="polite">
          {answered.length === 0
            ? `${items.length} questions`
            : `${correct.length} of ${answered.length} correct`}
        </div>
      </header>

      <div className="quiz-list">
        {items.map((item, index) => {
          const chosen = answers[item.id];
          const isAnswered = chosen !== undefined;
          return (
            <article className="quiz-card" key={item.id}>
              <h3 className="quiz-question">
                <span className="quiz-question-num">{String(index + 1).padStart(2, '0')}</span>
                <span className="quiz-question-text"><Inline text={item.question} /></span>
              </h3>
              <div className="quiz-options" role="radiogroup" aria-label={`Question ${index + 1}`}>
                {item.options.map((option, optionIndex) => {
                  const isChosen = chosen === optionIndex;
                  const isCorrect = optionIndex === item.correct;
                  let className = 'quiz-option';
                  if (isAnswered && isChosen) className += isCorrect ? ' is-correct' : ' is-wrong';
                  if (isAnswered && isCorrect && chosen !== optionIndex) className += ' is-answer';
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      role="radio"
                      aria-checked={isChosen}
                      className={className}
                      onClick={() => choose(item.id, optionIndex)}
                    >
                      <span className="quiz-letter">{String.fromCharCode(65 + optionIndex)}</span>
                      <span className="quiz-option-text"><Inline text={option} /></span>
                      {isAnswered && isChosen ? (
                        <span className="quiz-mark">{isCorrect ? <CheckIcon size={16} /> : <CloseIcon size={16} />}</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {isAnswered ? (
                <div className={`quiz-feedback ${chosen === item.correct ? 'is-correct' : 'is-wrong'}`}>
                  <strong>{chosen === item.correct ? 'Correct.' : 'Not quite.'}</strong>{' '}
                  <Inline text={item.explain} />
                </div>
              ) : null}
            </article>
          );
        })}
      </div>

      {answered.length > 0 ? (
        <div className="quiz-footer">
          <button type="button" className="text-button" onClick={() => setAnswers({})}>
            Reset quiz
          </button>
        </div>
      ) : null}
    </section>
  );
}
