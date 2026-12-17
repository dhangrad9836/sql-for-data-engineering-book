import type { Chapter } from './types';

export const productionAChapters: Chapter[] = [
  {
    id: '1.20',
    part: 'production',
    number: '1.20',
    title: 'Data Types',
    subtitle: 'Give every value a well-defined kind',
    minutes: 17,
    lead: "A column's data type decides which operations make sense, how values compare, and what a query returns. Production SQL begins with choosing types on purpose and converting them explicitly when the source data does not match.",
    objectives: [
      'Name the common DuckDB data types and the values each one stores.',
      'Inspect column types with DESCRIBE, duckdb_columns(), and information_schema.',
      'Convert values with CAST and the :: shorthand, and parse risky text with TRY_CAST.',
      'Recognize when an implicit conversion hides a data-quality problem.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min', kind: 'video' },
      { title: 'Data Types Intro', length: '2 mins', kind: 'video' },
      { title: 'Common Data Types', length: '4 mins', kind: 'video' },
      { title: 'Check Column Data Type', length: '2 mins', kind: 'video' },
      { title: 'CAST Operator', length: '8 mins', kind: 'video' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'A **data type** is a contract between a column and every query that reads it. If `salary_year_avg` is numeric, the database can add, average, and sort it. If the same column were stored as text, `ORDER BY` would sort it alphabetically and `AVG` would fail. Types are therefore part of the design, not an afterthought.',
      },
      { kind: 'h', text: 'The common types' },
      {
        kind: 'table',
        headers: ['Type family', 'DuckDB type', 'Typical use'],
        rows: [
          ['Text', 'VARCHAR (aliases: TEXT, STRING)', 'Names, titles, locations, status labels'],
          ['Whole number', 'INTEGER, BIGINT, SMALLINT', 'IDs, counts, priority levels'],
          ['Approximate decimal', 'DOUBLE, FLOAT', 'Averages and measurements where tiny rounding differences are acceptable'],
          ['Exact decimal', 'DECIMAL(precision, scale)', 'Money and other values where exact rounding matters'],
          ['Truth value', 'BOOLEAN', 'Flags such as job_work_from_home'],
          ['Date and time', 'DATE, TIMESTAMP, TIMESTAMPTZ', 'Posting dates, application timestamps, time-zone-aware events'],
          ['Composite', 'LIST, STRUCT, MAP', 'Arrays, records, and key-value pairs introduced in chapter 1.31'],
        ],
        caption: 'Common DuckDB data types. PostgreSQL and SQL Server use several different type names.',
      },
      {
        kind: 'p',
        text: 'DuckDB is generous with implicit conversions. It will often add a number to a numeric string or compare a date with a timestamp without complaint. That convenience is useful at the query prompt, but a pipeline should not depend on it. If the source says a value is text and the business meaning is a number, convert it once, in a visible place, and check what happens to bad values.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Types in a small expression',
        code: "SELECT\n    42 AS whole_number,\n    42.50::DECIMAL(10, 2) AS exact_money,\n    TRUE AS is_remote,\n    DATE '2025-03-14' AS posting_date,\n    TIMESTAMP '2025-03-14 09:30:00' AS loaded_at,\n    ['sql', 'python'] AS skills_list,\n    {'name': 'Ada', 'level': 2} AS analyst;",
        caption: 'Every literal has a type. DuckDB also supports list and struct literals.',
      },
      { kind: 'h', text: 'Inspecting a schema' },
      {
        kind: 'p',
        text: 'Before writing a transformation, look at the types the table actually has. `DESCRIBE` gives a quick list. The `duckdb_columns()` table function adds metadata such as whether a column is nullable. The standard `information_schema.columns` view is more portable and is the one you will meet again when working with other databases.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Three ways to inspect columns',
        code: "-- Fast look at the table\nDESCRIBE job_postings_fact;\n\n-- Detailed metadata, including nullability\nSELECT column_name, data_type, is_nullable, column_default\nFROM duckdb_columns()\nWHERE table_name = 'job_postings_fact'\nORDER BY column_index;\n\n-- Standard SQL view\nSELECT column_name, data_type, is_nullable\nFROM information_schema.columns\nWHERE table_name = 'job_postings_fact'\n  AND table_schema = 'main'\nORDER BY ordinal_position;",
        caption: 'Use DESCRIBE while exploring and information_schema when code must work on other engines.',
      },
      {
        kind: 'note',
        variant: 'note',
        title: 'Read types before you compare',
        text: 'If a date column is stored as text, a filter such as `job_posted_date >= DATE \'2024-01-01\'` may force a conversion on every row. Convert the column once in a staging model, then write filters against a real DATE or TIMESTAMP column.',
      },
      { kind: 'h', text: 'CAST and its shorthand' },
      {
        kind: 'p',
        text: '`CAST(expression AS type)` converts a value from one type to another. DuckDB also accepts the compact PostgreSQL-style shorthand `expression::type`. Both are explicit casts. An explicit cast says to the reader, "I know the stored type differs from the type I need here."',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Explicit conversions',
        code: "SELECT\n    CAST('42' AS INTEGER) AS answer,\n    '42'::INTEGER AS answer_short,\n    CAST(3.14159 AS DECIMAL(5, 2)) AS rounded_money,\n    CAST(TRUE AS INTEGER) AS flag_as_integer,\n    CAST(salary_year_avg AS DECIMAL(12, 2)) AS exact_salary,\n    salary_hour_avg * 40 * 52 AS annualized_estimate\nFROM job_postings_fact\nWHERE job_title_short = 'Data Engineer'\nLIMIT 5;",
        caption: 'The cast applies to one expression, not to the whole SELECT list.',
      },
      {
        kind: 'p',
        text: 'A regular `CAST` raises an error when a value cannot be converted: `CAST(\'not a number\' AS INTEGER)` stops the query. That strictness is valuable in a pipeline. `TRY_CAST` returns `NULL` instead of failing, which is useful when auditing dirty source data. It does not repair the value, so always count the new `NULL`s before trusting the result.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Audit before a strict cast',
        code: "WITH raw AS (\n    SELECT '120000' AS salary_text\n    UNION ALL SELECT '95000.50'\n    UNION ALL SELECT 'negotiable'\n)\nSELECT\n    salary_text,\n    TRY_CAST(salary_text AS DOUBLE) AS parsed_salary,\n    TRY_CAST(salary_text AS DOUBLE) IS NULL AS failed_parse\nFROM raw;",
        caption: 'TRY_CAST exposes unparseable values as NULL so you can inspect them.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Casting is not cleaning',
        text: 'A successful cast does not mean a value is correct. `CAST(\'0\' AS INTEGER)` succeeds, and so does a salary of `0`. Validate ranges, dates, and business rules after the cast.',
      },
      { kind: 'h', text: 'Types shape a pipeline' },
      {
        kind: 'p',
        text: 'In the course dataset, `salary_rate` records whether a posting reports a yearly or hourly rate. `salary_year_avg` and `salary_hour_avg` are separate columns because a yearly salary and an hourly rate are not directly comparable. A careful model preserves that distinction, casts the chosen salary measure once, and exposes a documented conversion only when a question asks for it. Making the unit explicit prevents an accidental average that mixes dollars per year with dollars per hour.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Key idea',
        text: 'Choose the narrowest type that expresses the meaning. Convert at the boundary where data enters. Validate after converting.',
      },
    ],
    terms: [
      { term: 'Data type', definition: 'The rule that defines which values a column can hold and which operations are valid on them.' },
      { term: 'Explicit cast', definition: 'A conversion written by the query author with CAST or ::.' },
      { term: 'Implicit conversion', definition: 'A conversion the database performs automatically when types differ.' },
      { term: 'TRY_CAST', definition: 'A conversion that returns NULL when the input cannot be parsed instead of raising an error.' },
    ],
    takeaways: [
      'Types determine which operations are valid and how values sort and compare.',
      'Use DESCRIBE, duckdb_columns(), and information_schema.columns to inspect a schema before transforming it.',
      'Prefer explicit casts at data boundaries and validate values after conversion.',
      'Keep yearly and hourly salary measures separate until a documented conversion makes them comparable.',
    ],
    problems: [
      {
        id: '1.20.1',
        title: "New Year's Eve Job Postings",
        level: 'easy',
        prompt: "Return `job_id`, `job_title_short`, and `job_posted_date` for every posting made on December 31, 2023. Use a timestamp range instead of casting the column to a date.",
        hint: 'A half-open range starts at midnight on December 31 and stops just before midnight on January 1, 2024.',
        answer: "SELECT\n    job_id,\n    job_title_short,\n    job_posted_date\nFROM job_postings_fact\nWHERE job_posted_date >= TIMESTAMP '2023-12-31 00:00:00'\n  AND job_posted_date < TIMESTAMP '2024-01-01 00:00:00'\nORDER BY job_posted_date;",
        explain: 'The two comparisons describe one day without applying a function to `job_posted_date`. The upper bound is exclusive, so a posting at exactly midnight on January 1 is not included, and the index on the timestamp column can still be used.',
      },
      {
        id: '1.20.2',
        title: 'Degree Mention Boolean to Integer',
        level: 'medium',
        prompt: "Convert `job_no_degree_mention` from BOOLEAN to an INTEGER flag named `no_degree_flag` for the first 20 postings ordered by `job_id`. Return `job_id`, `job_title_short`, the original boolean, and the integer flag.",
        hint: 'In DuckDB, TRUE casts to 1 and FALSE casts to 0.',
        answer: "SELECT\n    job_id,\n    job_title_short,\n    job_no_degree_mention,\n    CAST(job_no_degree_mention AS INTEGER) AS no_degree_flag\nFROM job_postings_fact\nORDER BY job_id\nLIMIT 20;",
        explain: '`CAST(boolean AS INTEGER)` turns TRUE into 1 and FALSE into 0, which is convenient for later sums and averages. Keeping the original column beside it makes the conversion easy to verify.',
      },
      {
        id: '1.20.3',
        title: 'Annualizing US Hourly Salaries',
        level: 'medium',
        prompt: "For United States postings that report an hourly salary, estimate a yearly salary as hourly pay times 40 hours per week times 52 weeks. Return `job_id`, `job_title_short`, `salary_hour_avg`, and `annualized_salary` rounded to two decimals. Sort from highest to lowest and show 20 rows.",
        hint: 'Filter on `job_country` and on a non-NULL `salary_hour_avg` before multiplying.',
        answer: "SELECT\n    job_id,\n    job_title_short,\n    salary_hour_avg,\n    ROUND(salary_hour_avg * 40 * 52, 2) AS annualized_salary\nFROM job_postings_fact\nWHERE job_country = 'United States'\n  AND salary_hour_avg IS NOT NULL\nORDER BY annualized_salary DESC\nLIMIT 20;",
        explain: 'Multiplying an hourly rate by 2,080 hours makes the unit yearly and keeps the result numeric. The answer is an estimate: it assumes full-time work for all 52 weeks, so report the assumption with the result.',
      },
      {
        id: '1.20.4',
        title: 'Generating Compound Date Keys',
        level: 'medium',
        prompt: "From postings in 2024, create two text keys: `year_month_key` in the form '2024-03' and `year_quarter_key` in the form '2024-Q1'. Return the distinct keys sorted in calendar order.",
        hint: '`STRFTIME` formats a date as text; `EXTRACT(quarter FROM ...)` returns 1 through 4.',
        answer: "SELECT DISTINCT\n    STRFTIME(job_posted_date, '%Y-%m') AS year_month_key,\n    STRFTIME(job_posted_date, '%Y') || '-Q' ||\n        CAST(EXTRACT(quarter FROM job_posted_date) AS INTEGER) AS year_quarter_key\nFROM job_postings_fact\nWHERE job_posted_date >= TIMESTAMP '2024-01-01 00:00:00'\n  AND job_posted_date < TIMESTAMP '2025-01-01 00:00:00'\nORDER BY year_month_key;",
        explain: 'Both keys are built from the real timestamp instead of slicing text. The zero-padded month from `%Y-%m` sorts correctly as text, and concatenation changes the numeric quarter into a label.',
      },
      {
        id: '1.20.5',
        title: 'Calculating WFH Adjusted Salary',
        level: 'hard',
        prompt: "Estimate the effective value of remote work. For Data Engineer postings with a yearly salary, add 8% to remote salaries and leave on-site salaries unchanged. Return `job_id`, `job_title_short`, `job_work_from_home`, `salary_year_avg`, and `wfh_adjusted_salary` rounded to the nearest dollar. Order by adjusted salary descending and return 25 rows.",
        hint: 'A searched CASE expression can use the boolean column directly. Cast the multiplier to DOUBLE so the arithmetic is not integer division.',
        answer: "SELECT\n    job_id,\n    job_title_short,\n    job_work_from_home,\n    salary_year_avg,\n    ROUND(\n        salary_year_avg * CASE WHEN job_work_from_home THEN 1.08 ELSE 1.00 END,\n        0\n    ) AS wfh_adjusted_salary\nFROM job_postings_fact\nWHERE job_title_short = 'Data Engineer'\n  AND salary_year_avg IS NOT NULL\nORDER BY wfh_adjusted_salary DESC\nLIMIT 25;",
        explain: 'The CASE returns a DOUBLE multiplier, so remote salaries increase by 8% and on-site salaries keep their original value. This is an analytical assumption, not a fact in the data; state it whenever the result is shared.',
      },
    ],
  },
  {
    id: '1.21',
    part: 'production',
    number: '1.21',
    title: 'DDL & DML - Pt. 1',
    subtitle: 'Create the structures that hold the data',
    minutes: 38,
    lead: 'Queries read data. Data definition language (DDL) creates and changes the containers, while data manipulation language (DML) fills and edits them. This chapter builds a small recruitment database from an empty session and changes its shape as requirements arrive.',
    objectives: [
      'Distinguish DDL statements from DML statements.',
      'Create databases, schemas, and tables, and remove them safely.',
      'Insert, update, rename, and drop columns with DuckDB syntax.',
      'Change data across schemas and verify the final structure.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '2 mins', kind: 'video' },
      { title: 'DDL vs. DML Intro', length: '4 mins', kind: 'video' },
      { title: 'CREATE / DROP DATABASE', length: '4 mins', kind: 'video' },
      { title: 'CREATE / DROP SCHEMA', length: '4 mins', kind: 'video' },
      { title: 'CREATE / DROP TABLE', length: '9 mins', kind: 'video' },
      { title: 'INSERT INTO', length: '5 mins', kind: 'video' },
      { title: 'ALTER TABLE - ADD / DROP COLUMN', length: '2 mins', kind: 'video' },
      { title: 'UPDATE', length: '2 mins', kind: 'video' },
      { title: 'ALTER TABLE - RENAME TABLE & RENAME/ALTER COLUMN', length: '6 mins', kind: 'video' },
      { title: 'Lesson Problem Note', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text: '**DDL** (data definition language) changes the catalog: databases, schemas, tables, views, columns, and constraints. **DML** (data manipulation language) changes the rows inside those objects. `CREATE TABLE` is DDL. `INSERT`, `UPDATE`, and `DELETE` are DML. The split matters because DDL often needs different permissions and can invalidate queries that depended on the old shape.',
      },
      {
        kind: 'quote',
        text: 'Model the shape first. Then load the rows. Then change the shape only when the requirements change.',
        source: 'A practical rule for every schema migration',
      },
      { kind: 'h', text: 'Databases and schemas in DuckDB' },
      {
        kind: 'p',
        text: 'A DuckDB database is a catalog that contains schemas, and a schema is a namespace that contains tables. The default schema is `main`. In PostgreSQL you would run `CREATE DATABASE company_jobs`; in DuckDB you create a catalog by attaching a file or an in-memory database. This is the main syntax difference in this lesson.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Create and switch to a scratch database',
        code: "-- DuckDB creates an in-memory catalog with ATTACH\nATTACH ':memory:' AS company_jobs;\nUSE company_jobs;\n\n-- A schema groups related objects\nCREATE SCHEMA recruitment;\nCREATE SCHEMA internal;\n\n-- Verify the schemas\nSELECT schema_name\nFROM duckdb_schemas()\nWHERE database_name = 'company_jobs'\nORDER BY schema_name;",
        caption: 'In PostgreSQL the first two statements would be CREATE DATABASE company_jobs; then \\c company_jobs.',
      },
      {
        kind: 'p',
        text: 'Removal follows the same hierarchy. `DROP TABLE` removes a table. `DROP SCHEMA ... CASCADE` removes a schema and every object inside it. `DROP DATABASE` in PostgreSQL removes the whole catalog, whereas DuckDB uses `DETACH company_jobs` to close and remove an attached catalog from the session. Because these actions destroy data, write `IF EXISTS` when a script must be rerunnable and use CASCADE only when you truly mean "remove everything inside."',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Dropping is not reversible',
        text: 'There is no undo for a committed `DROP`. During practice, work in a scratch database. In production, check the object name and schema, and take a backup before a destructive DDL statement.',
      },
      { kind: 'h', text: 'Building the applications table' },
      {
        kind: 'p',
        text: 'Our running example is a recruitment fact table. Each row is one application. The key identifies the application, foreign-style columns point to a job and a candidate, a status records the current stage, and a timestamp records when the application arrived. Start with the columns that are known at intake and add the rest in later steps.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Create the fact table and load rows',
        code: "CREATE TABLE recruitment.applications_fact (\n    application_id INTEGER PRIMARY KEY,\n    job_id INTEGER,\n    candidate_id INTEGER,\n    application_status VARCHAR,\n    applied_at TIMESTAMP\n);\n\nINSERT INTO recruitment.applications_fact\n    (application_id, job_id, candidate_id, application_status, applied_at)\nVALUES\n    (1, 101, 501, 'Applied',      TIMESTAMP '2025-01-06 09:30:00'),\n    (2, 102, 502, 'Screening',    TIMESTAMP '2025-01-07 14:15:00'),\n    (3, 101, 503, 'Applied',      TIMESTAMP '2025-01-08 08:45:00'),\n    (4, 103, 504, 'Rejected',     TIMESTAMP '2025-01-09 16:20:00'),\n    (5, 102, 505, 'Offer',        TIMESTAMP '2025-01-10 11:05:00');",
        caption: 'A primary key stops duplicate application_id values before they enter the table.',
      },
      { kind: 'h', text: 'Changing a table after it exists' },
      {
        kind: 'p',
        text: 'Requirements rarely stay fixed. A recruiter wants a follow-up date, then wants it stored without a time component, then wants a clearer column name. `ALTER TABLE` handles each change in place. The statements below should be read in order because each one depends on the previous shape.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Add, retype, and rename a column',
        code: "-- 1. Add a timestamp column\nALTER TABLE recruitment.applications_fact\n    ADD COLUMN follow_up_timestamp TIMESTAMP;\n\n-- 2. Populate it from the existing applied_at value\nUPDATE recruitment.applications_fact\nSET follow_up_timestamp = applied_at + INTERVAL 7 DAY;\n\n-- 3. A follow-up is a calendar event, so store only the date\nALTER TABLE recruitment.applications_fact\n    ALTER COLUMN follow_up_timestamp TYPE DATE;\n\n-- 4. Give the column a name that matches its type and meaning\nALTER TABLE recruitment.applications_fact\n    RENAME COLUMN follow_up_timestamp TO follow_up_date;",
        caption: 'DuckDB can cast TIMESTAMP to DATE automatically in step 3. In stricter engines, add USING CAST(follow_up_timestamp AS DATE).',
      },
      {
        kind: 'p',
        text: '`UPDATE` changes rows that already exist. Without a `WHERE` clause it changes every row, which is occasionally what you want and often a mistake. A safe habit is to run the same predicate as a `SELECT` first, check the row count, and only then write the `UPDATE`. DuckDB supports updating from another table with `UPDATE ... SET ... FROM ... WHERE ...`, which makes cross-schema fixes possible in one statement.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Update rows using another schema',
        code: "-- Assume internal.candidate_reviews has application_id, decision, next_contact_date\nUPDATE recruitment.applications_fact AS a\nSET follow_up_date = r.next_contact_date\nFROM internal.candidate_reviews AS r\nWHERE a.application_id = r.application_id\n  AND r.decision = 'Advance';",
        caption: 'The FROM clause adds a second table to UPDATE. The WHERE clause is the join condition; leave it out and you create a cross join.',
      },
      { kind: 'h', text: 'Renaming tables and cleaning up columns' },
      {
        kind: 'p',
        text: 'Table names are part of the interface too. Renaming a staging table to a clearer internal name is cheap while it is small. Removing obsolete columns with `ALTER TABLE ... DROP COLUMN` keeps the fact table narrow. Before any cleanup, inspect the table with `DESCRIBE`; after it, inspect again and query a few rows. DDL is only finished when the catalog and the data both look right.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Rename, clean up, and verify',
        code: "ALTER TABLE internal.candidate_flags\n    RENAME TO internal_candidate_flags;\n\nALTER TABLE recruitment.applications_fact\n    DROP COLUMN IF EXISTS internal_candidate;\n\nDESCRIBE recruitment.applications_fact;\nSELECT * FROM recruitment.applications_fact LIMIT 5;",
        caption: 'IF EXISTS makes the cleanup safe to rerun when the column may already be gone.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'The migration mindset',
        text: 'Every `ALTER TABLE` is a small migration. Know the before shape, the after shape, and how existing rows are affected. Test in a scratch schema before running it on data you care about.',
      },
    ],
    terms: [
      { term: 'DDL', definition: 'Data definition language: statements such as CREATE, ALTER, and DROP that change database objects.' },
      { term: 'DML', definition: 'Data manipulation language: statements such as INSERT, UPDATE, and DELETE that change rows.' },
      { term: 'Schema', definition: 'A namespace inside a database that groups tables, views, and other objects.' },
      { term: 'Primary key', definition: 'A column or set of columns that uniquely identifies each row in a table.' },
      { term: 'Migration', definition: 'A controlled change to the structure of an existing database object.' },
    ],
    takeaways: [
      'DDL changes objects; DML changes rows. DuckDB attaches databases instead of running CREATE DATABASE.',
      'Use IF EXISTS for rerunnable scripts and CASCADE only when you mean to remove contained objects too.',
      'Add, retype, rename, and drop columns with ALTER TABLE, and check the shape afterward.',
      'An UPDATE with a FROM clause can change rows using data stored in another schema.',
    ],
    practiceNote: 'The course adds a note that these exercises intentionally chain together. If you skip an early step, a later ALTER or UPDATE may fail because the expected column or table is missing.',
    problems: [
      {
        id: '1.21.1',
        title: 'Creating a Temporary Database',
        level: 'easy',
        prompt: 'Create an in-memory DuckDB database called `company_jobs` and switch to it.',
        hint: 'DuckDB uses ATTACH to add a catalog and USE to select it.',
        answer: "ATTACH ':memory:' AS company_jobs;\nUSE company_jobs;",
        explain: 'An in-memory database lasts for the session, which makes it a safe scratch space. In PostgreSQL the equivalent is `CREATE DATABASE company_jobs;` followed by a connection to that database.',
      },
      {
        id: '1.21.2',
        title: 'Initializing the Company Jobs Database',
        level: 'easy',
        prompt: 'Create the schemas `recruitment` and `internal` in the `company_jobs` database, then list the schemas in that database.',
        hint: 'Query `duckdb_schemas()` filtered by `database_name`.',
        answer: "CREATE SCHEMA recruitment;\nCREATE SCHEMA internal;\n\nSELECT schema_name\nFROM duckdb_schemas()\nWHERE database_name = 'company_jobs'\nORDER BY schema_name;",
        explain: 'A schema separates the externally used recruitment tables from internal working tables. The verification query reads the catalog, so it confirms the objects exist instead of assuming the statements succeeded.',
      },
      {
        id: '1.21.3',
        title: 'Creating, Dropping, and Verifying Schemas',
        level: 'easy',
        prompt: 'Create a schema named `staging`, create a table `staging.temp_jobs (job_id INTEGER)` inside it, drop the whole staging schema, and verify that no table named `temp_jobs` remains in `company_jobs`.',
        hint: 'CASCADE removes the table together with its schema.',
        answer: "CREATE SCHEMA staging;\nCREATE TABLE staging.temp_jobs (job_id INTEGER);\nDROP SCHEMA staging CASCADE;\n\nSELECT table_name\nFROM duckdb_tables()\nWHERE database_name = 'company_jobs'\n  AND table_name = 'temp_jobs';",
        explain: 'Dropping a non-empty schema without CASCADE fails. With CASCADE, the table is removed too. The final query should return zero rows, which verifies the cleanup.',
      },
      {
        id: '1.21.4',
        title: 'Building Recruitment Application Fact Table',
        level: 'easy',
        prompt: 'Create `recruitment.applications_fact` with columns `application_id` (INTEGER, primary key), `job_id` (INTEGER), `candidate_id` (INTEGER), `application_status` (VARCHAR), and `applied_at` (TIMESTAMP).',
        hint: 'Column constraints follow the column name and type inside CREATE TABLE.',
        answer: "CREATE TABLE recruitment.applications_fact (\n    application_id INTEGER PRIMARY KEY,\n    job_id INTEGER,\n    candidate_id INTEGER,\n    application_status VARCHAR,\n    applied_at TIMESTAMP\n);",
        explain: 'The primary key guarantees that each application appears at most once. The other columns describe the application event: which job, which candidate, its current status, and when it was submitted.',
      },
      {
        id: '1.21.5',
        title: 'Populating Application Fact Records',
        level: 'easy',
        prompt: "Insert these five applications into `recruitment.applications_fact`: (1, 101, 501, 'Applied', 2025-01-06 09:30), (2, 102, 502, 'Screening', 2025-01-07 14:15), (3, 101, 503, 'Applied', 2025-01-08 08:45), (4, 103, 504, 'Rejected', 2025-01-09 16:20), (5, 102, 505, 'Offer', 2025-01-10 11:05). Return the row count.",
        hint: 'List the columns in INSERT INTO and use TIMESTAMP literals for the last value.',
        answer: "INSERT INTO recruitment.applications_fact\n    (application_id, job_id, candidate_id, application_status, applied_at)\nVALUES\n    (1, 101, 501, 'Applied',   TIMESTAMP '2025-01-06 09:30:00'),\n    (2, 102, 502, 'Screening', TIMESTAMP '2025-01-07 14:15:00'),\n    (3, 101, 503, 'Applied',   TIMESTAMP '2025-01-08 08:45:00'),\n    (4, 103, 504, 'Rejected',  TIMESTAMP '2025-01-09 16:20:00'),\n    (5, 102, 505, 'Offer',     TIMESTAMP '2025-01-10 11:05:00');\n\nSELECT COUNT(*) AS application_count\nFROM recruitment.applications_fact;",
        explain: 'One INSERT with five value tuples is a single statement, so either all five rows are added or none are. Naming the target columns protects the statement if the table later gains another column.',
      },
      {
        id: '1.21.6',
        title: 'Adding Application Follow-up Timestamps',
        level: 'easy',
        prompt: 'Add a nullable `follow_up_timestamp` TIMESTAMP column to `recruitment.applications_fact`, then set every row to seven days after its `applied_at` value. Return `application_id` and the new column.',
        hint: 'Use ADD COLUMN, then UPDATE with an interval expression.',
        answer: "ALTER TABLE recruitment.applications_fact\n    ADD COLUMN follow_up_timestamp TIMESTAMP;\n\nUPDATE recruitment.applications_fact\nSET follow_up_timestamp = applied_at + INTERVAL 7 DAY;\n\nSELECT application_id, follow_up_timestamp\nFROM recruitment.applications_fact\nORDER BY application_id;",
        explain: 'ADD COLUMN changes the table shape and fills existing rows with NULL. The UPDATE then computes one consistent follow-up time for every existing application.',
      },
      {
        id: '1.21.7',
        title: 'Updating Follow-up Date Column Type',
        level: 'easy',
        prompt: 'Change `follow_up_timestamp` from TIMESTAMP to DATE so it stores only the calendar day. Verify with DESCRIBE.',
        hint: 'Use ALTER COLUMN ... TYPE DATE.',
        answer: "ALTER TABLE recruitment.applications_fact\n    ALTER COLUMN follow_up_timestamp TYPE DATE;\n\nDESCRIBE recruitment.applications_fact;",
        explain: 'DuckDB casts the existing timestamps to dates, dropping the time portion. Retyping is a structural change, so always inspect the schema afterward and check that no needed precision was lost.',
      },
      {
        id: '1.21.8',
        title: 'Renaming Follow-up Timestamp to Date',
        level: 'easy',
        prompt: 'Rename `follow_up_timestamp` to `follow_up_date` and return the first two applications with both date columns.',
        hint: 'RENAME COLUMN takes the old name and the new name.',
        answer: "ALTER TABLE recruitment.applications_fact\n    RENAME COLUMN follow_up_timestamp TO follow_up_date;\n\nSELECT application_id, applied_at, follow_up_date\nFROM recruitment.applications_fact\nORDER BY application_id\nLIMIT 2;",
        explain: 'Renaming a column does not copy or rewrite the data; it changes the name in the catalog. The name now matches the DATE type and the business meaning.',
      },
      {
        id: '1.21.9',
        title: 'Updating Cross-Schema Application Dates',
        level: 'project',
        prompt: "First create `internal.candidate_reviews` with columns `application_id`, `decision`, and `next_contact_date`, and load the rows (1, 'Advance', DATE '2025-01-14'), (2, 'Hold', DATE '2025-01-20'), and (5, 'Advance', DATE '2025-01-18'). Then, for applications whose review decision is 'Advance', set `recruitment.applications_fact.follow_up_date` to the review's `next_contact_date`. Return the updated applications.",
        hint: 'Create the internal schema if needed, load the sample rows, then use UPDATE with a FROM clause and aliases for both tables.',
        answer: "CREATE SCHEMA IF NOT EXISTS internal;\n\nCREATE OR REPLACE TABLE internal.candidate_reviews (\n    application_id INTEGER,\n    decision VARCHAR,\n    next_contact_date DATE\n);\n\nINSERT INTO internal.candidate_reviews VALUES\n    (1, 'Advance', DATE '2025-01-14'),\n    (2, 'Hold',    DATE '2025-01-20'),\n    (5, 'Advance', DATE '2025-01-18');\n\nUPDATE recruitment.applications_fact AS a\nSET follow_up_date = r.next_contact_date\nFROM internal.candidate_reviews AS r\nWHERE a.application_id = r.application_id\n  AND r.decision = 'Advance';\n\nSELECT a.application_id, a.follow_up_date, r.next_contact_date\nFROM recruitment.applications_fact AS a\nJOIN internal.candidate_reviews AS r ON r.application_id = a.application_id\nWHERE r.decision = 'Advance';",
        explain: 'The setup gives the exercise a small review table in the internal schema. The FROM clause then gives UPDATE access to that second schema. The join condition on application_id and the decision filter are both required; without the join every advancing review would overwrite every application.',
      },
      {
        id: '1.21.10',
        title: 'Updating Internal Candidate Application Status',
        level: 'project',
        prompt: "First create `internal.candidate_flags` with columns `application_id` and `is_internal` BOOLEAN, and load the rows (2, TRUE), (4, FALSE), and (5, TRUE). Then, for flagged internal candidates, set the matching application's status in `recruitment.applications_fact` to 'Internal Review'. Return the affected rows.",
        hint: 'Create and load the flags table, then use UPDATE ... FROM and filter on `is_internal = TRUE`.',
        answer: "CREATE SCHEMA IF NOT EXISTS internal;\n\nCREATE OR REPLACE TABLE internal.candidate_flags (\n    application_id INTEGER,\n    is_internal BOOLEAN\n);\n\nINSERT INTO internal.candidate_flags VALUES\n    (2, TRUE),\n    (4, FALSE),\n    (5, TRUE);\n\nUPDATE recruitment.applications_fact AS a\nSET application_status = 'Internal Review'\nFROM internal.candidate_flags AS f\nWHERE a.application_id = f.application_id\n  AND f.is_internal = TRUE;\n\nSELECT a.application_id, a.application_status\nFROM recruitment.applications_fact AS a\nJOIN internal.candidate_flags AS f ON f.application_id = a.application_id\nWHERE f.is_internal = TRUE;",
        explain: 'The setup creates the internal flags table used by the next exercise. The update reads that flag from the internal schema but writes to the shared recruitment fact. The final select joins the same two tables to confirm which rows received the new status.',
      },
      {
        id: '1.21.11',
        title: 'Renaming and Verifying Internal Tables',
        level: 'project',
        prompt: 'Rename `internal.candidate_flags` to `internal_candidate_flags`, then verify the rename by listing tables in the `internal` schema and describing the renamed table.',
        hint: 'Filter `duckdb_tables()` by schema_name, then run DESCRIBE.',
        answer: "ALTER TABLE internal.candidate_flags\n    RENAME TO internal_candidate_flags;\n\nSELECT table_name\nFROM duckdb_tables()\nWHERE schema_name = 'internal'\nORDER BY table_name;\n\nDESCRIBE internal.internal_candidate_flags;",
        explain: 'ALTER TABLE ... RENAME TO changes only the table name; its schema and columns remain. Querying the catalog and describing the table both verify that the new name resolves.',
      },
      {
        id: '1.21.12',
        title: 'Removing Internal Candidate Fact Column',
        level: 'project',
        prompt: 'A temporary `internal_candidate` column was added to `recruitment.applications_fact` and is no longer needed. Drop it safely, even if a previous run already removed it, then describe the table.',
        hint: 'Use DROP COLUMN IF EXISTS.',
        answer: "ALTER TABLE recruitment.applications_fact\n    DROP COLUMN IF EXISTS internal_candidate;\n\nDESCRIBE recruitment.applications_fact;",
        explain: 'IF EXISTS makes the statement rerunnable in a pipeline. The column disappears from the table, and DESCRIBE confirms the remaining schema.',
      },
      {
        id: '1.21.13',
        title: 'Fact Table Schema Cleanup',
        level: 'easy',
        prompt: 'Finish the cleanup of `recruitment.applications_fact` by removing any leftover `follow_up_timestamp` column, returning its column names and data types, and previewing three rows.',
        hint: 'Combine DROP COLUMN IF EXISTS with DESCRIBE and a LIMIT query.',
        answer: "ALTER TABLE recruitment.applications_fact\n    DROP COLUMN IF EXISTS follow_up_timestamp;\n\nDESCRIBE recruitment.applications_fact;\n\nSELECT *\nFROM recruitment.applications_fact\nORDER BY application_id\nLIMIT 3;",
        explain: 'The cleanup removes only the obsolete name left behind if an earlier rename did not run. Inspecting the schema and data is the final acceptance check for a migration.',
      },
    ],
  },
  {
    id: '1.22',
    part: 'production',
    number: '1.22',
    title: 'DDL & DML - Pt. 2',
    subtitle: 'Derive tables, save views, and remove rows safely',
    minutes: 25,
    lead: 'Production tables are often built from queries rather than typed row by row. This chapter shows how CTAS, views, and temporary tables capture query results, and how DELETE and TRUNCATE remove data while keeping the structure intact.',
    objectives: [
      'Create tables from query results with CREATE TABLE AS SELECT.',
      'Decide when to use a view, a temporary table, or a physical table.',
      'Delete selected rows with DELETE and remove all rows with TRUNCATE.',
      'Design archive and staging steps that can be rerun safely.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min', kind: 'video' },
      { title: 'DDL & DML - Refresher', length: '3 mins', kind: 'video' },
      { title: 'CTAS - CREATE TABLE AS SELECT', length: '5 mins', kind: 'video' },
      { title: 'CREATE VIEW', length: '5 mins', kind: 'video' },
      { title: 'CREATE TEMP TABLE', length: '4 mins', kind: 'video' },
      { title: 'DELETE', length: '3 mins', kind: 'video' },
      { title: 'TRUNCATE', length: '4 mins', kind: 'video' },
      { title: 'Lesson Problem Note', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'The previous chapter built tables one column and one row at a time. Real pipelines usually start with a query: filter the right rows, aggregate them, then store the result. The statement that stores a query result as a new table is **CTAS**, short for `CREATE TABLE AS SELECT`.',
      },
      { kind: 'h', text: 'CTAS: a query that becomes a table' },
      {
        kind: 'p',
        text: 'CTAS runs the `SELECT`, infers column names and types from its output, and creates a new table filled with the returned rows. It copies data; it does not remember the query. If the source changes later, the new table does not change until you rebuild it.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Create tables from queries',
        code: "CREATE SCHEMA IF NOT EXISTS archive;\nCREATE SCHEMA IF NOT EXISTS analytics;\n\nCREATE OR REPLACE TABLE archive.jobs_uk AS\nSELECT *\nFROM job_postings_fact\nWHERE job_country = 'United Kingdom';\n\nCREATE OR REPLACE TABLE analytics.company_salary_stats AS\nSELECT\n    jpf.company_id,\n    cd.name AS company_name,\n    COUNT(*) AS posting_count,\n    COUNT(jpf.salary_year_avg) AS salary_count,\n    ROUND(AVG(jpf.salary_year_avg), 0) AS avg_yearly_salary,\n    ROUND(MEDIAN(jpf.salary_year_avg), 0) AS median_yearly_salary\nFROM job_postings_fact AS jpf\nLEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id\nWHERE jpf.salary_year_avg IS NOT NULL\nGROUP BY jpf.company_id, cd.name;",
        caption: 'CREATE OR REPLACE TABLE rebuilds the target from scratch on each run, which makes the script idempotent.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Name your columns in the SELECT',
        text: 'CTAS uses the output column names as the new table columns. An expression such as `AVG(salary_year_avg)` gets an awkward generated name unless you add `AS avg_yearly_salary`. Name every calculated column.',
      },
      { kind: 'h', text: 'Views store a question, not an answer' },
      {
        kind: 'p',
        text: 'A **view** is a saved query with a name. It stores the SQL definition, not the rows. Every time you query the view, the database runs the underlying query against the current base tables. Views are excellent for hiding repetitive joins and giving business users a stable, well-named interface. They are a poor choice when the query is expensive and called often, or when the underlying schema changes without warning.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A reusable view of cloud-skilled data engineering roles',
        code: "CREATE OR REPLACE VIEW analytics.cloud_de_jobs AS\nSELECT DISTINCT\n    jpf.job_id,\n    jpf.job_title_short,\n    jpf.job_location,\n    jpf.job_work_from_home,\n    jpf.salary_year_avg,\n    sd.skills AS cloud_skill\nFROM job_postings_fact AS jpf\nINNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id\nINNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id\nWHERE jpf.job_title_short = 'Data Engineer'\n  AND LOWER(sd.type) = 'cloud';\n\nSELECT cloud_skill, COUNT(DISTINCT job_id) AS posting_count\nFROM analytics.cloud_de_jobs\nGROUP BY cloud_skill\nORDER BY posting_count DESC;",
        caption: 'The view centralizes the three-table join. Queries against it stay short and consistent.',
      },
      {
        kind: 'table',
        headers: ['Object', 'Stores', 'Freshness', 'Best for'],
        rows: [
          ['Table', 'Rows on disk', 'Changes only when written', 'Reusable data, expensive aggregates, stable snapshots'],
          ['View', 'A query definition', 'Always reflects base tables', 'Reusable joins, curated interfaces, light transformations'],
          ['Temporary table', 'Rows for the session', 'Disappears when the session ends', 'Intermediate steps inside one script'],
        ],
        caption: 'Three ways to package a query result.',
      },
      { kind: 'h', text: 'Temporary tables for intermediate work' },
      {
        kind: 'p',
        text: 'A temporary table exists only for the current connection and is invisible to other sessions. It is ideal for a multi-step transformation where an intermediate result is used more than once. Because it vanishes automatically, a temp table cannot become a permanent part of the warehouse, but it also cannot leak state into tomorrow\'s run.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Stage before a destructive change',
        code: "CREATE OR REPLACE TEMP TABLE postings_2023 AS\nSELECT *\nFROM job_postings_fact\nWHERE EXTRACT(year FROM job_posted_date) = 2023;\n\nSELECT COUNT(*) AS staged_rows FROM postings_2023;",
        caption: 'A temp staging table gives you a reusable snapshot before any DELETE or TRUNCATE.',
      },
      { kind: 'h', text: 'DELETE versus TRUNCATE' },
      {
        kind: 'p',
        text: '`DELETE FROM table WHERE ...` removes the rows that match a condition and leaves the rest. It is DML. `TRUNCATE TABLE table` removes every row and keeps the table definition; it is a fast, table-level operation. Use DELETE when the question is "which rows should go?" and TRUNCATE when the answer is "everything, and I am about to reload." Neither statement removes the table itself: that is `DROP TABLE`.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Two ways to remove rows',
        code: "-- Remove only rows that fail a business rule\nDELETE FROM analytics.company_salary_stats\nWHERE posting_count < 5;\n\n-- Empty a staging table before a fresh load\nTRUNCATE TABLE analytics.company_salary_stats;\n\n-- Remove the table definition itself\nDROP TABLE IF EXISTS archive.jobs_uk;",
        caption: 'DELETE is selective and row-level; TRUNCATE is wholesale and keeps the table; DROP removes the object.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Think before you DELETE from a shared table',
        text: 'A `DELETE FROM job_postings_fact WHERE ...` changes the source of truth for every user. In practice, archive the rows first, verify the staged count, and wrap the delete and reload in a transaction. On the course dataset, do destructive work only in your own copy.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Refresher',
        text: 'CTAS creates a physical table from a query. A view saves the query itself. A temp table holds session-only rows. DELETE removes selected rows, TRUNCATE removes all rows, and DROP removes the table.',
      },
    ],
    terms: [
      { term: 'CTAS', definition: 'CREATE TABLE AS SELECT: creates a table and fills it with the rows returned by a query.' },
      { term: 'View', definition: 'A named query that reads base tables each time it is used.' },
      { term: 'Temporary table', definition: 'A table that exists only for the current database session.' },
      { term: 'TRUNCATE', definition: 'A statement that deletes every row from a table while keeping the table definition.' },
      { term: 'Idempotent script', definition: 'A script that can run again without changing the final result or failing because objects already exist.' },
    ],
    takeaways: [
      'CTAS turns a SELECT into a saved table; CREATE OR REPLACE makes the rebuild repeatable.',
      'Views store a query and stay current; tables and temp tables store rows.',
      'DELETE removes matching rows, TRUNCATE empties the table, and DROP removes the table.',
      'Archive or stage rows before a destructive change and verify counts before committing.',
    ],
    practiceNote: 'The course notes that these exercises form a sequence. Some later tasks truncate or delete objects built in earlier tasks, so run them in order in a scratch database.',
    problems: [
      {
        id: '1.22.1',
        title: 'Archiving United Kingdom Job Postings',
        level: 'easy',
        prompt: 'Create the schema `archive` if needed, then create `archive.jobs_uk` containing every posting whose `job_country` is United Kingdom. Return the archive row count.',
        hint: 'Use CREATE OR REPLACE TABLE ... AS SELECT.',
        answer: "CREATE SCHEMA IF NOT EXISTS archive;\n\nCREATE OR REPLACE TABLE archive.jobs_uk AS\nSELECT *\nFROM job_postings_fact\nWHERE job_country = 'United Kingdom';\n\nSELECT COUNT(*) AS uk_posting_count\nFROM archive.jobs_uk;",
        explain: 'CTAS copies the matching rows and their types into a stable archive table. Using CREATE OR REPLACE makes the archive job rerunnable without a separate DROP step, and the count verifies that rows arrived.',
      },
      {
        id: '1.22.2',
        title: 'Summarizing Company Salary and Volume',
        level: 'project',
        prompt: 'Build `analytics.company_salary_stats` with one row per company that has at least one yearly salary. Include `company_id`, `company_name`, `posting_count` (all postings with a yearly salary), `salary_count`, `avg_yearly_salary` rounded to whole dollars, and `median_yearly_salary` rounded to whole dollars.',
        hint: 'Join company_dim with a LEFT JOIN, filter NULL salaries, and group by company id and name.',
        answer: "CREATE SCHEMA IF NOT EXISTS analytics;\n\nCREATE OR REPLACE TABLE analytics.company_salary_stats AS\nSELECT\n    jpf.company_id,\n    cd.name AS company_name,\n    COUNT(*) AS posting_count,\n    COUNT(jpf.salary_year_avg) AS salary_count,\n    ROUND(AVG(jpf.salary_year_avg), 0) AS avg_yearly_salary,\n    ROUND(MEDIAN(jpf.salary_year_avg), 0) AS median_yearly_salary\nFROM job_postings_fact AS jpf\nLEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id\nWHERE jpf.salary_year_avg IS NOT NULL\nGROUP BY jpf.company_id, cd.name;",
        explain: 'Filtering before grouping restricts the summary to rows with a yearly salary. AVG describes the typical value when the distribution is symmetric; MEDIAN is less sensitive to a few very high salaries, so showing both gives a fuller picture.',
      },
      {
        id: '1.22.3',
        title: 'Ranking Companies by Remote Volume',
        level: 'easy',
        prompt: 'Return the top 10 companies by number of remote postings. Show `name` and `remote_posting_count`, highest first, using `job_work_from_home = TRUE`.',
        hint: 'Join job_postings_fact to company_dim, filter remote rows, then COUNT and GROUP BY.',
        answer: "SELECT\n    cd.name,\n    COUNT(*) AS remote_posting_count\nFROM job_postings_fact AS jpf\nINNER JOIN company_dim AS cd ON cd.company_id = jpf.company_id\nWHERE jpf.job_work_from_home = TRUE\nGROUP BY cd.name\nORDER BY remote_posting_count DESC, cd.name\nLIMIT 10;",
        explain: 'Each fact row is one posting, so counting rows after filtering to remote postings gives the remote volume. Adding `cd.name` as a tiebreaker makes the top 10 deterministic when counts are equal.',
      },
      {
        id: '1.22.4',
        title: 'Cloud-Skilled Data Engineer Role View',
        level: 'project',
        prompt: "Create or replace a view named `analytics.cloud_de_jobs` that lists distinct Data Engineer postings requiring at least one skill whose type is 'cloud'. Include job_id, job_title_short, job_location, job_work_from_home, salary_year_avg, and the skill name as cloud_skill. Then count distinct jobs per cloud_skill.",
        hint: 'Use DISTINCT because a job can require more than one cloud skill.',
        answer: "CREATE OR REPLACE VIEW analytics.cloud_de_jobs AS\nSELECT DISTINCT\n    jpf.job_id,\n    jpf.job_title_short,\n    jpf.job_location,\n    jpf.job_work_from_home,\n    jpf.salary_year_avg,\n    sd.skills AS cloud_skill\nFROM job_postings_fact AS jpf\nINNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id\nINNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id\nWHERE jpf.job_title_short = 'Data Engineer'\n  AND LOWER(sd.type) = 'cloud';\n\nSELECT cloud_skill, COUNT(DISTINCT job_id) AS posting_count\nFROM analytics.cloud_de_jobs\nGROUP BY cloud_skill\nORDER BY posting_count DESC;",
        explain: 'The view stores the join once, so later queries can ask about cloud-skilled roles without repeating three tables. DISTINCT removes duplicate job-skill rows, and the reporting query aggregates by skill.',
      },
      {
        id: '1.22.5',
        title: 'Counting Data Scientist Skill Frequency',
        level: 'easy',
        prompt: 'For Data Scientist postings, return the 10 most frequent skills with `skills` and `posting_count`. Order from highest to lowest.',
        hint: 'Join the fact table to the bridge table, then to skills_dim, filter job_title_short, and group by skills.',
        answer: "SELECT\n    sd.skills,\n    COUNT(DISTINCT jpf.job_id) AS posting_count\nFROM job_postings_fact AS jpf\nINNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id\nINNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id\nWHERE jpf.job_title_short = 'Data Scientist'\nGROUP BY sd.skills\nORDER BY posting_count DESC, sd.skills\nLIMIT 10;",
        explain: 'Counting distinct job IDs guarantees that each posting contributes at most once per skill, even if the bridge table has an unexpected duplicate. The GROUP BY creates one row per skill.',
      },
      {
        id: '1.22.6',
        title: 'Staging High Volume Hiring Companies',
        level: 'project',
        prompt: 'Create `staging.high_volume_companies` from companies with at least 100 postings. Include `company_id`, `company_name`, and `posting_count`. Then read the staged rows ordered by volume.',
        hint: 'Create the staging schema if it does not exist. Use HAVING COUNT(*) >= 100 after grouping.',
        answer: "CREATE SCHEMA IF NOT EXISTS staging;\n\nCREATE OR REPLACE TABLE staging.high_volume_companies AS\nSELECT\n    jpf.company_id,\n    cd.name AS company_name,\n    COUNT(*) AS posting_count\nFROM job_postings_fact AS jpf\nLEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id\nGROUP BY jpf.company_id, cd.name\nHAVING COUNT(*) >= 100;\n\nSELECT *\nFROM staging.high_volume_companies\nORDER BY posting_count DESC;",
        explain: 'The filter belongs in HAVING because it applies to the grouped count, not to an individual row. The staging table gives later steps a small, reusable list of high-volume employers.',
      },
      {
        id: '1.22.7',
        title: 'Clearing Archive for Fresh Loads',
        level: 'easy',
        prompt: 'Empty `archive.jobs_uk` before a new archive load, keeping the table in place, and verify the row count is zero.',
        hint: 'TRUNCATE removes every row without dropping the table.',
        answer: "TRUNCATE TABLE archive.jobs_uk;\n\nSELECT COUNT(*) AS remaining_rows\nFROM archive.jobs_uk;",
        explain: 'TRUNCATE keeps the schema, so a following CTAS-style reload or INSERT can reuse it. The count confirms the table is empty; it does not verify that the new load succeeded.',
      },
      {
        id: '1.22.8',
        title: 'Clearing Company Salary Stats Table',
        level: 'easy',
        prompt: 'Remove only the companies with fewer than five salary-bearing postings from `analytics.company_salary_stats`, then return the row count.',
        hint: 'Use DELETE with a WHERE predicate on salary_count.',
        answer: "DELETE FROM analytics.company_salary_stats\nWHERE salary_count < 5;\n\nSELECT COUNT(*) AS remaining_companies\nFROM analytics.company_salary_stats;",
        explain: 'DELETE is appropriate here because only some rows should go. Writing the same predicate in a SELECT first is a useful safety check, since a missing WHERE clause would empty the whole table.',
      },
      {
        id: '1.22.9',
        title: 'Staging and Deleting 2023 Postings',
        level: 'easy',
        prompt: 'Work on a scratch copy. Stage the 2023 postings in a temporary table, verify the count, delete their child rows from `skills_job_dim`, then delete the postings from `job_postings_fact`. Use transactions and verify that no 2023 postings remain.',
        hint: 'Use BEGIN, CREATE OR REPLACE TEMP TABLE ... AS SELECT, verify the count, and delete the child rows. Commit, then use a second transaction for the parent delete and the final count check.',
        answer: "BEGIN;\n\nCREATE OR REPLACE TEMP TABLE postings_2023 AS\nSELECT *\nFROM job_postings_fact\nWHERE EXTRACT(year FROM job_posted_date) = 2023;\n\nSELECT COUNT(*) AS staged_2023_rows FROM postings_2023;\n\n-- Remove child rows first: skills_job_dim references job_postings_fact.\nDELETE FROM skills_job_dim\nWHERE job_id IN (SELECT job_id FROM postings_2023);\n\nCOMMIT;\n\nBEGIN;\n\nDELETE FROM job_postings_fact\nWHERE EXTRACT(year FROM job_posted_date) = 2023;\n\nSELECT COUNT(*) AS remaining_2023_rows\nFROM job_postings_fact\nWHERE EXTRACT(year FROM job_posted_date) = 2023;\n\nCOMMIT;",
        explain: 'The temp table preserves the rows before the destructive statements, and the final count confirms that no 2023 postings remain. The bridge rows must go first because their foreign key references each posting. DuckDB checks that constraint as soon as the parent delete runs and does not defer the check to COMMIT, so the child delete must be committed in an earlier transaction; in databases with deferred constraints, both deletes can share one transaction. Never run this against the shared course database.',
      },
      {
        id: '1.22.10',
        title: 'Creating Cleaned Yearly Salary Table',
        level: 'project',
        prompt: "Create `analytics.yearly_salaries` for postings with a yearly salary between $10,000 and $1,000,000. Include job_id, company_id, job_title_short, job_country, job_work_from_home, job_posted_date, and salary_year_avg cast to DECIMAL(12,2). Show the row count and the five highest salaries.",
        hint: 'Use WHERE for the salary range and CAST(... AS DECIMAL(12,2)) in the SELECT list.',
        answer: "CREATE OR REPLACE TABLE analytics.yearly_salaries AS\nSELECT\n    job_id,\n    company_id,\n    job_title_short,\n    job_country,\n    job_work_from_home,\n    job_posted_date,\n    CAST(salary_year_avg AS DECIMAL(12, 2)) AS salary_year_avg\nFROM job_postings_fact\nWHERE salary_year_avg BETWEEN 10000 AND 1000000;\n\nSELECT COUNT(*) AS cleaned_rows FROM analytics.yearly_salaries;\n\nSELECT job_id, job_title_short, salary_year_avg\nFROM analytics.yearly_salaries\nORDER BY salary_year_avg DESC\nLIMIT 5;",
        explain: 'The range filter removes NULLs and implausible outliers at the same time, and the explicit cast fixes the output type for downstream consumers. The bounds are a documented business assumption, so make them easy to change in one place.',
      },
    ],
  },
  {
    id: '1.23',
    part: 'production',
    number: '1.23',
    title: 'Subqueries and CTEs',
    subtitle: 'Build complex questions from small, named parts',
    minutes: 36,
    lead: 'A realistic question often needs an answer from one query before another query can finish. Subqueries place a query inside another statement, and common table expressions (CTEs) give those intermediate steps readable names. Together they turn a tangle of joins into a sequence of ideas.',
    objectives: [
      'Use scalar, list, and correlated subqueries in the right clause.',
      'Write derived tables in FROM and multi-step CTEs with WITH.',
      'Use EXISTS and NOT EXISTS for existence filtering and anti-joins.',
      'Avoid the NULL trap in NOT IN and explain why a CTE improves a query.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min', kind: 'video' },
      { title: 'What are Subqueries & CTEs?', length: '4 mins', kind: 'video' },
      { title: 'Subquery', length: '10 mins', kind: 'video' },
      { title: 'CTEs - Common Table Expressions', length: '9 mins', kind: 'video' },
      { title: 'Final Example - Existence Filtering w/ EXISTS', length: '11 mins', kind: 'video' },
      { title: 'Lesson Problem Note', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'So far, each question has been one `SELECT` block. Many business questions have two layers: "Which Data Engineer postings pay more than the average Data Engineer posting?" The average is itself a query. A **subquery** lets us ask that inner question first and hand its result to the outer query.',
      },
      { kind: 'h', text: 'A query inside a query' },
      {
        kind: 'p',
        text: 'A subquery is a `SELECT` statement wrapped in parentheses and used inside another statement. Where it appears determines what it may return. A scalar subquery, used with a comparison operator, must return one column and at most one row. A list subquery, used with `IN`, returns one column of many rows. A table subquery, used in `FROM`, returns a complete result set and needs an alias.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Scalar subquery: above-average pay',
        code: `SELECT
    job_id,
    job_title_short,
    salary_year_avg
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_work_from_home = TRUE
  AND salary_year_avg > (
      SELECT AVG(salary_year_avg)
      FROM job_postings_fact
      WHERE job_title_short = 'Data Engineer'
        AND job_work_from_home = TRUE
  )
ORDER BY salary_year_avg DESC;`  ,
        caption: 'The inner query returns one average; the outer query compares each posting with it.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Run the inner query first',
        text: 'When a subquery gives an unexpected result, highlight and run the inner `SELECT` by itself. Check that it returns one row for a scalar context, the expected column for `IN`, or the set of keys you expect before debugging the outer query.',
      },
      { kind: 'h', text: 'Subqueries in FROM' },
      {
        kind: 'p',
        text: 'A subquery in `FROM` acts like a temporary table for the duration of the statement. SQL calls it a **derived table**. It must have an alias so the outer query can refer to its columns. Derived tables are useful when you want to filter or join the result of an aggregation, because a `WHERE` clause cannot directly filter an aggregate alias in the same query block.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Derived table: filter after aggregating',
        code: `SELECT
    company_id,
    posting_count
FROM (
    SELECT company_id, COUNT(*) AS posting_count
    FROM job_postings_fact
    GROUP BY company_id
) AS company_counts
WHERE posting_count >= 100
ORDER BY posting_count DESC;`  ,
        caption: 'The inner query computes one count per company. The outer query filters those counts.',
      },
      { kind: 'h', text: 'Common table expressions' },
      {
        kind: 'p',
        text: 'A **common table expression (CTE)** is a named subquery declared before the main `SELECT` with `WITH`. The name exists only for that statement. Unlike a derived table nested in `FROM`, a CTE is written first, so the query can be read from top to bottom in the order the data is prepared. Later CTEs can read earlier CTEs, which makes multi-step transformations much easier to follow.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Chained CTEs: skill demand with salary',
        code: `WITH skill_stats AS (
    SELECT
        sd.skills,
        COUNT(DISTINCT jpf.job_id) AS demand_count,
        ROUND(MEDIAN(jpf.salary_year_avg), 0) AS median_salary
    FROM job_postings_fact AS jpf
    INNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
      AND jpf.job_work_from_home = TRUE
    GROUP BY sd.skills
),
ranked AS (
    SELECT
        skills,
        demand_count,
        median_salary,
        ROW_NUMBER() OVER (ORDER BY demand_count DESC) AS demand_rank
    FROM skill_stats
    WHERE demand_count >= 100
)
SELECT *
FROM ranked
ORDER BY demand_rank
LIMIT 10;`  ,
        caption: 'Each CTE has one job: skill_stats aggregates, ranked adds a row number.',
      },
      {
        kind: 'p',
        text: 'A CTE is not automatically a speed boost. DuckDB may inline it, materialize it, or optimize it together with the main query. Write CTEs for clarity first. Only add an explicit materialization hint after measuring a slow query, and remember that the CTE name cannot be referenced by another statement outside its `WITH` clause.',
      },
      { kind: 'h', text: 'Existence filtering with EXISTS' },
      {
        kind: 'p',
        text: '`EXISTS (subquery)` is true when the subquery returns at least one row. Most `EXISTS` subqueries are **correlated**: they refer to a column from the current outer row, such as `jpf.job_id`. The database can stop as soon as it finds one match, and the outer query never duplicates a row just because several matches exist. That makes `EXISTS` a natural test for "does this posting require Python?" or "does this company have an active posting?"',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Correlated EXISTS',
        code: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    jpf.salary_year_avg
FROM job_postings_fact AS jpf
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.salary_year_avg IS NOT NULL
  AND EXISTS (
      SELECT 1
      FROM skills_job_dim AS sjd
      INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
      WHERE sjd.job_id = jpf.job_id
        AND LOWER(sd.skills) = 'python'
  )
ORDER BY jpf.salary_year_avg DESC
LIMIT 25;`  ,
        caption: 'The inner query tests one job at a time. The outer row appears once, no matter how many matching skill rows exist.',
      },
      {
        kind: 'p',
        text: '`NOT EXISTS` is the anti-join pattern: keep outer rows for which no matching inner row exists. It is the safest way to ask "which skills are missing?" or "which companies have no active postings?" Avoid `NOT IN` with a subquery that can return `NULL`, because `x NOT IN (1, NULL)` evaluates to unknown rather than true, and the query silently returns no rows. `NOT EXISTS` handles that situation correctly.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Anti-join: skills in Data Engineer but not Senior Data Engineer',
        code: `WITH de_skills AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
),
senior_skills AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Senior Data Engineer'
)
SELECT d.skills
FROM de_skills AS d
WHERE NOT EXISTS (
    SELECT 1 FROM senior_skills AS s WHERE s.skills = d.skills
)
ORDER BY d.skills;`  ,
        caption: 'Each CTE produces a clean set of skills; the outer NOT EXISTS keeps only those absent from the second set.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'NOT IN is not the same as NOT EXISTS',
        text: 'If an anti-join returns zero rows and you used `NOT IN`, check whether the subquery returned a `NULL`. Either add `WHERE column IS NOT NULL` inside the subquery or switch to `NOT EXISTS`.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Choosing the tool',
        text: 'Use a scalar subquery for one number, `IN` for a small list of values, a derived table or CTE for a multi-step result, and `EXISTS` when the question is simply whether a match exists. Chapter 1.28 adds `UNION`, `INTERSECT`, and `EXCEPT` for set-level comparisons.',
      },
    ],
    terms: [
      { term: 'Subquery', definition: 'A SELECT statement nested inside another SQL statement.' },
      { term: 'Correlated subquery', definition: 'A subquery that refers to a column from the row being evaluated by the outer query.' },
      { term: 'Derived table', definition: 'A subquery used in the FROM clause as a temporary table; it must have an alias.' },
      { term: 'CTE', definition: 'A named temporary result set declared with WITH at the start of a statement.' },
      { term: 'Anti-join', definition: 'A filtering pattern that keeps rows with no matching row in another table, usually written with NOT EXISTS.' },
    ],
    takeaways: [
      'A subquery must fit its position: one value for a scalar comparison, one column for IN, and a full table with an alias in FROM.',
      'CTEs name each step of a transformation and can refer to earlier CTEs.',
      'EXISTS tests for a match without duplicating outer rows and can stop at the first matching row.',
      'Use NOT EXISTS instead of NOT IN when the inner result may contain NULL.',
    ],
    practiceNote: 'The course adds a note that these problems combine several ideas from the lesson. Read each prompt twice, identify the grain of the outer result, and build the inner step first.',
    problems: [
      {
        id: '1.23.1',
        title: 'Filtering Remote Jobs via Subquery',
        level: 'easy',
        prompt: 'Use a scalar subquery to return remote Data Engineer postings whose yearly salary is above the average yearly salary of all remote Data Engineer postings. Show job_id, job_title_short, and salary_year_avg, highest first.',
        hint: 'Repeat the same filters inside the subquery so its average describes the same population.',
        answer: `SELECT
    job_id,
    job_title_short,
    salary_year_avg
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_work_from_home = TRUE
  AND salary_year_avg > (
      SELECT AVG(salary_year_avg)
      FROM job_postings_fact
      WHERE job_title_short = 'Data Engineer'
        AND job_work_from_home = TRUE
  )
ORDER BY salary_year_avg DESC;`,
        explain: 'The subquery returns a single average for remote Data Engineer salaries. NULL salaries are ignored by AVG and by the comparison, so the outer result contains only postings above that average.',
      },
      {
        id: '1.23.2',
        title: 'Identify Missing Salary Records',
        level: 'easy',
        prompt: 'Return 25 Data Engineer postings that have neither a yearly nor an hourly salary, with job_id, job_title_short, job_location, and job_posted_date. Show the most recent first.',
        hint: 'Both salary columns must be NULL.',
        answer: `SELECT
    job_id,
    job_title_short,
    job_location,
    job_posted_date
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND salary_year_avg IS NULL
  AND salary_hour_avg IS NULL
ORDER BY job_posted_date DESC
LIMIT 25;`,
        explain: '`IS NULL` tests for the absence of a value; `= NULL` never matches. Requiring both salary columns to be NULL identifies postings with no recorded pay at all.',
      },
      {
        id: '1.23.3',
        title: 'Finding Google Jobs via Subquery',
        level: 'project',
        prompt: "Use an IN subquery on company_dim to return Data Engineer postings from companies whose name contains 'Google'. Show job_id, job_title_short, job_location, and salary_year_avg, highest salary first. Put rows with no salary last.",
        hint: 'Use ILIKE for a case-insensitive match and NULLS LAST in ORDER BY.',
        answer: `SELECT
    job_id,
    job_title_short,
    job_location,
    salary_year_avg
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND company_id IN (
      SELECT company_id
      FROM company_dim
      WHERE name ILIKE '%google%'
  )
ORDER BY salary_year_avg DESC NULLS LAST
LIMIT 25;`,
        explain: 'The inner query produces the matching company IDs, and `IN` keeps only postings from those companies. `NULLS LAST` prevents missing salaries from sorting above the highest real numbers, since DuckDB places NULLs first in a descending sort by default.',
      },
      {
        id: '1.23.4',
        title: 'Company Average Salary Comparison',
        level: 'project',
        prompt: 'For companies with at least five postings that report a yearly salary, compare each company\'s average yearly salary with the overall average yearly salary across all such postings. Return company name, salary_count, company_avg_salary, overall_avg_salary, and difference (all money values rounded to whole dollars), highest difference first.',
        hint: 'Build one CTE for qualifying companies and a second single-row CTE for the overall average; combine them with CROSS JOIN.',
        answer: `WITH company_avg AS (
    SELECT
        company_id,
        COUNT(*) AS salary_count,
        AVG(salary_year_avg) AS avg_salary
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
    GROUP BY company_id
    HAVING COUNT(*) >= 5
),
overall AS (
    SELECT AVG(salary_year_avg) AS overall_avg
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    cd.name AS company_name,
    c.salary_count,
    ROUND(c.avg_salary, 0) AS company_avg_salary,
    ROUND(o.overall_avg, 0) AS overall_avg_salary,
    ROUND(c.avg_salary - o.overall_avg, 0) AS difference
FROM company_avg AS c
INNER JOIN company_dim AS cd ON cd.company_id = c.company_id
CROSS JOIN overall AS o
ORDER BY difference DESC;`,
        explain: 'The first CTE applies the five-posting threshold before comparing; the second returns one overall average. CROSS JOIN attaches that single value to every qualifying company so each row can show its gap from the market average.',
      },
      {
        id: '1.23.5',
        title: 'Jobs in Above Average Countries',
        level: 'hard',
        prompt: 'For Data Engineer postings with a yearly salary, find countries with at least 10 such postings whose average salary is above the overall average across all countries. Return up to 50 postings from those countries with job_id, job_country, and salary_year_avg, highest salary first.',
        hint: 'Compute country averages and the global average in separate CTEs, then join the posting table to the qualifying countries.',
        answer: `WITH country_avg AS (
    SELECT
        job_country,
        AVG(salary_year_avg) AS avg_salary
    FROM job_postings_fact
    WHERE job_title_short = 'Data Engineer'
      AND salary_year_avg IS NOT NULL
      AND job_country IS NOT NULL
    GROUP BY job_country
    HAVING COUNT(*) >= 10
),
overall AS (
    SELECT AVG(salary_year_avg) AS overall_avg
    FROM job_postings_fact
    WHERE job_title_short = 'Data Engineer'
      AND salary_year_avg IS NOT NULL
)
SELECT
    jpf.job_id,
    jpf.job_country,
    jpf.salary_year_avg
FROM job_postings_fact AS jpf
INNER JOIN country_avg AS c ON c.job_country = jpf.job_country
CROSS JOIN overall AS o
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.salary_year_avg IS NOT NULL
  AND c.avg_salary > o.overall_avg
ORDER BY jpf.salary_year_avg DESC
LIMIT 50;`,
        explain: 'The join to `country_avg` keeps only countries that clear both the volume threshold and the average threshold. The same filters must appear inside each CTE so the comparison uses the intended population.',
      },
      {
        id: '1.23.6',
        title: 'Programming vs. Database Job Volume',
        level: 'hard',
        prompt: "Among Data Engineer postings, count distinct jobs that require at least one skill of type 'programming' and distinct jobs that require at least one skill of type 'databases'. Return both counts and their difference (programming minus databases) in one row.",
        hint: 'First collapse to one row per job with MAX(CASE WHEN ...) flags, then count the flags with COUNT(*) FILTER (WHERE ...).',
        answer: `WITH per_job AS (
    SELECT
        jpf.job_id,
        MAX(CASE WHEN sd.type = 'programming' THEN 1 ELSE 0 END) AS has_programming,
        MAX(CASE WHEN sd.type = 'databases' THEN 1 ELSE 0 END) AS has_database
    FROM job_postings_fact AS jpf
    INNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
    GROUP BY jpf.job_id
)
SELECT
    COUNT(*) FILTER (WHERE has_programming = 1) AS programming_job_count,
    COUNT(*) FILTER (WHERE has_database = 1) AS database_job_count,
    COUNT(*) FILTER (WHERE has_programming = 1)
      - COUNT(*) FILTER (WHERE has_database = 1) AS difference
FROM per_job;`,
        explain: 'Collapsing to one row per job before counting prevents a posting with three programming skills from being counted three times. The flags also let a job count in both categories when it needs both kinds of skill.',
      },
      {
        id: '1.23.7',
        title: 'Identifying Companies with Active Postings',
        level: 'easy',
        prompt: "Using EXISTS, list company_id and name for companies with at least one remote Data Engineer posting dated on or after January 1, 2024. Sort by company name.",
        hint: 'Correlate the subquery on cd.company_id and put all three posting filters inside it.',
        answer: `SELECT
    cd.company_id,
    cd.name
FROM company_dim AS cd
WHERE EXISTS (
    SELECT 1
    FROM job_postings_fact AS jpf
    WHERE jpf.company_id = cd.company_id
      AND jpf.job_title_short = 'Data Engineer'
      AND jpf.job_work_from_home = TRUE
      AND jpf.job_posted_date >= TIMESTAMP '2024-01-01 00:00:00'
)
ORDER BY cd.name;`,
        explain: 'EXISTS returns one boolean per company, so a company with twenty matching postings still appears once. This is a semi-join: it uses the matching rows only as a yes/no test.',
      },
      {
        id: '1.23.8',
        title: 'Identifying Python-Required Data Engineer Roles',
        level: 'project',
        prompt: "Return the 25 highest-paying Data Engineer postings with a yearly salary that require Python. Use a correlated EXISTS against the skills tables, and return job_id, job_title_short, job_location, job_work_from_home, and salary_year_avg.",
        hint: 'The skills bridge does not store skill names; join it to skills_dim inside the EXISTS subquery and match lowercase python.',
        answer: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    jpf.job_location,
    jpf.job_work_from_home,
    jpf.salary_year_avg
FROM job_postings_fact AS jpf
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.salary_year_avg IS NOT NULL
  AND EXISTS (
      SELECT 1
      FROM skills_job_dim AS sjd
      INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
      WHERE sjd.job_id = jpf.job_id
        AND LOWER(sd.skills) = 'python'
  )
ORDER BY jpf.salary_year_avg DESC
LIMIT 25;`,
        explain: 'The correlated subquery checks the skill list for the current job and stops at the first Python match. `LOWER` makes the comparison independent of capitalization in the skills catalog, and each job appears once.',
      },
      {
        id: '1.23.9',
        title: 'Skills Missing from Senior Data Engineer',
        level: 'hard',
        prompt: 'Return the skills that appear in at least one Data Engineer posting but in no Senior Data Engineer posting. Use two CTEs and NOT EXISTS, and sort the skills alphabetically.',
        hint: 'Each CTE should select DISTINCT skill names for one job title.',
        answer: `WITH de_skills AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    INNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Data Engineer'
),
senior_skills AS (
    SELECT DISTINCT sd.skills
    FROM job_postings_fact AS jpf
    INNER JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
    INNER JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
    WHERE jpf.job_title_short = 'Senior Data Engineer'
)
SELECT d.skills
FROM de_skills AS d
WHERE NOT EXISTS (
    SELECT 1 FROM senior_skills AS s WHERE s.skills = d.skills
)
ORDER BY d.skills;`,
        explain: 'The first CTE is the set of skills demanded for Data Engineer roles, and the second is the set demanded for Senior Data Engineer roles. NOT EXISTS keeps skills from the first set that have no match in the second; this is an anti-join, which chapter 1.28 also expresses with EXCEPT.',
      },
    ],
  },
  {
    id: '1.24',
    part: 'production',
    number: '1.24',
    title: 'DDL & DML - Pt. 3',
    subtitle: 'Load, synchronize, and maintain snapshot tables',
    minutes: 39,
    lead: 'A warehouse is not loaded once and forgotten. New postings arrive, priorities change, and rows disappear from the source. This chapter compares batch and continuous processing, then builds a priority mart whose snapshot stays in sync through a single MERGE statement.',
    objectives: [
      'Explain the trade-offs between batch and continuous processing.',
      'Create a priority_roles lookup and load an initial priority_jobs_snapshot.',
      'Use INSERT, UPDATE, and DELETE as building blocks for data maintenance.',
      'Synchronize a target table with MERGE INTO and choose between MERGE and CTAS.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min', kind: 'video' },
      { title: 'Batch vs. Continuous Processing', length: '5 mins', kind: 'video' },
      { title: 'priority_roles - Table Load', length: '3 mins', kind: 'video' },
      { title: 'priority_jobs_snapshot - Initial Load', length: '7 mins', kind: 'video' },
      { title: 'UPDATE / INSERT / DELETE (Refresher)', length: '14 mins', kind: 'video' },
      { title: 'MERGE INTO', length: '7 mins', kind: 'video' },
      { title: 'CTAS vs. MERGE', length: '3 mins', kind: 'video' },
      { title: 'Lesson Problem Note', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'So far our tables were rebuilt from scratch or changed with single-purpose statements. Production loaders also need to process change: update a priority level, insert a newly tracked job, and remove a row that is no longer in the source. That is the job of `MERGE INTO`, and it begins with a clear picture of when data arrives.',
      },
      { kind: 'h', text: 'Batch, micro-batch, and continuous' },
      {
        kind: 'p',
        text: '**Batch processing** collects changes over a period and processes them together on a schedule, for example once per night. **Continuous processing** handles each event as it arrives, usually through a streaming system. A **micro-batch** sits between the two by processing small groups every few seconds or minutes. Batch jobs are simpler to reason about and easier to rerun; continuous jobs reduce delay but add state, ordering, and failure-recovery problems.',
      },
      {
        kind: 'table',
        headers: ['Approach', 'Latency', 'Typical tooling', 'Strength', 'Cost'],
        rows: [
          ['Batch', 'Minutes to hours', 'Scheduled SQL scripts, orchestrators', 'Simple reruns and reconciliation', 'Data is stale between runs'],
          ['Micro-batch', 'Seconds to minutes', 'Streaming engines with checkpointing', 'Near-real-time at manageable complexity', 'More moving parts than a nightly job'],
          ['Continuous', 'Milliseconds to seconds', 'Event streams and stateful processors', 'Immediate reaction to each event', 'Hardest ordering, retries, and debugging'],
        ],
        caption: 'The right choice depends on how quickly the business needs the answer and how much complexity the team can operate.',
      },
      {
        kind: 'p',
        text: 'The priority mart in this chapter is a batch snapshot. Each run builds the current truth from the source tables and merges it into the target. If a run fails halfway, it can be rerun safely once wrapped in a transaction. Freshness is measured in run frequency, not in milliseconds.',
      },
      { kind: 'h', text: 'A lookup table for priority roles' },
      {
        kind: 'p',
        text: 'A **lookup table** (or dimension table) holds the small list of business categories and their attributes. Here, `priority_roles` stores one row per tracked job title and its priority level. Keeping that list in a table rather than hard-coding it into every query lets an analyst promote a role by changing one row.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Create and load priority_roles',
        code: `CREATE SCHEMA IF NOT EXISTS priority_mart;

CREATE OR REPLACE TABLE priority_mart.priority_roles (
    role_id INTEGER PRIMARY KEY,
    role_name VARCHAR NOT NULL UNIQUE,
    priority_lvl INTEGER NOT NULL
);

INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES
    (1, 'Data Engineer', 1),
    (2, 'Senior Data Engineer', 1),
    (3, 'Data Analyst', 3),
    (4, 'Data Scientist', 2);`  ,
        caption: 'The primary key identifies a role; UNIQUE on role_name prevents the same title from receiving two priority levels.',
      },
      { kind: 'h', text: 'The initial snapshot with CTAS' },
      {
        kind: 'p',
        text: '`priority_jobs_snapshot` is a denormalized snapshot of every posting whose job title appears in `priority_roles`. Each row carries the posting fields, the company name, the current priority level, and `updated_at`. The company join is a LEFT JOIN so a posting is not dropped if its company record is missing; the role join is an INNER JOIN because untracked roles do not belong in the snapshot.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Initial snapshot load',
        code: `CREATE OR REPLACE TABLE priority_mart.priority_jobs_snapshot AS
SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    jpf.job_posted_date,
    jpf.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON jpf.job_title_short = r.role_name;`  ,
        caption: 'CTAS is ideal for the first load because the target does not exist yet and the source query defines its schema.',
      },
      { kind: 'h', text: 'UPDATE, INSERT, and DELETE as building blocks' },
      {
        kind: 'p',
        text: 'Before learning `MERGE`, separate the three changes it can perform. `UPDATE` changes existing rows, `INSERT` adds rows, and `DELETE` removes rows. Each is complete on its own. Problems arise when a single source refresh needs all three at once: three separate statements can leave the target partially updated if the second or third fails, and each statement usually scans and joins the source again.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Three separate maintenance statements',
        code: `-- 1. Promote Data Engineer to priority 1
UPDATE priority_mart.priority_roles
SET priority_lvl = 1
WHERE role_name = 'Data Engineer';

-- 2. Add a new tracked role
INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES (5, 'Business Analyst', 3);

-- 3. Stop tracking a role
DELETE FROM priority_mart.priority_roles
WHERE role_name = 'Data Analyst';`  ,
        caption: 'Each statement works, but nothing keeps their combined effect consistent when one of them fails.',
      },
      { kind: 'h', text: 'MERGE INTO: one statement, three outcomes' },
      {
        kind: 'p',
        text: '`MERGE INTO target USING source ON match_condition` compares each source row with target rows. When a match exists and the `WHEN MATCHED` condition holds, it can update the target. When no match exists, `WHEN NOT MATCHED` can insert. DuckDB also supports `WHEN NOT MATCHED BY SOURCE`, which removes target rows that have no counterpart in the source. The whole operation is one statement, so it is atomic and joins the two tables once.',
      },
      {
        kind: 'p',
        text: 'Our source is a temporary table rebuilt from the warehouse, so it represents the complete desired snapshot. That is what makes `WHEN NOT MATCHED BY SOURCE THEN DELETE` safe. If the source were only a small set of new changes, deleting unmatched target rows would erase history that simply was not in this batch. Match the delete clause to the meaning of the source.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Full snapshot synchronization with MERGE',
        code: `CREATE OR REPLACE TEMP TABLE src_priority_jobs AS
SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    jpf.job_posted_date,
    jpf.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON jpf.job_title_short = r.role_name;

MERGE INTO priority_mart.priority_jobs_snapshot AS tgt
USING src_priority_jobs AS src
ON tgt.job_id = src.job_id
WHEN MATCHED AND tgt.priority_lvl IS DISTINCT FROM src.priority_lvl THEN
    UPDATE SET
        priority_lvl = src.priority_lvl,
        updated_at = src.updated_at
WHEN NOT MATCHED THEN
    INSERT (job_id, job_title_short, company_name, job_posted_date,
            salary_year_avg, priority_lvl, updated_at)
    VALUES (src.job_id, src.job_title_short, src.company_name,
            src.job_posted_date, src.salary_year_avg, src.priority_lvl,
            src.updated_at)
WHEN NOT MATCHED BY SOURCE THEN
    DELETE;`  ,
        caption: 'One MERGE handles updates, inserts, and deletes for the complete snapshot.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'IS DISTINCT FROM is not the same as <>',
        text: 'If both priority values are NULL, `tgt.priority_lvl <> src.priority_lvl` is unknown, so no update happens. `IS DISTINCT FROM` returns true when one side is NULL and the other is not, and false when both are NULL. Use it when a change in NULL status counts as a change.',
      },
      { kind: 'h', text: 'CTAS or MERGE?' },
      {
        kind: 'table',
        headers: ['Question', 'CTAS rebuild', 'MERGE refresh'],
        rows: [
          ['What happens to untouched target rows?', 'All are replaced by the new query result', 'They remain unless the source clause deletes them'],
          ['How much source data is read?', 'Everything the query selects', 'Everything in the source, then compared row by row'],
          ['Is it simple to reason about?', 'Yes: target equals query output', 'Yes, when the source is a complete snapshot'],
          ['Does it preserve surrogate keys or history?', 'Only if the query reproduces them', 'Yes, when the match condition and clauses allow it'],
          ['Best fit', 'Scratch builds, full rebuilds, marts you can regenerate', 'Snapshots that must keep stable identity or support incremental change'],
        ],
        caption: 'Both can be idempotent. Choose based on whether the target must be rebuilt or reconciled with the source.',
      },
      {
        kind: 'p',
        text: 'CTAS and MERGE are not opposites. A common production pattern is to build the day\'s change set with CTAS into a staging table, validate it, and then merge the staged rows into a durable target. The rebuild handles transformation; the merge handles synchronization.',
      },
      { kind: 'h', text: 'Verifying a snapshot' },
      {
        kind: 'p',
        text: 'A merge can succeed and still be wrong. Validate the grain, the row count, and the business totals after every run. Compare the target with the current source query: any difference in count or in the sum of a measure means the two are out of sync. Also count duplicate keys, because a MERGE whose source contains two rows with the same join key can fail or update unpredictably.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Post-merge checks',
        code: `-- One row per job and no duplicate keys
SELECT
    COUNT(*) AS snapshot_rows,
    COUNT(DISTINCT job_id) AS distinct_jobs,
    COUNT(*) - COUNT(DISTINCT job_id) AS duplicate_rows
FROM priority_mart.priority_jobs_snapshot;

-- Compare the snapshot with the current source
WITH expected AS (
    SELECT jpf.job_id, r.priority_lvl
    FROM job_postings_fact AS jpf
    INNER JOIN priority_mart.priority_roles AS r
        ON r.role_name = jpf.job_title_short
)
SELECT COUNT(*) AS differences
FROM expected AS e
FULL OUTER JOIN priority_mart.priority_jobs_snapshot AS t
    ON t.job_id = e.job_id
WHERE e.job_id IS NULL
   OR t.job_id IS NULL
   OR t.priority_lvl IS DISTINCT FROM e.priority_lvl;`  ,
        caption: 'A reconciliation query should return zero differences after a successful full-snapshot merge.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Make the merge rerunnable',
        text: 'Wrap the load in a transaction during development. Confirm the source grain, run the MERGE, check reconciliation, then commit. The same sequence is the core of most batch data pipelines.',
      },
    ],
    terms: [
      { term: 'Batch processing', definition: 'Processing a group of records together on a schedule rather than one event at a time.' },
      { term: 'Continuous processing', definition: 'Processing each event as it arrives, with low delay.' },
      { term: 'Lookup table', definition: 'A small reference table that maps a key to attributes used by other tables.' },
      { term: 'Snapshot', definition: 'A table that represents the state of a source at a particular run.' },
      { term: 'MERGE INTO', definition: 'A single statement that updates, inserts, and optionally deletes target rows based on comparison with a source.' },
      { term: 'Idempotent load', definition: 'A load that produces the same final table whether it runs once or several times on the same source state.' },
    ],
    takeaways: [
      'Batch jobs trade latency for simplicity; continuous jobs trade operational complexity for fresher data.',
      'Build priority_roles as a lookup and use CTAS for the first snapshot.',
      'MERGE combines matched updates, unmatched inserts, and optional not-matched-by-source deletes in one atomic statement.',
      'Use NOT MATCHED BY SOURCE deletes only when the source is the complete desired snapshot.',
      'Validate grain, counts, and source-to-target agreement after every refresh.',
    ],
    practiceNote: 'The course adds a note that the pasted outline for this lesson is incomplete. The problems below are original exercises that cover the priority lookup, skill priority, snapshot load, and MERGE patterns taught in the video topics.',
    problems: [
      {
        id: '1.24.1',
        title: 'Defining Skill Priority Lookup Table',
        level: 'easy',
        prompt: "Create a table `priority_mart.skill_priority_lookup` with `skill_name` VARCHAR as the primary key and `priority_status` VARCHAR restricted to 'urgent', 'watch', or 'normal'. Insert: python urgent, sql urgent, airflow watch, terraform watch, spark watch. Return the table ordered by status then skill name.",
        hint: 'Use a CHECK constraint for the allowed values and create the schema if it does not exist.',
        answer: `CREATE SCHEMA IF NOT EXISTS priority_mart;

CREATE OR REPLACE TABLE priority_mart.skill_priority_lookup (
    skill_name VARCHAR PRIMARY KEY,
    priority_status VARCHAR NOT NULL
        CHECK (priority_status IN ('urgent', 'watch', 'normal'))
);

INSERT INTO priority_mart.skill_priority_lookup (skill_name, priority_status)
VALUES
    ('python', 'urgent'),
    ('sql', 'urgent'),
    ('airflow', 'watch'),
    ('terraform', 'watch'),
    ('spark', 'watch');

SELECT skill_name, priority_status
FROM priority_mart.skill_priority_lookup
ORDER BY priority_status, skill_name;`,
        explain: 'The lookup centralizes the rule that maps a skill to a status. The primary key prevents two rows for the same skill, and the CHECK constraint rejects misspelled status values before they reach downstream tables.',
      },
      {
        id: '1.24.2',
        title: 'Populating Active Job Skill Priorities',
        level: 'easy',
        prompt: "Create `priority_mart.priority_skills` with `skill_id` INTEGER primary key, `skills` VARCHAR, `status` VARCHAR, and `updated_at` TIMESTAMP. Populate it from the lookup for skills that appear in at least one posting dated on or after January 1, 2025. If a skill is already present, update its status and timestamp.",
        hint: 'Join skills_dim to the lookup on the lowercased skill name, filter with EXISTS for active postings, and use ON CONFLICT (skill_id) DO UPDATE.',
        answer: `CREATE TABLE IF NOT EXISTS priority_mart.priority_skills (
    skill_id INTEGER PRIMARY KEY,
    skills VARCHAR,
    status VARCHAR,
    updated_at TIMESTAMP
);

INSERT INTO priority_mart.priority_skills (skill_id, skills, status, updated_at)
SELECT
    sd.skill_id,
    sd.skills,
    l.priority_status,
    CURRENT_TIMESTAMP
FROM skills_dim AS sd
INNER JOIN priority_mart.skill_priority_lookup AS l
    ON l.skill_name = LOWER(sd.skills)
WHERE EXISTS (
    SELECT 1
    FROM skills_job_dim AS sjd
    INNER JOIN job_postings_fact AS jpf ON jpf.job_id = sjd.job_id
    WHERE sjd.skill_id = sd.skill_id
      AND jpf.job_posted_date >= DATE '2025-01-01'
)
ON CONFLICT (skill_id) DO UPDATE SET
    status = excluded.status,
    updated_at = excluded.updated_at;`,
        explain: 'EXISTS keeps only skills linked to recent postings without multiplying rows when a skill appears in many postings. ON CONFLICT turns the insert into an upsert: a new skill is inserted, while an existing skill gets the current lookup status and timestamp.',
      },
      {
        id: '1.24.3',
        title: 'Updating Skill Status to Urgent',
        level: 'easy',
        prompt: "Promote Python and SQL to 'urgent' in `priority_mart.priority_skills` and timestamp the change. Return only rows whose status actually changed by checking the rows before running the UPDATE, then show all rows with status urgent.",
        hint: 'Use UPDATE with a WHERE predicate and add `status IS DISTINCT FROM \'urgent\'` so an already-urgent row is not rewritten.',
        answer: `SELECT skill_id, skills, status, updated_at
FROM priority_mart.priority_skills
WHERE LOWER(skills) IN ('python', 'sql')
  AND status IS DISTINCT FROM 'urgent';

UPDATE priority_mart.priority_skills
SET status = 'urgent',
    updated_at = CURRENT_TIMESTAMP
WHERE LOWER(skills) IN ('python', 'sql')
  AND status IS DISTINCT FROM 'urgent';

SELECT skill_id, skills, status, updated_at
FROM priority_mart.priority_skills
WHERE status = 'urgent'
ORDER BY skills;`,
        explain: 'The SELECT previews the exact rows the UPDATE will touch. The DISTINCT FROM condition avoids changing timestamps on rows that are already urgent, so rerunning the script does not create meaningless updates.',
      },
      {
        id: '1.24.4',
        title: 'Syncing Skill Priorities with MERGE',
        level: 'medium',
        prompt: 'Use MERGE to synchronize `priority_mart.priority_skills` with the lookup for all skills active since January 1, 2025. Update existing rows only when the status differs, and insert missing active skills. Do not delete rows in this step.',
        hint: 'Build the source as a SELECT from skills_dim joined to the lookup, filtered by EXISTS for active postings, then match on skill_id.',
        answer: `MERGE INTO priority_mart.priority_skills AS tgt
USING (
    SELECT
        sd.skill_id,
        sd.skills,
        l.priority_status
    FROM skills_dim AS sd
    INNER JOIN priority_mart.skill_priority_lookup AS l
        ON l.skill_name = LOWER(sd.skills)
    WHERE EXISTS (
        SELECT 1
        FROM skills_job_dim AS sjd
        INNER JOIN job_postings_fact AS jpf ON jpf.job_id = sjd.job_id
        WHERE sjd.skill_id = sd.skill_id
          AND jpf.job_posted_date >= DATE '2025-01-01'
    )
) AS src
ON tgt.skill_id = src.skill_id
WHEN MATCHED AND tgt.status IS DISTINCT FROM src.priority_status THEN
    UPDATE SET
        status = src.priority_status,
        updated_at = CURRENT_TIMESTAMP
WHEN NOT MATCHED THEN
    INSERT (skill_id, skills, status, updated_at)
    VALUES (src.skill_id, src.skills, src.priority_status, CURRENT_TIMESTAMP);`,
        explain: 'Each lookup skill produces at most one source row, so the merge key is unique. Existing rows are updated only when their status changed, missing active skills are inserted, and skills absent from the source are left alone because there is no delete clause.',
      },
      {
        id: '1.24.5',
        title: 'Inserting New Priority Skills',
        level: 'medium',
        prompt: "Add terraform as urgent and kafka as watch to the lookup, then insert any lookup skills that are active since January 1, 2025 but not yet in `priority_mart.priority_skills`. Leave existing priority rows unchanged. Return the newly inserted rows by comparing before and after counts.",
        hint: 'Upsert the lookup entries, then use INSERT INTO ... SELECT with NOT EXISTS for the new priority skills.',
        answer: `INSERT INTO priority_mart.skill_priority_lookup (skill_name, priority_status)
VALUES
    ('terraform', 'urgent'),
    ('kafka', 'watch')
ON CONFLICT (skill_name) DO UPDATE SET
    priority_status = excluded.priority_status;

INSERT INTO priority_mart.priority_skills (skill_id, skills, status, updated_at)
SELECT
    sd.skill_id,
    sd.skills,
    l.priority_status,
    CURRENT_TIMESTAMP
FROM skills_dim AS sd
INNER JOIN priority_mart.skill_priority_lookup AS l
    ON l.skill_name = LOWER(sd.skills)
WHERE EXISTS (
    SELECT 1
    FROM skills_job_dim AS sjd
    INNER JOIN job_postings_fact AS jpf ON jpf.job_id = sjd.job_id
    WHERE sjd.skill_id = sd.skill_id
      AND jpf.job_posted_date >= DATE '2025-01-01'
)
  AND NOT EXISTS (
    SELECT 1
    FROM priority_mart.priority_skills AS p
    WHERE p.skill_id = sd.skill_id
);`,
        explain: 'The lookup upsert records the new business rules. The NOT EXISTS anti-join then inserts only skills that have no priority row yet, so existing rows keep their original timestamps and status history.',
      },
      {
        id: '1.24.6',
        title: 'Removing Expired Skill Priorities',
        level: 'hard',
        prompt: 'Delete rows from `priority_mart.priority_skills` that are either missing from the lookup or no longer linked to any posting dated on or after January 1, 2025. Return the remaining rows ordered by status and skill.',
        hint: 'Two NOT EXISTS predicates express the two expiry reasons; OR them together in the DELETE.',
        answer: `DELETE FROM priority_mart.priority_skills AS p
WHERE NOT EXISTS (
    SELECT 1
    FROM priority_mart.skill_priority_lookup AS l
    WHERE l.skill_name = LOWER(p.skills)
)
   OR NOT EXISTS (
    SELECT 1
    FROM skills_job_dim AS sjd
    INNER JOIN job_postings_fact AS jpf ON jpf.job_id = sjd.job_id
    WHERE sjd.skill_id = p.skill_id
      AND jpf.job_posted_date >= DATE '2025-01-01'
);

SELECT skill_id, skills, status
FROM priority_mart.priority_skills
ORDER BY status, skills;`,
        explain: 'The first NOT EXISTS removes rules that were deleted from the lookup; the second removes skills with no recent demand. Using NOT EXISTS avoids the NULL problem of NOT IN and expresses each expiry rule on its own.',
      },
      {
        id: '1.24.7',
        title: 'Loading priority_jobs_snapshot',
        level: 'hard',
        prompt: 'Recreate `priority_mart.priority_roles` with Data Engineer (priority 1), Senior Data Engineer (priority 1), Data Analyst (priority 3), and Data Scientist (priority 2), then create `priority_mart.priority_jobs_snapshot` from all matching postings. Include job_id, job_title_short, company_name, job_posted_date, salary_year_avg, priority_lvl, and updated_at. Return the row count and the count per role.',
        hint: 'Use an INNER JOIN for priority_roles and a LEFT JOIN for company_dim; group the verification query by job_title_short.',
        answer: `CREATE SCHEMA IF NOT EXISTS priority_mart;

CREATE OR REPLACE TABLE priority_mart.priority_roles (
    role_id INTEGER PRIMARY KEY,
    role_name VARCHAR NOT NULL UNIQUE,
    priority_lvl INTEGER NOT NULL
);

INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES
    (1, 'Data Engineer', 1),
    (2, 'Senior Data Engineer', 1),
    (3, 'Data Analyst', 3),
    (4, 'Data Scientist', 2);

CREATE OR REPLACE TABLE priority_mart.priority_jobs_snapshot AS
SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    jpf.job_posted_date,
    jpf.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON jpf.job_title_short = r.role_name;

SELECT job_title_short, COUNT(*) AS snapshot_rows
FROM priority_mart.priority_jobs_snapshot
GROUP BY job_title_short
ORDER BY job_title_short;`,
        explain: 'The INNER JOIN keeps only roles that appear in the priority lookup, while the LEFT JOIN preserves every matching posting even when company data is missing. Because job_title_short is unique in priority_roles, each posting appears at most once.',
      },
      {
        id: '1.24.8',
        title: 'Refreshing Snapshot with MERGE',
        level: 'project',
        prompt: 'Change Data Engineer to priority 2, add Software Engineer as priority 3, and remove Data Analyst from `priority_mart.priority_roles`. Stage the complete expected snapshot in a temp table and refresh `priority_mart.priority_jobs_snapshot` with one MERGE: update when priority_lvl changes, insert new jobs, and delete jobs no longer in the source. Return snapshot_rows, distinct_jobs, and a count of rows that disagree with the expected source.',
        hint: 'Use IS DISTINCT FROM in the matched condition. Build the expected source with the same joins as the snapshot, then FULL OUTER JOIN it to the target for reconciliation.',
        answer: `UPDATE priority_mart.priority_roles
SET priority_lvl = 2
WHERE role_name = 'Data Engineer';

INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES (5, 'Software Engineer', 3);

DELETE FROM priority_mart.priority_roles
WHERE role_name = 'Data Analyst';

CREATE OR REPLACE TEMP TABLE src_priority_jobs AS
SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    jpf.job_posted_date,
    jpf.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd ON cd.company_id = jpf.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON jpf.job_title_short = r.role_name;

MERGE INTO priority_mart.priority_jobs_snapshot AS tgt
USING src_priority_jobs AS src
ON tgt.job_id = src.job_id
WHEN MATCHED AND tgt.priority_lvl IS DISTINCT FROM src.priority_lvl THEN
    UPDATE SET
        priority_lvl = src.priority_lvl,
        updated_at = src.updated_at
WHEN NOT MATCHED THEN
    INSERT (job_id, job_title_short, company_name, job_posted_date,
            salary_year_avg, priority_lvl, updated_at)
    VALUES (src.job_id, src.job_title_short, src.company_name,
            src.job_posted_date, src.salary_year_avg, src.priority_lvl,
            src.updated_at)
WHEN NOT MATCHED BY SOURCE THEN
    DELETE;

WITH reconciliation AS (
    SELECT
        COUNT(*) FILTER (WHERE src.job_id IS NULL OR tgt.job_id IS NULL
            OR tgt.priority_lvl IS DISTINCT FROM src.priority_lvl) AS disagreements
    FROM src_priority_jobs AS src
    FULL OUTER JOIN priority_mart.priority_jobs_snapshot AS tgt
        ON tgt.job_id = src.job_id
)
SELECT
    (SELECT COUNT(*) FROM priority_mart.priority_jobs_snapshot) AS snapshot_rows,
    (SELECT COUNT(DISTINCT job_id) FROM priority_mart.priority_jobs_snapshot) AS distinct_jobs,
    disagreements
FROM reconciliation;`,
        explain: 'The temp table is the complete desired state after the role changes. The MERGE updates existing jobs whose priority changed, inserts jobs for new roles, and deletes snapshot jobs whose roles were removed. The reconciliation should show zero disagreements; if the target held a row for Data Analyst, it is gone because that job was unmatched by source.',
      },
    ],
  },
];
