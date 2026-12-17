import type { Chapter } from './types';

export const productionBChapters: Chapter[] = [
  {
    id: '1.25',
    part: 'production',
    number: '1.25',
    title: 'Data Modeling, Part 2',
    subtitle: 'From source systems to analytical design',
    minutes: 23,
    lead: 'A table can hold data and still be a poor model. This chapter moves from naming tables to designing them: why models matter, how transactional and analytical systems differ, which patterns fit analytical work, and how to keep history when a dimension changes.',
    objectives: [
      'Explain why a data model is a contract between producers and consumers of data.',
      'Contrast OLTP and OLAP workloads and choose the right design for each.',
      'Describe star, snowflake, and normalized schemas and state the grain of a fact table.',
      'Design a slowly changing dimension that preserves history.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Data Modeling - Refresher', length: '1 min' },
      { title: 'Why Data Modeling Matters?', length: '3 mins' },
      { title: 'Source Systems to Analytical Systems', length: '3 mins' },
      { title: 'Choosing a Database: OLTP vs OLAP', length: '3 mins' },
      { title: 'Core Design Patterns', length: '8 mins' },
      { title: 'SCDs - Slowly Changing Dimensions', length: '4 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'In Part 1 you learned the vocabulary: databases contain schemas, schemas contain tables, keys connect rows, and an entity relationship diagram shows those connections. A **data model** goes further. It is a deliberate design for how facts, entities, and relationships are stored so that a class of questions can be answered correctly and quickly.'
      },
      {
        kind: 'h',
        text: 'A model is a contract'
      },
      {
        kind: 'p',
        text: 'A data model tells every consumer what one row means. In the course warehouse, `job_postings_fact` has a clear grain: **one row per job posting**. `company_dim` has one row per company, and `skills_job_dim` has one row per job-skill pair. When those statements are true, joins behave predictably. When they are vague, totals multiply and nobody trusts the dashboard.'
      },
      {
        kind: 'figure',
        figure: 'star-schema',
        caption: 'The course warehouse is a star schema. The fact table holds job postings; dimensions describe companies and skills; the bridge table resolves the many-to-many relationship between jobs and skills.'
      },
      {
        kind: 'h',
        text: 'Why data modeling matters'
      },
      {
        kind: 'p',
        text: 'Good modeling pays for itself in four places. It gives analysts a stable vocabulary, makes joins less error-prone, keeps storage and scan cost under control, and gives engineers a place to enforce rules. A model also makes change safer: adding a new attribute to a dimension is easier than rebuilding every downstream query.'
      },
      {
        kind: 'list',
        items: [
          '**Correctness:** the grain and keys stop one-to-many joins from duplicating measures.',
          '**Reuse:** consistent dimensions let many queries share the same definition of company, skill, or date.',
          '**Performance:** facts can be filtered and aggregated before wide descriptive columns are joined.',
          '**Governance:** owners know which table is the source of truth for each subject.'
        ]
      },
      {
        kind: 'h',
        text: 'From source systems to analytical systems'
      },
      {
        kind: 'p',
        text: 'An application database is built around one workflow at a time: create an application, update a candidate, submit a timesheet. It stores only the current state and protects that state with constraints. An analytical system receives copies and streams from many source systems, aligns business definitions, and stores data in a shape that supports scanning, grouping, and comparing history.'
      },
      {
        kind: 'table',
        headers: ['Concern', 'Source (OLTP) system', 'Analytical (OLAP) system'],
        rows: [
          ['Main job', 'Run daily operations', 'Answer questions across many rows'],
          ['Typical query', 'Fetch or change one record', 'Scan, join, group, and aggregate'],
          ['Data kept', 'Current state, plus audit logs', 'History and derived measures'],
          ['Design bias', 'Normalized tables, many small transactions', 'Star schemas, denormalized marts, columnar storage'],
          ['Example here', 'A recruiting application tracking candidates', 'The `data_jobs` warehouse and its marts']
        ],
        caption: 'OLTP means online transaction processing; OLAP means online analytical processing.'
      },
      {
        kind: 'h',
        text: 'Choosing a database: OLTP vs. OLAP'
      },
      {
        kind: 'p',
        text: 'DuckDB is an OLAP engine. It stores data in columns and executes large scans and aggregations efficiently on one machine. PostgreSQL, MySQL, and SQL Server are more often used for OLTP workloads. The distinction is about the workload, not a rule about vendors: an analytical query on a small OLTP database is still possible, just not the design target.'
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Model for the question, not for the source',
        text: 'Do not copy source tables into analytics unchanged and call that a warehouse. Separate what happened (facts) from who or what it happened to (dimensions), and record the grain of each table in writing.'
      },
      {
        kind: 'h',
        text: 'Core design patterns'
      },
      {
        kind: 'table',
        headers: ['Pattern', 'Shape', 'When it helps'],
        rows: [
          ['Normalized (3NF)', 'Entities split into many related tables; each fact stored once.', 'Operational systems where updates must stay consistent.'],
          ['Star schema', 'A central fact table surrounded by dimension tables.', 'Analytical queries that filter, group, and aggregate measures.'],
          ['Snowflake schema', 'A star whose dimensions are normalized into sub-dimensions.', 'Large, shared dimensions where reducing repetition matters more than join simplicity.'],
          ['Data mart', 'A subject-specific, often pre-aggregated or denormalized table or schema.', 'Serving one team or one recurring question with simpler, faster queries.']
        ]
      },
      {
        kind: 'p',
        text: 'A **fact table** stores business events or measurements at a declared grain, such as one row per job posting or one row per skill-month. A **dimension table** stores the descriptive context: company, skill, location, date. A **bridge table** resolves many-to-many relationships, which is why `skills_job_dim` sits between jobs and skills. A **surrogate key** is a system-generated identifier, such as `company_id` in `company_dim`, that is separate from any identifier used by the source system.'
      },
      {
        kind: 'h',
        text: 'Slowly changing dimensions'
      },
      {
        kind: 'p',
        text: 'Dimension values change. A company renames itself, a skill changes category, or an employee moves to a new department. A **slowly changing dimension (SCD)** is a strategy for handling those changes. The choice is a trade-off between simplicity and history.'
      },
      {
        kind: 'table',
        headers: ['Type', 'What happens on a change', 'History kept?'],
        rows: [
          ['Type 1', 'Overwrite the old value.', 'No. Past reports now show the new value.'],
          ['Type 2', 'Add a new row with new validity dates and mark the old row expired.', 'Yes. Each version can be joined for its active period.'],
          ['Type 3', 'Add a column for the previous value.', 'Partly, and only for one prior version.']
        ]
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'SCD Type 2: one current row per company, plus history',
        code: `CREATE TABLE dim_company_scd2 (
    company_sk   INTEGER PRIMARY KEY,  -- surrogate key for this version
    company_id   INTEGER NOT NULL,    -- natural key from the source
    name         VARCHAR NOT NULL,
    valid_from   DATE NOT NULL,
    valid_to     DATE,                -- NULL while this version is current
    is_current   BOOLEAN NOT NULL
);

INSERT INTO dim_company_scd2 VALUES
    (1, 42, 'Acme Data',      DATE '2024-01-01', DATE '2025-03-31', FALSE),
    (2, 42, 'Acme Analytics', DATE '2025-04-01', NULL,              TRUE);

-- A point-in-time join puts each posting on the version valid when it was posted.
SELECT
    jpf.job_id,
    jpf.job_posted_date::DATE AS posted_on,
    c.name AS company_name_at_posting
FROM job_postings_fact AS jpf
JOIN dim_company_scd2 AS c
  ON c.company_id = jpf.company_id
 AND jpf.job_posted_date::DATE >= c.valid_from
 AND jpf.job_posted_date::DATE <  COALESCE(c.valid_to + INTERVAL 1 DAY, DATE '9999-12-31');`,
        caption: 'A Type 2 join uses a range condition, not only the natural key. The half-open date range avoids gaps between versions.'
      },
      {
        kind: 'quote',
        text: 'If you cannot state what one row represents, you are not ready to write the query.'
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Write the grain first',
        text: 'Before creating a table, finish this sentence: "One row represents one ___, identified by ___." If two different events would produce the same key, the grain or the key is wrong.'
      }
    ],
    terms: [
      { term: 'Grain', definition: 'The real-world event or object that one row of a fact table represents.' },
      { term: 'OLTP', definition: 'A workload of many small read and write transactions, typical of application databases.' },
      { term: 'OLAP', definition: 'A workload of large scans, joins, and aggregations used for analysis and reporting.' },
      { term: 'Star schema', definition: 'A fact table surrounded by dimension tables, with few joins needed for analysis.' },
      { term: 'Surrogate key', definition: 'A system-generated identifier for a dimension row, separate from the natural key in the source.' },
      { term: 'Slowly changing dimension', definition: 'A technique for tracking changes to dimension attributes over time.' }
    ],
    takeaways: [
      'A model is a contract: state the grain, keys, and relationships before writing queries.',
      'OLTP systems protect current-state transactions; OLAP systems make large analytical scans efficient.',
      'Fact tables hold measures at a declared grain; dimensions and bridges supply context and relationships.',
      'SCD Type 2 keeps history by adding versions with validity dates; Type 1 overwrites and loses history.'
    ],
    problems: [
      {
        id: '1.25.1',
        title: 'Classifying OLTP vs. OLAP Workloads',
        level: 'easy',
        prompt: 'Classify each workload as OLTP or OLAP and give a one-sentence reason: (a) a payroll application inserts one payment row when an employee submits a timesheet; (b) a nightly query scans all job postings to count postings per skill; (c) a fraud check reads one account and writes one alert; (d) a dashboard compares median salaries by quarter for three years.',
        hint: 'Ask how many rows one operation touches and whether the job is to change one record or summarize many.',
        answer: `(a) OLTP - a single-record write in an application workflow.
(b) OLAP - a large scan and aggregation over historical data.
(c) OLTP - a point lookup plus a small write.
(d) OLAP - multi-year grouped analysis across many rows.

Summary:
OLTP = many small transactions that read or change current state.
OLAP = fewer, larger queries that scan and summarize history.`,
        lang: 'text',
        explain: 'The workload, not the product name, decides the category. Point lookups and single-row writes protect current state, so they are OLTP. Scans, joins, and grouped summaries across history are OLAP.'
      },
      {
        id: '1.25.2',
        title: 'Declaring the Grain of a Fact Table',
        level: 'medium',
        prompt: 'State the grain of `job_postings_fact` in one sentence. Then write a query that checks whether `job_id` is unique, and explain which measure would be multiplied if a query joined the table to `skills_job_dim` without first aggregating.',
        hint: 'The primary key is `job_id`. If one job has five skills, a direct join to the bridge table returns five rows for that job.',
        answer: `-- Grain: one row represents one job posting, identified by job_id.
SELECT
    job_id,
    COUNT(*) AS row_count
FROM job_postings_fact
GROUP BY job_id
HAVING COUNT(*) > 1;

-- If a job has 5 skills, joining job_postings_fact to skills_job_dim
-- returns 5 rows for that job. SUM(salary_year_avg) and COUNT(*)
-- over those rows would count the salary and posting multiple times.`,
        explain: 'The uniqueness check finds any `job_id` that appears more than once; for a correct fact table it returns no rows. A direct join to the bridge repeats the fact row once per skill, so measures such as salary or posting count must be aggregated at the fact grain first or computed with `COUNT(DISTINCT job_id)`.'
      },
      {
        id: '1.25.3',
        title: 'Choosing Keys for a Star Schema',
        level: 'medium',
        prompt: 'The warehouse needs `company_dim`, `skills_dim`, `job_postings_fact`, and a bridge table `skills_job_dim`. Write the DDL for `skills_job_dim` that prevents the same skill from being attached to the same job twice, and explain why the bridge uses a composite primary key while `job_postings_fact` uses a single-column primary key.',
        hint: 'A bridge table represents a pair: one job and one skill. Both foreign keys together identify that pair.',
        answer: `CREATE TABLE skills_job_dim (
    skill_id INTEGER,
    job_id   INTEGER,
    PRIMARY KEY (skill_id, job_id),
    FOREIGN KEY (skill_id) REFERENCES skills_dim(skill_id),
    FOREIGN KEY (job_id)   REFERENCES job_postings_fact(job_id)
);`,
        explain: 'The pair `(skill_id, job_id)` is the natural identity of a bridge row, so the composite primary key makes duplicate pairs impossible and both foreign keys protect referential integrity. `job_postings_fact` represents one posting, so its single `job_id` is enough to identify each row; its `company_id` is a foreign key to the company dimension.'
      },
      {
        id: '1.25.4',
        title: 'Designing an SCD Type 2 Table',
        level: 'hard',
        prompt: 'Design a Type 2 slowly changing dimension for companies. It must keep the source `company_id`, give each version a surrogate key, store `name`, validity dates, and a current-row flag. Insert a history for company 42, which was called "Acme Data" through 2025-03-31 and became "Acme Analytics" on 2025-04-01. Then show the join condition that finds the company name valid on the posting date.',
        hint: 'Keep `valid_to` NULL on the current row. Use a half-open range: the posting date must be on or after `valid_from` and before the day after `valid_to`.',
        answer: `CREATE TABLE dim_company_scd2 (
    company_sk INTEGER PRIMARY KEY,
    company_id INTEGER NOT NULL,
    name       VARCHAR NOT NULL,
    valid_from DATE NOT NULL,
    valid_to   DATE,
    is_current BOOLEAN NOT NULL
);

INSERT INTO dim_company_scd2 VALUES
    (1, 42, 'Acme Data',      DATE '2024-01-01', DATE '2025-03-31', FALSE),
    (2, 42, 'Acme Analytics', DATE '2025-04-01', NULL,              TRUE);

SELECT
    jpf.job_id,
    jpf.job_posted_date::DATE AS posted_on,
    c.name AS company_name_at_posting
FROM job_postings_fact AS jpf
JOIN dim_company_scd2 AS c
  ON c.company_id = jpf.company_id
 AND jpf.job_posted_date::DATE >= c.valid_from
 AND jpf.job_posted_date::DATE <  COALESCE(c.valid_to + INTERVAL 1 DAY, DATE '9999-12-31')
WHERE jpf.company_id = 42
ORDER BY jpf.job_posted_date;`,
        explain: 'The surrogate key identifies each version, while `company_id` is the natural key that can appear on several rows. Closing a version with `valid_to = 2025-03-31` lets the next version start on 2025-04-01, so the half-open range contains no gap and no overlap. `COALESCE` extends the current row to a far-future date. Assumption: source history begins on 2024-01-01; in a real load you would derive that date from the first observed record.'
      }
    ]
  },
  {
    id: '1.26',
    part: 'production',
    number: '1.26',
    title: 'CASE Expressions',
    subtitle: 'Turning conditions into labels, flags, and measures',
    minutes: 21,
    lead: 'Real questions rarely arrive as raw values. A report needs salary bands, a pipeline needs priority flags, and a dashboard needs separate counts for remote and on-site roles. `CASE` turns rules into values inside a query, without changing the stored data.',
    objectives: [
      'Write simple and searched CASE expressions with correct type and ELSE behavior.',
      'Apply CASE to labels, flags, and ordered categories in SELECT and ORDER BY.',
      'Use CASE inside aggregate functions for conditional counts and sums.',
      'Recognize when repeated CASE logic should become a lookup table or a CTE.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'CASE Expressions', length: '2 mins' },
      { title: 'CASE: Engineering Use Cases', length: '12 mins' },
      { title: 'Final Example', length: '6 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: '`CASE` is SQL\'s conditional expression. It evaluates conditions from top to bottom and returns the value from the first branch that matches. Use it whenever one column should mean different things under different rules: a label, a numeric flag, a band, or a fallback value.'
      },
      {
        kind: 'h',
        text: 'Two forms, one evaluation rule'
      },
      {
        kind: 'p',
        text: 'A **simple CASE** compares one expression with a list of values. A **searched CASE** evaluates an independent Boolean condition in each `WHEN` clause. Searched CASE is more flexible because each branch can test several columns or ranges.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Simple vs. searched CASE',
        code: `-- Simple CASE: compare one expression to exact values
SELECT
    job_title_short,
    CASE job_title_short
        WHEN 'Data Engineer'  THEN 'Engineering'
        WHEN 'Data Scientist' THEN 'Science'
        WHEN 'Data Analyst'   THEN 'Analytics'
        ELSE 'Other'
    END AS job_family
FROM job_postings_fact
LIMIT 5;

-- Searched CASE: each branch can be any Boolean condition
SELECT
    job_id,
    salary_year_avg,
    CASE
        WHEN salary_year_avg IS NULL  THEN 'Not disclosed'
        WHEN salary_year_avg < 100000 THEN 'Under 100K'
        WHEN salary_year_avg < 150000 THEN '100K to under 150K'
        ELSE '150K or more'
    END AS salary_band
FROM job_postings_fact
LIMIT 10;`,
        caption: 'The first matching WHEN wins. Put the most specific or most important condition first.'
      },
      {
        kind: 'h',
        text: 'NULLs, ELSE, and return types'
      },
      {
        kind: 'p',
        text: 'If no branch matches and there is no `ELSE`, the result is `NULL`. That is useful for creating sparse flags, but it surprises people who expect zero. When a missing salary should be visible as its own category, test `salary_year_avg IS NULL` before the numeric comparisons; otherwise a NULL salary quietly falls through to the final `ELSE`.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'All branches must agree on type',
        text: 'Every result branch of a CASE must resolve to a compatible type. Mixing text and numbers forces a cast or causes an error. If one branch is a number, make every branch a number; if you need words such as "Unknown", return text and format numbers separately.'
      },
      {
        kind: 'h',
        text: 'CASE inside aggregates'
      },
      {
        kind: 'p',
        text: 'A CASE expression can sit inside `SUM()`, `COUNT()`, or `AVG()`. This is called **conditional aggregation**: instead of filtering rows away, you turn each row into a 1 or 0 and add the flags. It lets one query produce several measures at once.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Conditional aggregation: remote share by role',
        code: `SELECT
    job_title_short,
    COUNT(*) AS postings,
    SUM(CASE WHEN job_work_from_home THEN 1 ELSE 0 END) AS remote_postings,
    ROUND(
        100.0 * SUM(CASE WHEN job_work_from_home THEN 1 ELSE 0 END) / COUNT(*),
        1
    ) AS remote_share_pct
FROM job_postings_fact
GROUP BY job_title_short
ORDER BY postings DESC
LIMIT 10;`,
        caption: 'DuckDB also supports the shorter FILTER clause, for example COUNT(*) FILTER (WHERE job_work_from_home). CASE is more portable across engines.'
      },
      {
        kind: 'h',
        text: 'Ordering by a category'
      },
      {
        kind: 'p',
        text: 'Labels sort alphabetically by default, which is rarely the business order. `High`, `Low`, `Medium` would sort as High, Low, Medium. Repeat the CASE in `ORDER BY`, or compute the label in a CTE and order by an explicit rank column. Returning a hidden sort key is fine in a report query; in a reusable model, store the rank as its own column.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A final example: classify and rank Data Engineer postings',
        code: `WITH classified AS (
    SELECT
        job_id,
        job_work_from_home,
        salary_year_avg,
        CASE
            WHEN job_title_short ILIKE '%Manager%'
              OR job_title_short ILIKE '%Lead%' THEN 'Lead / Manager'
            WHEN job_title_short ILIKE 'Senior%' THEN 'Senior'
            ELSE 'Mid-level / Associate'
        END AS seniority_band
    FROM job_postings_fact
    WHERE job_title_short LIKE '%Data Engineer%'
)
SELECT
    seniority_band,
    COUNT(*) AS postings,
    ROUND(AVG(salary_year_avg), 0) AS avg_yearly_salary
FROM classified
GROUP BY seniority_band
ORDER BY CASE seniority_band
             WHEN 'Lead / Manager' THEN 1
             WHEN 'Senior' THEN 2
             ELSE 3
         END;`,
        caption: 'The CTE names the rule once. Without it, the same CASE would be repeated in GROUP BY and ORDER BY.'
      },
      {
        kind: 'quote',
        text: 'A CASE is a rule written in SQL. If the rule lives in five queries, it will eventually disagree with itself.'
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'When to stop using CASE',
        text: 'If the same CASE appears in many queries, or business users keep adding categories, move the mapping into a lookup table and join to it. A join makes the rule visible, testable, and changeable without editing every query.'
      }
    ],
    terms: [
      { term: 'CASE expression', definition: 'A conditional expression that returns the first result whose WHEN condition matches.' },
      { term: 'Simple CASE', definition: 'A CASE that compares one expression with a list of exact values.' },
      { term: 'Searched CASE', definition: 'A CASE whose WHEN clauses each contain an independent Boolean condition.' },
      { term: 'Conditional aggregation', definition: 'Using CASE inside an aggregate to count or sum only the rows that meet a condition.' }
    ],
    takeaways: [
      'CASE evaluates WHEN branches in order and returns the first match; without ELSE, an unmatched row returns NULL.',
      'Test for NULL explicitly before comparisons when missing values deserve their own category.',
      'CASE inside SUM or COUNT creates flags and enables several measures in one grouped query.',
      'Name a reusable CASE rule in a CTE or move it to a lookup table instead of repeating it.'
    ],
    problems: [
      {
        id: '1.26.1',
        title: 'Categorizing Roles by Seniority with CASE',
        level: 'easy',
        prompt: 'Return 20 postings with `job_id`, `job_title_short`, and a `seniority_band` column. Use "Lead / Manager" for titles containing "Manager" or "Lead", "Senior" for titles starting with "Senior", and "Mid-level / Associate" for everything else. Sort by `job_id`.',
        hint: 'Use ILIKE for case-insensitive matching. Put the Manager/Lead test before the Senior test so a title such as "Senior Manager" gets the more specific label.',
        answer: `SELECT
    job_id,
    job_title_short,
    CASE
        WHEN job_title_short ILIKE '%Manager%'
          OR job_title_short ILIKE '%Lead%' THEN 'Lead / Manager'
        WHEN job_title_short ILIKE 'Senior%' THEN 'Senior'
        ELSE 'Mid-level / Associate'
    END AS seniority_band
FROM job_postings_fact
ORDER BY job_id
LIMIT 20;`,
        explain: 'A searched CASE checks each branch in order. The Manager/Lead branch comes first so it can override the broader `Senior%` pattern. The ELSE branch guarantees a text value for every remaining title.'
      },
      {
        id: '1.26.2',
        title: 'Building Salary Bands with CASE',
        level: 'medium',
        prompt: 'For Data Engineer postings with a non-NULL yearly salary, group salaries into "Under 100K", "100K to under 150K", and "150K or more". Return the band and posting count, sorted from lowest band to highest band. Use CASE in ORDER BY.',
        hint: 'Filter first in a CTE, then assign the band. The band labels sort alphabetically, so add a CASE in ORDER BY that maps each label to 1, 2, or 3.',
        answer: `WITH banded AS (
    SELECT
        CASE
            WHEN salary_year_avg < 100000 THEN 'Under 100K'
            WHEN salary_year_avg < 150000 THEN '100K to under 150K'
            ELSE '150K or more'
        END AS salary_band
    FROM job_postings_fact
    WHERE job_title_short = 'Data Engineer'
      AND salary_year_avg IS NOT NULL
)
SELECT
    salary_band,
    COUNT(*) AS postings
FROM banded
GROUP BY salary_band
ORDER BY CASE salary_band
             WHEN 'Under 100K' THEN 1
             WHEN '100K to under 150K' THEN 2
             ELSE 3
         END;`,
        explain: 'The WHERE clause removes missing salaries so they do not fall into the ELSE branch. The ORDER BY CASE gives the bands a business order instead of the alphabetical order 100K, 150K, Under 100K.'
      },
      {
        id: '1.26.3',
        title: 'Classifying Remote vs On-site Postings',
        level: 'medium',
        prompt: 'For Data Engineer postings in the United States, classify each posting as "Remote" when `job_work_from_home` is TRUE and "On-site / hybrid" otherwise. Return the count of postings and the percentage of the total for each class, largest count first.',
        hint: 'Group by the CASE expression. DuckDB lets you use GROUP BY 1 and a window SUM over COUNT(*) to compute the total across both groups.',
        answer: `SELECT
    CASE
        WHEN job_work_from_home THEN 'Remote'
        ELSE 'On-site / hybrid'
    END AS work_mode,
    COUNT(*) AS postings,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_total
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_country = 'United States'
GROUP BY 1
ORDER BY postings DESC;`,
        explain: 'Because `job_work_from_home` is Boolean, `WHEN job_work_from_home` is enough. `SUM(COUNT(*)) OVER ()` sums the grouped counts to produce the total, so each group can be divided by it. GROUP BY 1 refers to the first SELECT expression, the CASE label.'
      },
      {
        id: '1.26.4',
        title: 'Building a Role Priority Flag',
        level: 'hard',
        prompt: 'Assign every posting a `priority_flag`: 1 when it is a remote Data Engineer role with yearly salary of at least $150,000; 2 when it is a remote Data Engineer role with any other non-NULL yearly salary; 3 when it is any other remote Data Engineer role; 0 for all other postings. Then return counts and median yearly salary by flag, keeping only flags 1, 2, and 3, ordered by flag.',
        hint: 'Build the flag in a CTE. The first matching branch wins, so test the most specific salary condition first. Use MEDIAN(salary_year_avg) for the salary summary.',
        answer: `WITH flagged AS (
    SELECT
        job_id,
        salary_year_avg,
        CASE
            WHEN job_title_short = 'Data Engineer'
             AND job_work_from_home
             AND salary_year_avg >= 150000 THEN 1
            WHEN job_title_short = 'Data Engineer'
             AND job_work_from_home
             AND salary_year_avg IS NOT NULL THEN 2
            WHEN job_title_short = 'Data Engineer'
             AND job_work_from_home THEN 3
            ELSE 0
        END AS priority_flag
    FROM job_postings_fact
)
SELECT
    priority_flag,
    COUNT(*) AS postings,
    ROUND(MEDIAN(salary_year_avg), 0) AS median_yearly_salary
FROM flagged
WHERE priority_flag > 0
GROUP BY priority_flag
ORDER BY priority_flag;`,
        explain: 'Each WHEN repeats the role and remote tests because a CASE branch is evaluated independently. Flag 1 catches high-salary remote roles first; flag 2 catches the remaining disclosed salaries; flag 3 catches remote roles with missing salary; everything else is 0. `MEDIAN` ignores NULLs, so flag 3 can still report a median (which will be NULL if every salary is missing).'
      }
    ]
  },
  {
    id: '1.27',
    part: 'production',
    number: '1.27',
    title: 'Date Functions',
    subtitle: 'Grouping, shifting, and reasoning about time',
    minutes: 22,
    lead: 'Time is the axis behind almost every trend in the job market. You need to pull out a year or quarter, collapse timestamps into months, shift dates by an interval, and know whether a timestamp describes an instant or a wall clock. This chapter builds those habits in DuckDB.',
    objectives: [
      'Use EXTRACT to read a date part and DATE_TRUNC to group timestamps into periods.',
      'Build monthly and quarterly trends with correct ordering.',
      'Add and subtract intervals without losing the time component.',
      'Distinguish TIMESTAMP from TIMESTAMPTZ and apply AT TIME ZONE correctly.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Intro to Dates', length: '3 mins' },
      { title: 'EXTRACT()', length: '5 mins' },
      { title: 'DATE_TRUNC()', length: '5 mins' },
      { title: 'AT TIME ZONE', length: '9 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'The dataset stores `job_posted_date` as a `TIMESTAMP`. A timestamp contains both a date and a time, but no time zone. That makes it a **naive timestamp**: it records the calendar fields shown, not a globally unique instant. Analyze it with date parts, periods, and intervals first; convert zones only when you know which zone the recorded time belongs to.'
      },
      {
        kind: 'h',
        text: 'Dates, timestamps, and intervals'
      },
      {
        kind: 'table',
        headers: ['DuckDB type', 'What it stores', 'Typical use'],
        rows: [
          ['DATE', 'A calendar date: 2025-04-18.', 'Validity dates, month keys, daily reports.'],
          ['TIMESTAMP (without time zone)', 'Date and time, with no zone attached.', '`job_posted_date` in the course dataset.'],
          ['TIMESTAMPTZ (with time zone)', 'An absolute instant, stored as microseconds since the Unix epoch in UTC. It does not keep the original zone name.', 'Events that must compare correctly across regions.'],
          ['INTERVAL', 'A duration such as 7 days or 1 month.', 'Shifting a date or timestamp.']
        ],
        caption: 'A TIMESTAMP answers "what did the clock read?" A TIMESTAMPTZ answers "which instant in time?"'
      },
      {
        kind: 'h',
        text: 'EXTRACT: pull out one field'
      },
      {
        kind: 'p',
        text: '`EXTRACT(part FROM timestamp)` returns one numeric field. Use it when a question asks for a year, month number, quarter, day of week, or hour. The result is a number, so January is `1`, not `"January"`.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Reading parts of a posting timestamp',
        code: `SELECT
    job_id,
    job_posted_date,
    EXTRACT(year    FROM job_posted_date) AS posting_year,
    EXTRACT(quarter FROM job_posted_date) AS posting_quarter,
    EXTRACT(month   FROM job_posted_date) AS posting_month,
    EXTRACT(day     FROM job_posted_date) AS posting_day,
    EXTRACT(hour    FROM job_posted_date) AS posting_hour
FROM job_postings_fact
ORDER BY job_posted_date DESC
LIMIT 5;`,
        caption: 'Day of week is EXTRACT(dow FROM ts) or EXTRACT(isodow FROM ts); ISODOW uses Monday = 1 through Sunday = 7.'
      },
      {
        kind: 'h',
        text: 'DATE_TRUNC: collapse a timestamp into a period'
      },
      {
        kind: 'p',
        text: '`DATE_TRUNC(part, timestamp)` returns a timestamp rounded down to the start of the requested period. `DATE_TRUNC(\'month\', TIMESTAMP \'2025-04-18 14:32:00\')` returns `2025-04-01 00:00:00`. Truncation is what makes grouping work: every posting in April gets the same month key. Cast to `DATE` afterward to make reports easier to read.'
      },
      {
        kind: 'table',
        headers: ['Expression', 'Result for 2025-04-18 14:32:00', 'Use'],
        rows: [
          ['DATE_TRUNC(\'year\', ts)', '2025-01-01 00:00:00', 'Annual summaries'],
          ['DATE_TRUNC(\'quarter\', ts)', '2025-04-01 00:00:00', 'Quarterly trends'],
          ['DATE_TRUNC(\'month\', ts)', '2025-04-01 00:00:00', 'Monthly counts and time-series facts'],
          ['DATE_TRUNC(\'week\', ts)', '2025-04-14 00:00:00', 'Weekly activity'],
          ['DATE_TRUNC(\'day\', ts)::DATE', '2025-04-18', 'Daily reporting']
        ],
        caption: 'Weeks start on Monday in DuckDB.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Monthly demand for Data Engineer postings',
        code: `SELECT
    DATE_TRUNC('month', job_posted_date)::DATE AS month_start,
    COUNT(*) AS postings
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
GROUP BY month_start
ORDER BY month_start;`,
        caption: 'Group by the truncated value, never by the raw timestamp. Grouping by the raw value would produce one group per distinct timestamp.'
      },
      {
        kind: 'h',
        text: 'Shifting dates with intervals'
      },
      {
        kind: 'p',
        text: 'Add or subtract an `INTERVAL` to move a date or timestamp forward or backward. `DATE_ADD(ts, INTERVAL 14 DAY)` and `ts + INTERVAL 14 DAY` mean the same thing in DuckDB. `DATE_DIFF(\'day\', start_ts, end_ts)` returns the number of day boundaries between two timestamps, which is useful for time-to-response metrics.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Intervals and date differences',
        code: `SELECT
    job_id,
    job_posted_date,
    DATE_ADD(job_posted_date, INTERVAL 14 DAY) AS review_deadline,
    job_posted_date + INTERVAL 30 DAY AS expires_at,
    DATE_DIFF('day', job_posted_date, TIMESTAMP '2025-07-01 00:00:00') AS days_before_july
FROM job_postings_fact
ORDER BY job_posted_date DESC
LIMIT 3;`,
        caption: 'Intervals keep the original type: adding an interval to a TIMESTAMP returns a TIMESTAMP.'
      },
      {
        kind: 'h',
        text: 'AT TIME ZONE: wall clock versus instant'
      },
      {
        kind: 'p',
        text: '`AT TIME ZONE` behaves differently depending on the input type. It is the most common source of time-zone bugs, so memorize the two directions as type changes, not as "convert to a zone".'
      },
      {
        kind: 'list',
        items: [
          '**Naive TIMESTAMP to TIMESTAMPTZ:** `TIMESTAMP AT TIME ZONE zone` interprets the wall-clock reading as local time in that zone. The result is a TIMESTAMPTZ, an absolute instant. Example: `TIMESTAMP \'2025-03-10 09:30:00\' AT TIME ZONE \'America/New_York\'` means 09:30 in New York, which is 13:30 UTC on that date (daylight saving time had started).',
          '**TIMESTAMPTZ to naive TIMESTAMP:** `TIMESTAMPTZ AT TIME ZONE zone` converts the instant into the local wall-clock reading in that zone. The result is a TIMESTAMP with no zone. Example: `TIMESTAMPTZ \'2025-03-10 13:30:00+00\' AT TIME ZONE \'Asia/Tokyo\'` returns 2025-03-10 22:30:00.',
          '**Use IANA zone names** such as `America/New_York` or `Asia/Tokyo`, not numeric offsets such as `-05:00`. Zone names apply the correct daylight-saving rule for each date.'
        ]
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'One instant, two wall clocks',
        code: `WITH sample AS (
    SELECT TIMESTAMP '2025-03-10 09:30:00' AS ny_wall_clock
)
SELECT
    ny_wall_clock,
    -- 1. Attach a zone: the reading is New York local time, result is an instant
    ny_wall_clock AT TIME ZONE 'America/New_York' AS utc_instant,
    -- 2. Convert that instant to Tokyo wall-clock time (naive TIMESTAMP)
    (ny_wall_clock AT TIME ZONE 'America/New_York')
        AT TIME ZONE 'Asia/Tokyo' AS tokyo_wall_clock
FROM sample;`,
        caption: 'Typical result: utc_instant displays as 2025-03-10 13:30:00+00; tokyo_wall_clock displays as 2025-03-10 22:30:00.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Do not invent a zone for job_posted_date',
        text: '`job_posted_date` is a naive TIMESTAMP. The dataset does not record which zone each posting time came from. If you treat it as UTC, write that assumption next to the query. Better still, keep date-only analysis in the stored wall-clock time and reserve zone conversion for sources that document their zone.'
      },
      {
        kind: 'p',
        text: 'A practical rule: extract or truncate for grouping, shift with intervals for deadlines, and use `AT TIME ZONE` only when a question truly depends on an absolute instant across regions. Always check the output type after the conversion; it tells you which direction you moved.'
      }
    ],
    terms: [
      { term: 'Naive timestamp', definition: 'A date and time with no time zone attached, such as DuckDB TIMESTAMP or the dataset column job_posted_date.' },
      { term: 'TIMESTAMPTZ', definition: 'A time-zone-aware timestamp that stores an absolute instant in UTC; it does not store the original zone name.' },
      { term: 'Date truncation', definition: 'Rounding a date or timestamp down to the start of a period so rows in the same period share a grouping key.' },
      { term: 'Interval', definition: 'A duration such as 14 DAY or 1 MONTH that can be added to or subtracted from a date or timestamp.' },
      { term: 'IANA time zone', definition: 'A named geographic zone such as America/New_York that carries historical daylight-saving rules.' }
    ],
    takeaways: [
      'Use EXTRACT for one numeric field and DATE_TRUNC to create a shared period key for grouping.',
      'Shift timestamps with INTERVAL or DATE_ADD, and always ORDER BY the truncated time key.',
      'Naive TIMESTAMP AT TIME ZONE zone returns a TIMESTAMPTZ instant; TIMESTAMPTZ AT TIME ZONE zone returns a naive local wall clock.',
      'job_posted_date has no stored zone, so state any assumption before converting it.'
    ],
    problems: [
      {
        id: '1.27.1',
        title: 'Extracting Posting Year and Month',
        level: 'easy',
        prompt: 'Return 20 Data Engineer postings from 2024 with `job_id`, `job_title_short`, `job_posted_date`, the posting year, and the posting month number. Order by posting date from earliest to latest.',
        hint: 'Filter with a half-open range on job_posted_date. Use EXTRACT(year FROM ...) and EXTRACT(month FROM ...).',
        answer: `SELECT
    job_id,
    job_title_short,
    job_posted_date,
    EXTRACT(year  FROM job_posted_date) AS posting_year,
    EXTRACT(month FROM job_posted_date) AS posting_month
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_posted_date >= TIMESTAMP '2024-01-01 00:00:00'
  AND job_posted_date <  TIMESTAMP '2025-01-01 00:00:00'
ORDER BY job_posted_date
LIMIT 20;`,
        explain: 'The half-open range includes every time on 2024-12-31 and excludes 2025-01-01 00:00:00. EXTRACT returns numbers, so month 1 means January. Do not use `YEAR(job_posted_date) = 2024` in a large table if a range predicate can use zone-map pruning more effectively.'
      },
      {
        id: '1.27.2',
        title: 'Counting Postings by Month',
        level: 'medium',
        prompt: 'Count Data Engineer postings for each month in 2024. Return `month_start` as a DATE, the posting count, and the number of remote postings in that month. Order chronologically and show only months with at least one posting.',
        hint: 'Truncate job_posted_date to month and cast to DATE. Count remote postings with a CASE expression or FILTER clause.',
        answer: `SELECT
    DATE_TRUNC('month', job_posted_date)::DATE AS month_start,
    COUNT(*) AS postings,
    SUM(CASE WHEN job_work_from_home THEN 1 ELSE 0 END) AS remote_postings
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_posted_date >= TIMESTAMP '2024-01-01 00:00:00'
  AND job_posted_date <  TIMESTAMP '2025-01-01 00:00:00'
GROUP BY month_start
ORDER BY month_start;`,
        explain: 'Every January 2024 posting truncates to 2024-01-01, so `GROUP BY month_start` creates one row per month. The CASE turns each posting into a 1 or 0 so the SUM counts remote postings without removing rows. Months with no postings have no source rows and therefore do not appear; use a date dimension if a report must show zero rows.'
      },
      {
        id: '1.27.3',
        title: 'Quarterly Skill Demand Trend',
        level: 'medium',
        prompt: 'For remote Data Engineer postings, count distinct postings per quarter for the skills sql, python, aws, azure, and spark. Return `quarter_start` as a DATE, `skills`, and `postings`, ordered by quarter and then highest postings. Use DATE_TRUNC and EXTRACT somewhere in the query.',
        hint: 'Join the fact table to the bridge and skills dimension. Choose quarter_start with DATE_TRUNC(\'quarter\', ...). COUNT(DISTINCT job_id) is safe if a posting could list the same skill twice.',
        answer: `SELECT
    DATE_TRUNC('quarter', jpf.job_posted_date)::DATE AS quarter_start,
    EXTRACT(quarter FROM jpf.job_posted_date) AS quarter_number,
    sd.skills,
    COUNT(DISTINCT jpf.job_id) AS postings
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.job_work_from_home = TRUE
  AND sd.skills IN ('sql', 'python', 'aws', 'azure', 'spark')
GROUP BY quarter_start, quarter_number, sd.skills
ORDER BY quarter_start, postings DESC;`,
        explain: 'DATE_TRUNC collapses all postings in a quarter to the quarter start, while EXTRACT gives the quarter number 1 through 4 for display. Each posting-skill pair is counted once per quarter; COUNT(DISTINCT job_id) protects against duplicate bridge rows. Grouping by both quarter columns is required because both are selected.'
      },
      {
        id: '1.27.4',
        title: 'Converting Posting Times Across Time Zones',
        level: 'hard',
        prompt: 'A recruiting event is recorded as the naive timestamp 2025-03-10 09:30:00 in New York local time. In one DuckDB query, return: (a) the absolute UTC instant as a TIMESTAMPTZ, (b) the same instant as a naive wall-clock timestamp in Tokyo, and (c) the original New York wall-clock timestamp plus 14 days. Then explain why the first expression needs a zone while the dataset column job_posted_date does not have one.',
        hint: 'For (a), apply AT TIME ZONE to the naive timestamp. For (b), apply AT TIME ZONE again to the TIMESTAMPTZ result. For (c), use DATE_ADD or add an INTERVAL. New York is on daylight saving time on March 10, 2025 (UTC-4).',
        answer: `WITH sample AS (
    SELECT TIMESTAMP '2025-03-10 09:30:00' AS ny_wall_clock
)
SELECT
    ny_wall_clock AT TIME ZONE 'America/New_York' AS utc_instant,
    (ny_wall_clock AT TIME ZONE 'America/New_York')
        AT TIME ZONE 'Asia/Tokyo' AS tokyo_wall_clock,
    DATE_ADD(ny_wall_clock, INTERVAL 14 DAY) AS two_weeks_later
FROM sample;

-- Expected values:
-- utc_instant      = 2025-03-10 13:30:00+00
-- tokyo_wall_clock = 2025-03-10 22:30:00
-- two_weeks_later  = 2025-03-24 09:30:00`,
        explain: 'A naive TIMESTAMP names calendar fields with no zone, so the first AT TIME ZONE supplies the missing context: "this reading is New York local time" and returns the corresponding TIMESTAMPTZ instant (13:30 UTC because March 10 is during daylight saving time, UTC-4). Applying AT TIME ZONE to that TIMESTAMPTZ converts the instant to Tokyo wall-clock time, returning a naive TIMESTAMP. `job_posted_date` stores no source zone, so converting it directly would require documenting an assumption; for example, only if the source is known to record UTC would `job_posted_date AT TIME ZONE \'UTC\'` be justified.'
      }
    ]
  },
  {
    id: '1.28',
    part: 'production',
    number: '1.28',
    title: 'SET Operators',
    subtitle: 'Combining query results by rows, not by columns',
    minutes: 17,
    lead: 'Some questions compare two populations: Which skills appear in both roles? Which appear in one but not the other? Set operators answer those questions by stacking or comparing whole result sets. They are precise and compact, but only when the columns line up and the question is truly about membership.',
    objectives: [
      'Combine result sets with UNION and UNION ALL and explain the difference in cost and duplicates.',
      'Find shared and exclusive rows with INTERSECT and EXCEPT.',
      'Apply the rules for column count, type compatibility, aliases, and ORDER BY.',
      'Decide when a set operator is appropriate and when a join is the better tool.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'UNION / INTERSECT / EXCEPT', length: '6 mins' },
      { title: 'Final Example', length: '10 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'A join adds columns from related tables to each row. A **set operator** works vertically: it takes the rows produced by one query and combines or compares them with the rows produced by another. Both queries must be shaped the same way before the operator can do its job.'
      },
      {
        kind: 'h',
        text: 'Four ways to compare row sets'
      },
      {
        kind: 'table',
        headers: ['Operator', 'Result', 'Duplicates'],
        rows: [
          ['UNION', 'Rows that appear in either input.', 'Removed.'],
          ['UNION ALL', 'Rows that appear in either input.', 'Kept, including duplicates within one input.'],
          ['INTERSECT', 'Rows that appear in both inputs.', 'Removed.'],
          ['EXCEPT', 'Rows from the first input that do not appear in the second.', 'Removed.']
        ],
        caption: 'DuckDB also supports INTERSECT ALL and EXCEPT ALL, which keep duplicate occurrences. Their exact multiset rules are easy to get wrong in a hurry; use the plain forms unless duplicate counts matter.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'The shape rules',
        code: `-- Each branch returns the same number of columns, in the same order,
-- with compatible types. Column names come from the first branch.
SELECT 'Data Engineer' AS role, 120000 AS salary
UNION ALL
SELECT 'Data Scientist', 125000
ORDER BY salary DESC;

-- ORDER BY applies to the combined result and appears only once, at the end.`,
        caption: 'If one branch returns three columns and the other returns two, the query fails. Aliases in the second branch do not rename the output.'
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Same number of columns in every branch.',
          'Compatible data types in each position; otherwise cast explicitly.',
          'Matching meaning and order: column 1 of branch A is compared with column 1 of branch B.',
          'Column names come from the first SELECT; later aliases are ignored.',
          'A single ORDER BY at the end sorts the whole result. LIMIT applies to the whole result too.'
        ]
      },
      {
        kind: 'h',
        text: 'UNION is not a free deduplication trick'
      },
      {
        kind: 'p',
        text: '`UNION` must compare and remove duplicate rows, which costs memory and time. `UNION ALL` simply appends one result to the next. Use `UNION ALL` when you know the branches are disjoint, such as labels added to different status buckets, and use `UNION` when the combined list should contain each value once.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Set operators do not replace joins',
        text: 'Do not use UNION to attach a skill name to a job by lining up two separate queries. That pairs rows by position, not by key. Use a join when columns belong together on the same row; use a set operator when rows are independent members of the same kind.'
      },
      {
        kind: 'h',
        text: 'INTERSECT and EXCEPT on skills'
      },
      {
        kind: 'p',
        text: 'Most questions about skills compare sets of skill names. Each branch should return one column, `skills`, from the postings of one role. The operator handles duplicates, so a skill listed in 1,000 postings still appears once in the result. Set operators treat two NULLs as equal for duplicate elimination, unlike `=` comparisons; avoid relying on that behavior in business logic.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Skills shared by Data Engineer and Data Scientist postings',
        code: `SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'

INTERSECT

SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Scientist'

ORDER BY skills;`,
        caption: 'Scope note: exact job_title_short match. Senior Data Engineer and Senior Data Scientist postings are excluded unless you add them.'
      },
      {
        kind: 'h',
        text: 'Direction matters'
      },
      {
        kind: 'p',
        text: '`A EXCEPT B` is not the same as `B EXCEPT A`. The first keeps skills found in Data Engineer postings but not in Data Scientist postings; the reverse keeps skills unique to Data Scientist postings. `INTERSECT` is symmetric, while `EXCEPT` is directional. Read the first branch as "start with this set" and the second as "remove anything in this set".'
      },
      {
        kind: 'h',
        text: 'Final example: label the relationship'
      },
      {
        kind: 'p',
        text: 'To put shared, Data Engineer only, and Data Scientist only skills into one report, compute each bucket in a CTE and stack the buckets with `UNION ALL`. Parentheses are not needed once each bucket is its own named CTE, and the result stays readable.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'One report of shared and exclusive skills',
        code: `WITH de AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
),
ds AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Scientist'
),
labeled AS (
    SELECT 'Both roles' AS relationship, skills
    FROM (SELECT skills FROM de INTERSECT SELECT skills FROM ds)

    UNION ALL

    SELECT 'Data Engineer only', skills
    FROM (SELECT skills FROM de EXCEPT SELECT skills FROM ds)

    UNION ALL

    SELECT 'Data Scientist only', skills
    FROM (SELECT skills FROM ds EXCEPT SELECT skills FROM de)
)
SELECT relationship, COUNT(*) AS skill_count
FROM labeled
GROUP BY relationship
ORDER BY skill_count DESC;`,
        caption: 'EXCEPT inside a subquery is parenthesized so each bucket is evaluated before UNION ALL stacks the labeled rows.'
      },
      {
        kind: 'p',
        text: 'Set operators are at their best when the two inputs are genuinely the same kind of row. If you find yourself adding dummy columns just to make the column counts match, stop and reconsider the design. The question is probably a join, a filtered aggregate, or two separate reports.'
      }
    ],
    terms: [
      { term: 'Set operator', definition: 'An operator that combines or compares the complete row sets returned by two queries.' },
      { term: 'UNION ALL', definition: 'A set operator that appends rows from both inputs and keeps duplicate rows.' },
      { term: 'INTERSECT', definition: 'A set operator that returns only rows present in both inputs, without duplicates.' },
      { term: 'EXCEPT', definition: 'A directional set operator that returns rows from the first input that are absent from the second.' },
      { term: 'Positional compatibility', definition: 'The rule that each column position must have the same count and compatible types across all branches of a set operation.' }
    ],
    takeaways: [
      'Set operators combine rows, not columns; use joins to add related attributes to a row.',
      'UNION removes duplicates and UNION ALL keeps them, so prefer UNION ALL when branches cannot overlap.',
      'INTERSECT finds shared values; EXCEPT is directional and depends on which query comes first.',
      'Every branch needs the same column count and compatible types in the same order; ORDER BY appears once at the end.'
    ],
    problems: [
      {
        id: '1.28.1',
        title: 'Combining Skill Lists with UNION',
        level: 'easy',
        prompt: 'Return one alphabetical list of distinct skills that appear in remote Data Engineer postings or remote Data Scientist postings. Use exact job title matches. Then state what changes if UNION is replaced with UNION ALL.',
        hint: 'Each branch returns only sd.skills and filters job_work_from_home = TRUE. Put ORDER BY skills after the last branch.',
        answer: `SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.job_work_from_home = TRUE

UNION

SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Scientist'
  AND jpf.job_work_from_home = TRUE

ORDER BY skills;`,
        explain: '`UNION` combines the two skill lists and removes every duplicate, including the many repeats within one role. With `UNION ALL`, the output would contain one row per posting-skill pair, so a skill would repeat thousands of times and the single `ORDER BY skills` would sort that larger multiset.'
      },
      {
        id: '1.28.2',
        title: 'Skills in Both Data Engineer and Data Scientist Jobs',
        level: 'medium',
        prompt: 'Return a sorted list of skills that appear in both Data Engineer postings and Data Scientist postings, across all locations. Use exact `job_title_short` matches. Do not count postings; each skill should appear once.',
        hint: 'INTERSECT keeps only values present in both branches and removes duplicates automatically.',
        answer: `SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'

INTERSECT

SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Scientist'

ORDER BY skills;`,
        explain: 'Each branch produces one column of skill names for one role. `INTERSECT` returns only names produced by both branches and deduplicates them. Senior variants and other roles are outside this scope because the filters use exact equality.'
      },
      {
        id: '1.28.3',
        title: 'Skills Only in Data Engineer Jobs',
        level: 'medium',
        prompt: 'Return a sorted list of skills that appear in Data Engineer postings but do not appear in Data Scientist postings, across all locations. Use exact job title matches. Explain why swapping the two branches gives a different answer.',
        hint: 'Start with the Data Engineer skills and use EXCEPT against the Data Scientist skills.',
        answer: `SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'

EXCEPT

SELECT sd.skills
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Scientist'

ORDER BY skills;`,
        explain: '`EXCEPT` reads the first branch and removes every skill that also appears in the second. Swapping the branches would reverse the subtraction and return skills found only for Data Scientist postings. Set difference is directional; intersection and union are not.'
      },
      {
        id: '1.28.4',
        title: 'Comparing Role Demand with Set Operators',
        level: 'hard',
        prompt: 'For exact job titles Data Engineer and Data Scientist across all locations, return one row per relationship bucket: "Both roles", "Data Engineer only", and "Data Scientist only". Include the number of distinct skills in each bucket, ordered from largest to smallest, and then the skill count. Use UNION ALL to stack the buckets.',
        hint: 'Build two CTEs, de and ds, each with DISTINCT skills. Then label three branches using INTERSECT and EXCEPT, stack them with UNION ALL, and aggregate.',
        answer: `WITH de AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
),
ds AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Scientist'
),
labeled AS (
    SELECT 'Both roles' AS relationship, skills
    FROM (SELECT skills FROM de INTERSECT SELECT skills FROM ds)

    UNION ALL

    SELECT 'Data Engineer only', skills
    FROM (SELECT skills FROM de EXCEPT SELECT skills FROM ds)

    UNION ALL

    SELECT 'Data Scientist only', skills
    FROM (SELECT skills FROM ds EXCEPT SELECT skills FROM de)
)
SELECT relationship, COUNT(*) AS skill_count
FROM labeled
GROUP BY relationship
ORDER BY skill_count DESC, relationship;`,
        explain: 'The CTEs `de` and `ds` each produce one tidy column of skills. INTERSECT and the two directional EXCEPTs create three disjoint buckets, so UNION ALL is safe and avoids duplicate removal. Each branch returns two text columns in the same order, satisfying positional compatibility. Counting `labeled` gives one summary row per bucket.'
      }
    ]
  },
  {
    id: '1.29',
    part: 'production',
    number: '1.29',
    title: 'Text & NULL Functions',
    subtitle: 'Cleaning messy values and handling missing data with intent',
    minutes: 18,
    lead: 'Source data arrives with inconsistent spelling, missing fields, and zero denominators that break division. Text functions reshape values, while NULL functions make missingness explicit. Used together, they turn fragile queries into reliable transformations.',
    objectives: [
      'Clean and combine text with REPLACE, CONCAT, and the concatenation operator.',
      'Explain how CONCAT and || treat NULL differently in DuckDB.',
      'Replace missing values with COALESCE without hiding data problems.',
      'Protect calculations and comparisons with NULLIF.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Text Functions - REPLACE / CONCAT', length: '7 mins' },
      { title: 'Final Example - Text Functions', length: '3 mins' },
      { title: 'NULL Functions - NULLIF / COALESCE', length: '6 mins' },
      { title: 'Final Example - NULL Functions', length: '2 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Missing data is normal, but silent missing data is dangerous. A NULL salary should be excluded from an average, not treated as zero. A division by zero should return NULL or a documented fallback, not crash a pipeline. Text and NULL functions let you state those rules in SQL instead of hoping the data is clean.'
      },
      {
        kind: 'h',
        text: 'Cleaning text with REPLACE'
      },
      {
        kind: 'p',
        text: '`REPLACE(text, search, replacement)` substitutes every occurrence of a substring. It is case-sensitive and simple: it is not a pattern matcher. Use it for known noise such as redundant words, inconsistent separators, or stray whitespace characters. For trimming leading and trailing spaces, use `TRIM`; for pattern extraction, use `REGEXP_REPLACE`.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Standardizing job titles and locations',
        code: `SELECT
    job_id,
    job_title_short,
    REPLACE(job_title_short, 'Senior ', 'Sr. ') AS short_title,
    REPLACE(job_location, ', United States', ', US') AS cleaned_location
FROM job_postings_fact
WHERE job_title_short LIKE 'Senior%'
LIMIT 5;`,
        caption: 'REPLACE returns NULL when the input is NULL, which is usually the right behavior for a cleaning step.'
      },
      {
        kind: 'h',
        text: 'Joining text with CONCAT and ||'
      },
      {
        kind: 'p',
        text: '`CONCAT(a, b, ...)` joins two or more values into one string. The `||` operator does the same for two operands, but the two differ on NULL in DuckDB: `CONCAT` skips NULL arguments, while `||` returns NULL if any operand is NULL. That difference decides which one you want.'
      },
      {
        kind: 'table',
        headers: ['Expression', 'Result', 'Why'],
        rows: [
          ["CONCAT('Data', ' ', 'Engineer')", "'Data Engineer'", 'All arguments are joined in order.'],
          ["CONCAT('Data', NULL, 'Engineer')", "'DataEngineer'", 'DuckDB CONCAT skips the NULL and leaves no separator.'],
          ["'Data' || ' ' || 'Engineer'", "'Data Engineer'", 'The operator joins both operands.'],
          ["'Data' || NULL || 'Engineer'", 'NULL', 'Any NULL operand makes || return NULL.'],
          ["CONCAT_WS(' | ', 'Remote', NULL, 'US')", "'Remote | US'", 'CONCAT_WS skips NULLs and inserts the separator only between remaining values.']
        ],
        caption: 'CONCAT skipping NULLs is convenient, but it can also hide missing data. Use CONCAT_WS or COALESCE when separators matter.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A display label without doubled separators',
        code: `SELECT
    job_id,
    COALESCE(
        CONCAT_WS(' | ', job_title_short, NULLIF(job_location, ''), job_country),
        'Unlabeled posting'
    ) AS posting_label
FROM job_postings_fact
LIMIT 5;`,
        caption: 'CONCAT_WS skips NULLs and empty strings, so the separator appears only between real values.'
      },
      {
        kind: 'h',
        text: 'Making missingness explicit with COALESCE'
      },
      {
        kind: 'p',
        text: '`COALESCE(a, b, c)` returns the first non-NULL argument. Use it to fill a derived value with a fallback, or to pick the first available source column. It does not change stored rows unless you use the result in an `UPDATE` or new table. Choose the fallback carefully: replacing a missing salary with `0` makes averages look low; a NULL keeps it out of `AVG`, which is usually correct for an unknown value.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'COALESCE for display, NULL for calculation',
        code: `SELECT
    job_id,
    salary_year_avg,
    COALESCE(CAST(ROUND(salary_year_avg, 0) AS VARCHAR), 'Not disclosed') AS salary_display,
    AVG(salary_year_avg) OVER (PARTITION BY job_title_short) AS role_avg_salary
FROM job_postings_fact
LIMIT 5;`,
        caption: 'The display label fills the gap, but AVG still ignores the NULL salary in the calculation.'
      },
      {
        kind: 'h',
        text: 'Guarding with NULLIF'
      },
      {
        kind: 'p',
        text: '`NULLIF(a, b)` returns NULL when `a = b`; otherwise it returns `a`. Its most common use is **safe division**: divide by `NULLIF(denominator, 0)` so a zero becomes NULL and the query returns NULL instead of raising a division-by-zero error. SQL\'s `AVG` and `SUM` already ignore NULL, so the failed calculation stays visible without stopping the report.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Safe percentage calculation',
        code: `SELECT
    job_title_short,
    COUNT(*) AS postings,
    SUM(CASE WHEN job_work_from_home THEN 1 ELSE 0 END) AS remote_postings,
    ROUND(
        100.0 * SUM(CASE WHEN job_work_from_home THEN 1 ELSE 0 END)
        / NULLIF(COUNT(*), 0),
        1
    ) AS remote_share_pct
FROM job_postings_fact
GROUP BY job_title_short
ORDER BY postings DESC;`,
        caption: 'COUNT(*) is never zero for a group that exists, but the NULLIF guard makes the formula safe in reusable views where a filtered denominator can be zero.'
      },
      {
        kind: 'h',
        text: 'Final example: clean, label, and guard in one pipeline'
      },
      {
        kind: 'p',
        text: 'Real transformations combine all four tools. The query below makes a readable title, builds a location label without stray separators, keeps missing salaries out of calculations, and guards a ratio. Notice that each step has a purpose; none of them silently changes the meaning of a measure.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A cleaned set of Data Engineer postings',
        code: `WITH cleaned AS (
    SELECT
        job_id,
        TRIM(REPLACE(job_title_short, 'Senior ', 'Sr. ')) AS short_title,
        COALESCE(CONCAT_WS(', ', NULLIF(TRIM(job_location), ''), job_country), 'Unknown') AS location_label,
        salary_year_avg,
        COALESCE(salary_year_avg, salary_hour_avg * 2080.0) AS salary_annualized_estimate,
        job_work_from_home
    FROM job_postings_fact
    WHERE job_title_short IN ('Data Engineer', 'Senior Data Engineer')
)
SELECT
    short_title,
    COUNT(*) AS postings,
    COUNT(salary_annualized_estimate) AS postings_with_salary,
    ROUND(
        COUNT(salary_annualized_estimate) * 100.0 / NULLIF(COUNT(*), 0),
        1
    ) AS salary_coverage_pct,
    ROUND(AVG(salary_annualized_estimate), 0) AS avg_estimated_salary
FROM cleaned
GROUP BY short_title
ORDER BY postings DESC;`,
        caption: 'Assumption: hourly salaries are annualized at 40 hours per week for 52 weeks (2,080 hours). The column name says estimate so consumers know it is derived.'
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Prefer NULL to a fake zero',
        text: 'Zero means "measured as zero"; NULL means "not known". Fill NULLs for display only when the audience understands the label. Keep unknowns as NULL for averages, sums, and joins unless a documented business rule says otherwise.'
      }
    ],
    terms: [
      { term: 'REPLACE', definition: 'A text function that substitutes every occurrence of one substring with another, or returns NULL if the input is NULL.' },
      { term: 'CONCAT', definition: 'A DuckDB function that joins values into text and skips NULL arguments.' },
      { term: 'Concatenation operator', definition: 'The || operator, which joins strings and returns NULL if any operand is NULL.' },
      { term: 'CONCAT_WS', definition: 'A function that joins non-NULL values with a separator placed only between present values.' },
      { term: 'COALESCE', definition: 'A function that returns the first non-NULL argument in its list.' },
      { term: 'NULLIF', definition: 'A function that returns NULL when two arguments are equal and otherwise returns the first argument.' }
    ],
    takeaways: [
      'REPLACE handles known substring cleanup; use TRIM for surrounding spaces and regex functions for patterns.',
      'In DuckDB, CONCAT skips NULLs while || propagates them; CONCAT_WS inserts separators only between real values.',
      'COALESCE fills or falls back to the first non-NULL value, but do not use it to turn unknown measures into zero.',
      'Wrap denominators in NULLIF(denominator, 0) to make division safe and keep failures visible as NULL.'
    ],
    problems: [
      {
        id: '1.29.1',
        title: 'Standardizing Job Titles with REPLACE and CONCAT',
        level: 'easy',
        prompt: 'Return 10 Senior Data Engineer postings with `job_id`, the original `job_title_short`, and a cleaned label equal to the short title with "Senior " replaced by "Sr. " and " Engineer" replaced by " Eng". Use REPLACE inside CONCAT with a "Role: " prefix.',
        hint: 'REPLACE can be nested. Put the whole cleaned expression inside CONCAT("Role: ", ...). Filter with job_title_short = \'Senior Data Engineer\'.',
        answer: `SELECT
    job_id,
    job_title_short,
    CONCAT(
        'Role: ',
        REPLACE(REPLACE(job_title_short, 'Senior ', 'Sr. '), ' Engineer', ' Eng')
    ) AS cleaned_label
FROM job_postings_fact
WHERE job_title_short = 'Senior Data Engineer'
ORDER BY job_id
LIMIT 10;`,
        explain: 'The inner REPLACE changes "Senior " to "Sr. " and the outer REPLACE changes " Engineer" to " Eng", producing "Sr. Data Eng". CONCAT adds the prefix. Because job_title_short is never NULL for these rows, the label is always populated.'
      },
      {
        id: '1.29.2',
        title: 'Building a Display Label with CONCAT',
        level: 'medium',
        prompt: 'Build a `posting_label` for 20 postings using `CONCAT_WS` with the separator " | " and the parts `job_title_short`, `job_location`, and `job_country`. Omit empty strings or NULL parts so no doubled separators appear. Show `job_id`, the three source columns, and the label, ordered by `job_id`.',
        hint: 'CONCAT_WS skips NULLs, but an empty string still counts as a part. Wrap job_location in NULLIF(TRIM(job_location), \'\') so blank locations are skipped too.',
        answer: `SELECT
    job_id,
    job_title_short,
    job_location,
    job_country,
    CONCAT_WS(
        ' | ',
        job_title_short,
        NULLIF(TRIM(job_location), ''),
        NULLIF(TRIM(job_country), '')
    ) AS posting_label
FROM job_postings_fact
ORDER BY job_id
LIMIT 20;`,
        explain: '`CONCAT_WS` ignores NULL arguments when placing separators, so a missing country does not leave a trailing " | ". `NULLIF(TRIM(job_location), \'\')` converts a blank or whitespace-only location into NULL, which CONCAT_WS then skips. TRIM also removes accidental padding.'
      },
      {
        id: '1.29.3',
        title: 'Replacing Missing Salaries with COALESCE',
        level: 'easy',
        prompt: 'Return 15 postings with `job_id`, `salary_year_avg`, and `salary_display`. For the display column, show the yearly salary rounded to a whole number, then the text "Not disclosed" when the yearly salary is NULL, and then the text "See hourly rate" when the yearly salary is NULL but an hourly salary exists. Order by `job_id`.',
        hint: 'Cast the rounded yearly salary to VARCHAR before COALESCE, or all arguments must share a type. Test the hourly fallback with a CASE expression inside COALESCE.',
        answer: `SELECT
    job_id,
    salary_year_avg,
    COALESCE(
        CAST(CAST(ROUND(salary_year_avg, 0) AS BIGINT) AS VARCHAR),
        CASE WHEN salary_hour_avg IS NOT NULL THEN 'See hourly rate' END,
        'Not disclosed'
    ) AS salary_display
FROM job_postings_fact
ORDER BY job_id
LIMIT 15;`,
        explain: '`COALESCE` returns the first non-NULL argument. The CASE has no ELSE, so it returns NULL when no hourly salary exists and lets COALESCE fall through to "Not disclosed". The double cast turns the rounded number into a clean integer string instead of a value with a decimal point. The stored salary remains untouched.'
      },
      {
        id: '1.29.4',
        title: 'Safe Division with NULLIF',
        level: 'medium',
        prompt: 'For each job title with at least 50 postings, return the title, total postings, postings with a disclosed yearly salary, and the percentage of postings with a disclosed yearly salary. Guard the division so a zero denominator returns NULL instead of an error. Round the percentage to one decimal place and order by postings descending.',
        hint: 'COUNT(salary_year_avg) counts only non-NULL salaries. Divide 100.0 times that count by NULLIF(COUNT(*), 0).',
        answer: `SELECT
    job_title_short,
    COUNT(*) AS postings,
    COUNT(salary_year_avg) AS salary_disclosed,
    ROUND(
        100.0 * COUNT(salary_year_avg) / NULLIF(COUNT(*), 0),
        1
    ) AS salary_disclosed_pct
FROM job_postings_fact
GROUP BY job_title_short
HAVING COUNT(*) >= 50
ORDER BY postings DESC;`,
        explain: '`COUNT(salary_year_avg)` ignores NULLs, so it counts only postings with a disclosed yearly salary. `NULLIF(COUNT(*), 0)` would turn a zero total into NULL and make the ratio NULL rather than raising a division error. The HAVING clause keeps titles with at least 50 postings, which avoids unstable percentages from tiny groups.'
      },
      {
        id: '1.29.5',
        title: 'Cleaning and Classifying Postings with Text and NULL Functions',
        level: 'hard',
        prompt: 'Create one row per posting for roles whose short title starts with "Data". Return `job_id`, a cleaned `title_label` that replaces "Senior " with "Sr. " and trims spaces, a `location_label` built from `job_location` and `job_country` with " | " separators and skipping NULL or blank parts, a `work_mode` of "Remote" or "On-site / hybrid", and a `salary_band` using COALESCE so missing yearly salary becomes "Not disclosed". Order by job_id and return 25 rows.',
        hint: 'Use a CTE for the cleaned fields, then a second SELECT for the CASE labels. CONCAT_WS handles separators; NULLIF(TRIM(...), \'\') handles blanks.',
        answer: `WITH cleaned AS (
    SELECT
        job_id,
        TRIM(REPLACE(job_title_short, 'Senior ', 'Sr. ')) AS title_label,
        COALESCE(
            CONCAT_WS(
                ' | ',
                NULLIF(TRIM(job_location), ''),
                NULLIF(TRIM(job_country), '')
            ),
            'Unknown location'
        ) AS location_label,
        job_work_from_home,
        salary_year_avg
    FROM job_postings_fact
    WHERE job_title_short LIKE 'Data%'
)
SELECT
    job_id,
    title_label,
    location_label,
    CASE WHEN job_work_from_home THEN 'Remote' ELSE 'On-site / hybrid' END AS work_mode,
            COALESCE(
        CASE
            WHEN salary_year_avg < 100000 THEN 'Under 100K'
            WHEN salary_year_avg < 150000 THEN '100K to under 150K'
            WHEN salary_year_avg >= 150000 THEN '150K or more'
        END,
        'Not disclosed'
    ) AS salary_band
FROM cleaned
ORDER BY job_id
LIMIT 25;`,
        explain: 'The CTE cleans text once and gives each derived value a name. `CONCAT_WS` skips NULL parts, `NULLIF(TRIM(...), \'\')` also skips blank strings, and `COALESCE` supplies a label when both location parts are missing. In the salary band, the CASE has no ELSE, so a NULL salary returns NULL and `COALESCE` turns it into "Not disclosed". Filtering `LIKE \'Data%\'` includes Data Analyst, Data Engineer, and Data Scientist short titles but excludes titles that merely contain "Data" later.'
      },
      {
        id: '1.29.6',
        title: 'Classifying Remote vs On-site Postings',
        level: 'medium',
        prompt: 'For remote-flagged or location-based classification, return one row per posting for Data Engineer roles with a non-NULL location. Set `work_mode` to "Remote" when `job_work_from_home` is TRUE or `job_location = \'Anywhere\'`; otherwise set it to "On-site / hybrid". Also return a `reason` column: "Flag is true" when the Boolean flag is true, "Anywhere location" when only the location says Anywhere, and "Neither signal" otherwise. Return 20 rows ordered by job_id.',
        hint: 'Use searched CASE for work_mode and another searched CASE for reason. Check the Boolean flag before the location signal in the reason column.',
        answer: `SELECT
    job_id,
    job_title_short,
    job_location,
    job_work_from_home,
    CASE
        WHEN job_work_from_home = TRUE
          OR job_location = 'Anywhere' THEN 'Remote'
        ELSE 'On-site / hybrid'
    END AS work_mode,
    CASE
        WHEN job_work_from_home = TRUE THEN 'Flag is true'
        WHEN job_location = 'Anywhere' THEN 'Anywhere location'
        ELSE 'Neither signal'
    END AS reason
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_location IS NOT NULL
ORDER BY job_id
LIMIT 20;`,
        explain: 'The first CASE combines two remote signals with OR, so either one is enough to label a posting Remote. The second CASE separates them: it checks the Boolean flag first, then the location text, so a posting with both signals is reported as "Flag is true". Comparing the Boolean directly (`job_work_from_home = TRUE`) is portable, and filtering out NULL locations avoids ambiguous text comparisons.'
      }
    ]
  }
];
