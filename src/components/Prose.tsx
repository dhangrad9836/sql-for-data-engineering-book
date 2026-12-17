import type { Block } from '../content/types';
import { CodeBlock } from './CodeBlock';
import { BookFigure } from './Figures';
import { Inline } from './Inline';
import { InfoIcon, LightbulbIcon, SparkIcon } from './Icons';

const NOTE_LABEL: Record<NonNullable<Extract<Block, { kind: 'note' }>['variant']>, string> = {
  key: 'Key idea',
  tip: 'Practice tip',
  warn: 'Watch out',
  note: 'Note',
  history: 'Background',
};

function NoteIcon({ variant }: { variant: NonNullable<Extract<Block, { kind: 'note' }>['variant']> }) {
  if (variant === 'tip') return <LightbulbIcon size={18} />;
  if (variant === 'key') return <SparkIcon size={18} />;
  return <InfoIcon size={18} />;
}

export function Prose({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose">
      {blocks.map((block, index) => {
        switch (block.kind) {
          case 'p':
            return (
              <p key={index}>
                <Inline text={block.text} />
              </p>
            );
          case 'h':
            return (
              <h2 key={index} id={`section-${index}`} className="section-heading">
                <Inline text={block.text} />
              </h2>
            );
          case 'code':
            return (
              <CodeBlock
                key={index}
                code={block.code}
                lang={block.lang}
                label={block.label}
                caption={block.caption}
              />
            );
          case 'list': {
            const List = block.ordered ? 'ol' : 'ul';
            return (
              <List key={index} className={block.ordered ? 'book-list book-list-ordered' : 'book-list'}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <Inline text={item} />
                  </li>
                ))}
              </List>
            );
          }
          case 'table':
            return (
              <figure key={index} className="table-figure">
                <div className="table-scroll">
                  <table className="book-table">
                    <thead>
                      <tr>
                        {block.headers.map((header, headerIndex) => (
                          <th key={headerIndex} scope="col">
                            <Inline text={header} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => (
                            <td key={cellIndex}>
                              <Inline text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption ? (
                  <figcaption className="table-caption">
                    <Inline text={block.caption} />
                  </figcaption>
                ) : null}
              </figure>
            );
          case 'note': {
            const variant = block.variant ?? 'note';
            return (
              <aside key={index} className={`callout callout-${variant}`}>
                <div className="callout-head">
                  <span className="callout-icon"><NoteIcon variant={variant} /></span>
                  <span className="callout-label">{block.title ?? NOTE_LABEL[variant]}</span>
                </div>
                <p><Inline text={block.text} /></p>
              </aside>
            );
          }
          case 'figure':
            return <BookFigure key={index} name={block.figure} caption={block.caption} />;
          case 'quote':
            return (
              <blockquote key={index} className="pull-quote">
                <p><Inline text={block.text} /></p>
                {block.source ? <footer><Inline text={block.source} /></footer> : null}
              </blockquote>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
