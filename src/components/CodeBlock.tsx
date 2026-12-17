import { useRef, useState } from 'react';
import { highlightCode } from '../lib/highlight';
import { Inline } from './Inline';

interface CodeBlockProps {
  code: string;
  lang?: 'sql' | 'bash' | 'text';
  label?: string;
  caption?: string;
}

const LANG_LABEL: Record<NonNullable<CodeBlockProps['lang']>, string> = {
  sql: 'SQL',
  bash: 'Terminal',
  text: 'Text',
};

export function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
        <path
          d="M4.5 10.5l3.4 3.4L15.5 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <rect x="7" y="7" width="8.5" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12.5 5V4.5A1.5 1.5 0 0011 3H5.5A1.5 1.5 0 004 4.5V12a1.5 1.5 0 001.5 1.5H6" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function CodeBlock({ code, lang = 'text', label, caption }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const html = highlightCode(code, lang);

  return (
    <figure className="code-figure">
      <div className="code-frame">
        <div className="code-bar">
          <div className="code-bar-label">
            <span className="code-lang">{LANG_LABEL[lang]}</span>
            {label ? <span className="code-label">{label}</span> : null}
          </div>
          <button
            className={`copy-button${copied ? ' is-copied' : ''}`}
            type="button"
            onClick={copy}
            aria-label={copied ? 'Code copied' : 'Copy code'}
          >
            <CopyIcon copied={copied} />
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className={`code-pre language-${lang}`} tabIndex={0}>
          <code dangerouslySetInnerHTML={{ __html: html }} />
        </pre>
      </div>
      {caption ? (
        <figcaption className="code-caption">
          <Inline text={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}
