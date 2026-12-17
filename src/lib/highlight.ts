const SQL_KEYWORDS = new Set(
  `SELECT FROM WHERE AND OR NOT IN IS NULL AS DISTINCT ORDER BY GROUP HAVING LIMIT OFFSET
  JOIN INNER LEFT RIGHT FULL OUTER CROSS ON USING UNION ALL INTERSECT EXCEPT WITH RECURSIVE
  INSERT INTO VALUES UPDATE SET DELETE MERGE MATCHED TARGET SOURCE WHEN THEN ELSE END CASE
  CREATE DROP ALTER TABLE VIEW TEMP TEMPORARY DATABASE SCHEMA INDEX IF EXISTS REPLACE RENAME
  ADD COLUMN CONSTRAINT PRIMARY KEY FOREIGN REFERENCES UNIQUE DEFAULT CASCADE TRUNCATE
  ATTACH DETACH USE SHOW DESCRIBE EXPLAIN PRAGMA COPY TO FROM READ_CSV READ_CSV_AUTO
  OVER PARTITION ROWS RANGE BETWEEN UNBOUNDED PRECEDING FOLLOWING CURRENT ROW
  ASC DESC TRUE FALSE NULLS FIRST LAST QUALIFY PIVOT UNPIVOT INSTALL LOAD EXTENSION
  GRANT REVOKE COMMIT ROLLBACK BEGIN TRANSACTION CHECK CAST TRY_CAST`
    .split(/\s+/)
    .filter(Boolean),
);

const SQL_TYPES = new Set(
  `INTEGER INT BIGINT SMALLINT VARCHAR TEXT CHAR BOOLEAN BOOL DOUBLE FLOAT DECIMAL NUMERIC DATE
  TIMESTAMP TIMESTAMPTZ INTERVAL STRUCT MAP JSON BLOB LIST ARRAY UUID`
    .split(/\s+/)
    .filter(Boolean),
);

const SQL_FUNCTIONS = new Set(
  `COUNT SUM AVG MIN MAX MEDIAN ROUND ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD FIRST_VALUE
  LAST_VALUE NTH_VALUE COALESCE NULLIF CONCAT CONCAT_WS REPLACE LENGTH LOWER UPPER TRIM LTRIM RTRIM
  SUBSTRING LEFT RIGHT SPLIT_PART STRING_SPLIT STRPTIME STRFTIME DATE_TRUNC EXTRACT DATE_DIFF
  DATE_ADD CURRENT_DATE CURRENT_TIMESTAMP NOW LN LOG ARRAY_AGG LIST_TRANSFORM LIST_FILTER
  LIST_CONTAINS LIST_AGGREGATE LIST_SORT LIST_DISTINCT UNNEST GENERATE_SERIES STRUCT_PACK
  JSON_EXTRACT JSON_VALUE JSON_VALID JSON_ARRAY_LENGTH MAP MAP_KEYS MAP_VALUES LIST_VALUE
  GREATEST LEAST ABS CEIL FLOOR POWER SQRT ANY_VALUE ARG_MAX ARG_MIN QUANTILE_CONT
  PERCENTILE_CONT STDDEV VARIANCE BOOL_AND BOOL_OR REGEXP_MATCHES ILIKE LIKE`
    .split(/\s+/)
    .filter(Boolean),
);

const SHELL_COMMANDS = new Set(
  `git cd pwd ls mkdir touch cp mv rm echo printf cat less more duckdb brew code curl chmod export
  source which man grep find head tail wc sort uniq cut sed awk gh sudo uname xargs tee clear
  open start python python3 node npm npx sh bash zsh tree diff history alias install uninstall
  ATTACH USE SHOW CREATE SELECT FROM WHERE ORDER BY LIMIT DROP TABLE`
    .split(/\s+/)
    .filter(Boolean),
);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function span(className: string, value: string): string {
  return `<span class="tok-${className}">${escapeHtml(value)}</span>`;
}

function highlightSql(code: string): string {
  const pattern =
    /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|"(?:[^"]|"")*"|\b\d[\d_]*(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  let html = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    html += escapeHtml(code.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('--') || token.startsWith('/*')) {
      html += span('comment', token);
    } else if (token.startsWith("'") || token.startsWith('"')) {
      html += span('string', token);
    } else if (/^\d/.test(token)) {
      html += span('number', token);
    } else {
      const upper = token.toUpperCase();
      if (SQL_KEYWORDS.has(upper)) html += span('keyword', token);
      else if (SQL_TYPES.has(upper)) html += span('type', token);
      else if (SQL_FUNCTIONS.has(upper)) html += span('function', token);
      else html += escapeHtml(token);
    }
    lastIndex = pattern.lastIndex;
  }

  html += escapeHtml(code.slice(lastIndex));
  return html;
}

function highlightBash(code: string): string {
  const pattern =
    /(#[^\n]*|'(?:[^']*)'|"(?:[^"\\]|\\.)*"|\b[A-Za-z_][A-Za-z0-9_-]*\b)/g;
  let html = '';
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(code)) !== null) {
    html += escapeHtml(code.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith('#')) {
      html += span('comment', token);
    } else if (token.startsWith("'") || token.startsWith('"')) {
      html += span('string', token);
    } else if (SHELL_COMMANDS.has(token) || SQL_KEYWORDS.has(token.toUpperCase())) {
      html += span('keyword', token);
    } else {
      html += escapeHtml(token);
    }
    lastIndex = pattern.lastIndex;
  }

  html += escapeHtml(code.slice(lastIndex));
  return html;
}

export function highlightCode(code: string, lang: 'sql' | 'bash' | 'text' = 'text'): string {
  if (lang === 'sql') return highlightSql(code);
  if (lang === 'bash') return highlightBash(code);
  return escapeHtml(code);
}
