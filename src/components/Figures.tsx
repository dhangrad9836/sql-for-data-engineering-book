import type { FigureName } from '../content/types';
import { Inline } from './Inline';

interface FigureProps {
  name: FigureName;
  caption?: string;
}

function FigureFrame({
  children,
  caption,
  label,
}: {
  children: React.ReactNode;
  caption?: string;
  label: string;
}) {
  return (
    <figure className="book-figure" role="group" aria-label={label}>
      <div className="figure-canvas">{children}</div>
      {caption ? (
        <figcaption className="figure-caption">
          <Inline text={caption} />
        </figcaption>
      ) : null}
    </figure>
  );
}

function PipelineFigure({ caption }: { caption?: string }) {
  const nodes = [
    { step: '01', title: 'Sources', lines: ['Flat job CSVs', 'company details', 'skills lists'] },
    { step: '02', title: 'Ingest', lines: ['read_csv()', 'staging tables', 'type cleanup'] },
    { step: '03', title: 'Warehouse', lines: ['star schema', 'fact + dimensions', 'bridge table'] },
    { step: '04', title: 'Marts', lines: ['flat', 'skills', 'priority'] },
    { step: '05', title: 'Consumers', lines: ['dashboards', 'notebooks', 'reports'] },
  ];
  const tones = ['plain', 'plain', 'accent', 'warm', 'plain'];
  return (
    <FigureFrame caption={caption} label="Data pipeline diagram">
      <div className="pipeline-svg-wrap">
        <svg viewBox="0 0 960 232" className="pipeline-svg" role="img" aria-label="Five pipeline stages from sources to consumers">
          {nodes.map((node, index) => {
            const x = 8 + index * 194;
            return (
              <g key={node.title}>
                <text x={x + 4} y="27" className="fig-step">{node.step}</text>
                <rect x={x} y="42" width="164" height="138" rx="10" className={`fig-card fig-card-${tones[index]}`} />
                <text x={x + 18} y="75" className="fig-card-title">{node.title}</text>
                <line x1={x + 18} y1="88" x2={x + 58} y2="88" className="fig-rule" />
                {node.lines.map((line, lineIndex) => (
                  <text key={line} x={x + 18} y={114 + lineIndex * 22} className="fig-card-line">{line}</text>
                ))}
                {index < nodes.length - 1 ? (
                  <g>
                    <line x1={x + 169} y1="111" x2={x + 188} y2="111" className="fig-arrow" />
                    <path d={`M ${x + 181} 104 L ${x + 189} 111 L ${x + 181} 118`} className="fig-arrow" fill="none" />
                  </g>
                ) : null}
              </g>
            );
          })}
          <text x="480" y="214" textAnchor="middle" className="fig-foot">
            Each layer has one job. Later layers depend on trustworthy earlier ones.
          </text>
        </svg>
      </div>
    </FigureFrame>
  );
}

function QueryOrderFigure({ caption }: { caption?: string }) {
  const written = [
    ['SELECT', 'Choose the columns to return'],
    ['FROM', 'Name the table or join'],
    ['WHERE', 'Filter individual rows'],
    ['GROUP BY', 'Form groups for aggregates'],
    ['HAVING', 'Filter the groups'],
    ['ORDER BY', 'Sort the final rows'],
    ['LIMIT', 'Keep the first N rows'],
  ];
  const executed = [
    ['FROM / JOIN', 'Build and combine the working rows'],
    ['WHERE', 'Remove rows that fail the predicate'],
    ['GROUP BY', 'Collapse rows into groups'],
    ['HAVING', 'Keep groups that pass the filter'],
    ['SELECT', 'Evaluate expressions and window functions'],
    ['DISTINCT', 'Remove duplicate projected rows'],
    ['ORDER BY', 'Sort the result'],
    ['LIMIT', 'Return only the requested rows'],
  ];
  return (
    <FigureFrame caption={caption} label="Written query order compared with logical execution order">
      <div className="order-grid">
        <div className="order-panel">
          <p className="order-panel-title">How you write it</p>
          <ol className="order-list">
            {written.map(([clause, note], index) => (
              <li key={clause}>
                <span className="order-num">{index + 1}</span>
                <div><code>{clause}</code><span>{note}</span></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="order-bridge" aria-hidden="true">
          <span>is not</span>
          <svg viewBox="0 0 32 24" width="32" height="24"><path d="M2 12h26m-7-7l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span>the same as</span>
        </div>
        <div className="order-panel order-panel-exec">
          <p className="order-panel-title">How the engine thinks</p>
          <ol className="order-list">
            {executed.map(([clause, note], index) => (
              <li key={clause}>
                <span className="order-num">{index + 1}</span>
                <div><code>{clause}</code><span>{note}</span></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="figure-footnote">Logical order. The optimizer may reorder physical steps when the result stays the same.</p>
    </FigureFrame>
  );
}

function StarSchemaFigure({ caption }: { caption?: string }) {
  return (
    <FigureFrame caption={caption} label="Star schema with two dimensions and a bridge table">
      <svg viewBox="0 0 960 420" className="schema-svg" role="img" aria-label="Star schema diagram with job postings fact, company dimension, skills dimension, and skills job bridge">
        <rect x="20" y="34" width="252" height="116" rx="10" className="fig-table fig-dim" />
        <text x="38" y="62" className="fig-table-name">company_dim</text>
        <text x="38" y="85" className="fig-table-line">company_id  ·  PK</text>
        <text x="38" y="105" className="fig-table-line">name  ·  link</text>
        <text x="38" y="125" className="fig-table-line">link_google  ·  thumbnail</text>

        <rect x="674" y="34" width="252" height="104" rx="10" className="fig-table fig-bridge" />
        <text x="692" y="62" className="fig-table-name">skills_job_dim</text>
        <text x="692" y="85" className="fig-table-line">skill_id + job_id  ·  PK</text>
        <text x="692" y="105" className="fig-table-line">one row per job–skill pair</text>

        <rect x="674" y="266" width="252" height="106" rx="10" className="fig-table fig-dim" />
        <text x="692" y="294" className="fig-table-name">skills_dim</text>
        <text x="692" y="317" className="fig-table-line">skill_id  ·  PK</text>
        <text x="692" y="337" className="fig-table-line">skills  ·  type</text>

        <rect x="318" y="166" width="310" height="146" rx="12" className="fig-table fig-fact" />
        <text x="338" y="196" className="fig-table-name fig-table-name-light">job_postings_fact</text>
        <text x="338" y="221" className="fig-table-line fig-table-line-light">job_id  ·  PK</text>
        <text x="338" y="241" className="fig-table-line fig-table-line-light">company_id  ·  FK</text>
        <text x="338" y="261" className="fig-table-line fig-table-line-light">job_title_short  ·  job_location</text>
        <text x="338" y="281" className="fig-table-line fig-table-line-light">salary_year_avg  ·  job_posted_date</text>
        <text x="338" y="301" className="fig-table-line fig-table-line-light">one row per job posting</text>

        <path d="M272 105 C 300 105, 308 166, 356 166" className="fig-link" fill="none" />
        <text x="38" y="166" className="fig-link-label">many jobs → one company</text>

        <path d="M628 208 C 652 208, 650 96, 674 96" className="fig-link" fill="none" />
        <text x="616" y="142" className="fig-link-label" textAnchor="end">one job → many</text>
        <text x="616" y="157" className="fig-link-label" textAnchor="end">skill rows</text>

        <line x1="800" y1="138" x2="800" y2="266" className="fig-link" />
        <text x="812" y="205" className="fig-link-label">one skill → many rows</text>

        <text x="38" y="192" className="fig-ray-label">Dimension</text>
        <text x="38" y="208" className="fig-ray-sub">describes who or what</text>
        <text x="38" y="240" className="fig-ray-label">Fact</text>
        <text x="38" y="256" className="fig-ray-sub">records the event and measures</text>
        <text x="38" y="288" className="fig-ray-label">Bridge</text>
        <text x="38" y="304" className="fig-ray-sub">resolves many-to-many</text>
        <text x="38" y="352" className="fig-foot-left">Grain of the fact table: one row per job posting.</text>
      </svg>
    </FigureFrame>
  );
}

function ErdFigure({ caption }: { caption?: string }) {
  return (
    <FigureFrame caption={caption} label="Entity relationship diagram for the four course tables">
      <svg viewBox="0 0 960 486" className="schema-svg" role="img" aria-label="Entity relationship diagram of company_dim, skills_dim, job_postings_fact, and skills_job_dim">
        <rect x="22" y="22" width="264" height="162" rx="10" className="fig-table fig-dim" />
        <text x="40" y="50" className="fig-table-name">company_dim</text>
        <text x="40" y="76" className="fig-table-line">PK  company_id</text>
        <text x="40" y="96" className="fig-table-line">name</text>
        <text x="40" y="116" className="fig-table-line">link  ·  link_google</text>
        <text x="40" y="136" className="fig-table-line">thumbnail</text>
        <text x="40" y="162" className="fig-entity-note">One row per company</text>

        <rect x="674" y="22" width="264" height="120" rx="10" className="fig-table fig-dim" />
        <text x="692" y="50" className="fig-table-name">skills_dim</text>
        <text x="692" y="76" className="fig-table-line">PK  skill_id</text>
        <text x="692" y="96" className="fig-table-line">skills</text>
        <text x="692" y="116" className="fig-table-line">type</text>

        <rect x="300" y="166" width="360" height="286" rx="12" className="fig-table fig-fact" />
        <text x="322" y="196" className="fig-table-name fig-table-name-light">job_postings_fact</text>
        <text x="322" y="224" className="fig-table-line fig-table-line-light">PK  job_id</text>
        <text x="322" y="244" className="fig-table-line fig-table-line-light">FK  company_id</text>
        <text x="322" y="264" className="fig-table-line fig-table-line-light">job_title_short  ·  job_title</text>
        <text x="322" y="284" className="fig-table-line fig-table-line-light">job_location  ·  job_via</text>
        <text x="322" y="304" className="fig-table-line fig-table-line-light">job_schedule_type  ·  job_work_from_home</text>
        <text x="322" y="324" className="fig-table-line fig-table-line-light">search_location  ·  job_country</text>
        <text x="322" y="344" className="fig-table-line fig-table-line-light">job_posted_date  ·  job_no_degree_mention</text>
        <text x="322" y="364" className="fig-table-line fig-table-line-light">job_health_insurance  ·  salary_rate</text>
        <text x="322" y="384" className="fig-table-line fig-table-line-light">salary_year_avg  ·  salary_hour_avg</text>
        <text x="322" y="420" className="fig-table-line fig-table-line-muted">One row per job posting</text>

        <rect x="674" y="314" width="264" height="138" rx="10" className="fig-table fig-bridge" />
        <text x="692" y="342" className="fig-table-name">skills_job_dim</text>
        <text x="692" y="368" className="fig-table-line">PK, FK  skill_id</text>
        <text x="692" y="388" className="fig-table-line">PK, FK  job_id</text>
        <text x="692" y="408" className="fig-table-line">(skill_id, job_id) is unique</text>
        <text x="692" y="434" className="fig-entity-note">One row per job–skill pair</text>

        <path d="M286 112 C 322 112, 326 180, 360 180" className="fig-link" fill="none" />
        <text x="294" y="80" className="fig-link-label">1 company → many postings</text>

        <path d="M660 292 C 672 292, 664 336, 674 342" className="fig-link" fill="none" />
        <text x="680" y="282" className="fig-link-label">many jobs ↔ many skills</text>

        <line x1="806" y1="142" x2="806" y2="314" className="fig-link" />
        <text x="818" y="224" className="fig-link-label">one skill →</text>
        <text x="818" y="240" className="fig-link-label">many pairings</text>
      </svg>
    </FigureFrame>
  );
}

function RoadmapFigure({ caption }: { caption?: string }) {
  const steps = [
    { title: 'Define the question', text: 'Write the business question and the grain of the answer in one sentence.' },
    { title: 'Build the query', text: 'Join the fact and dimension tables. Filter, group, and order with purpose.' },
    { title: 'Check the evidence', text: 'Test row counts, NULL handling, duplicates, and whether the result makes sense.' },
    { title: 'Package the work', text: 'Save clean SQL files, write a README, and commit each logical step.' },
    { title: 'Publish and explain', text: 'Push to GitHub and tell the story in plain language with the result table.' },
  ];
  return (
    <FigureFrame caption={caption} label="Five-step project workflow">
      <ol className="roadmap-list">
        {steps.map((step, index) => (
          <li key={step.title}>
            <span className="roadmap-num">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>{step.title}</strong>
              <span>{step.text}</span>
            </div>
          </li>
        ))}
      </ol>
    </FigureFrame>
  );
}

export function BookFigure({ name, caption }: FigureProps) {
  switch (name) {
    case 'pipeline':
      return <PipelineFigure caption={caption} />;
    case 'query-order':
      return <QueryOrderFigure caption={caption} />;
    case 'star-schema':
      return <StarSchemaFigure caption={caption} />;
    case 'erd':
      return <ErdFigure caption={caption} />;
    case 'project-roadmap':
      return <RoadmapFigure caption={caption} />;
  }
}
