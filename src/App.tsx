import { useCallback, useEffect, useState } from 'react';
import { chapterById, chapters } from './content/book';
import { Home } from './components/Home';
import { Reader } from './components/Reader';
import { SearchDialog } from './components/SearchDialog';
import { SearchIcon } from './components/Icons';

const STORAGE_KEY = 'sql-de-book:completed:v1';

type Route = { page: 'home' } | { page: 'chapter'; id: string };

function parseRoute(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [page, rawId] = raw.split('/');
  if (page === 'chapter' && rawId) {
    let id = rawId;
    try {
      id = decodeURIComponent(rawId);
    } catch {
      return { page: 'home' };
    }
    if (chapterById.has(id)) return { page: 'chapter', id };
  }
  return { page: 'home' };
}

function loadCompleted(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string' && chapterById.has(id)));
  } catch {
    return new Set();
  }
}

export default function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute());
  const [completed, setCompleted] = useState<Set<string>>(() => loadCompleted());
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrollPercent, setScrollPercent] = useState(0);
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);

  const routeKey = route.page === 'chapter' ? `chapter:${route.id}` : 'home';

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setScrollPercent(0);
    setSearchOpen(false);
  }, [routeKey]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const root = document.documentElement;
      const max = root.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      setScrollPercent(value);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [routeKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    } catch {
      // The book still works when storage is blocked; progress just will not persist.
    }
  }, [completed]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateToChapter = useCallback((id: string) => {
    if (!chapterById.has(id)) return;
    const target = `#/chapter/${id}`;
    if (window.location.hash === target) {
      setRoute({ page: 'chapter', id });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = target;
    }
  }, []);

  const goHome = useCallback(() => {
    const target = '#/';
    if (window.location.hash === target || window.location.hash === '') {
      setRoute({ page: 'home' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = target;
    }
  }, []);

  const toggleComplete = useCallback((id: string) => {
    setCompleted((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const chapter = route.page === 'chapter' ? chapterById.get(route.id) : undefined;

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className={`topbar${route.page === 'home' ? ' topbar-home' : ''}`}>
        <div className="topbar-inner">
          <button type="button" className="brand" onClick={goHome} aria-label="SQL for Data Engineering, back to cover">
            <span className="brand-mark">SQL</span>
            <span className="brand-text">
              <strong>SQL for Data Engineering</strong>
              <small>A first course</small>
            </span>
          </button>
          <div className="topbar-right">
            {route.page === 'chapter' ? (
              <span className="topbar-progress" aria-label={`${completed.size} of ${chapters.length} chapters complete`}>
                <span className="topbar-progress-dot" />
                {completed.size}/{chapters.length} complete
              </span>
            ) : null}
            <button
              type="button"
              className="search-open"
              onClick={() => setSearchOpen(true)}
              aria-label="Search the book"
            >
              <SearchIcon size={17} />
              <span className="search-open-text">Search the book</span>
              <kbd>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
            </button>
          </div>
        </div>
        <div className="scroll-progress" aria-hidden="true">
          <span style={{ width: `${scrollPercent}%` }} />
        </div>
      </header>

      {route.page === 'chapter' && chapter ? (
        <Reader
          key={chapter.id}
          chapter={chapter}
          completed={completed}
          onToggleComplete={toggleComplete}
          onNavigate={navigateToChapter}
          onGoHome={goHome}
        />
      ) : (
        <Home completed={completed} onOpenChapter={navigateToChapter} />
      )}

      <SearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigateToChapter}
      />
    </div>
  );
}
