import { bookStats, chaptersByPart, parts } from '../content/book';
import { CheckIcon, CloseIcon } from './Icons';

interface SidebarProps {
  currentId: string | null;
  completed: Set<string>;
  open: boolean;
  onClose: () => void;
  onNavigate: (id: string) => void;
}

export function Sidebar({ currentId, completed, open, onClose, onNavigate }: SidebarProps) {
  const percent = Math.round((completed.size / bookStats.chapters) * 100);

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Book contents">
      <div className="sidebar-top">
        <div>
          <p className="sidebar-kicker">Contents</p>
          <p className="sidebar-progress-text">
            <strong>{completed.size}</strong> of {bookStats.chapters} chapters complete
          </p>
        </div>
        <button type="button" className="icon-button sidebar-close" onClick={onClose} aria-label="Close contents">
          <CloseIcon size={20} />
        </button>
      </div>
      <div className="sidebar-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Book completion">
        <span style={{ width: `${percent}%` }} />
      </div>

      <nav className="sidebar-nav">
        {parts.map((part) => {
          const list = chaptersByPart.get(part.id) ?? [];
          return (
            <section className="side-part" key={part.id}>
              <div className="side-part-head">
                <span>{part.label}</span>
                <h2>{part.title}</h2>
              </div>
              <ol>
                {list.map((chapter) => {
                  const isCurrent = chapter.id === currentId;
                  const isDone = completed.has(chapter.id);
                  return (
                    <li key={chapter.id}>
                      <button
                        type="button"
                        className={`side-chapter${isCurrent ? ' is-current' : ''}${isDone ? ' is-done' : ''}`}
                        onClick={() => onNavigate(chapter.id)}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        <span className="side-chapter-num">
                          {isDone ? <CheckIcon size={12} /> : chapter.number}
                        </span>
                        <span className="side-chapter-title">{chapter.title}</span>
                        {chapter.minutes ? <span className="side-chapter-min">{chapter.minutes}m</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </nav>
    </aside>
  );
}
