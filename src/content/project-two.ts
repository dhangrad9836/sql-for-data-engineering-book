import type { Chapter } from './types';

export const projectTwoChapters: Chapter[] = [
  {
    id: '1.33',
    part: 'warehouse',
    number: '1.33',
    title: 'Project #2 Intro',
    subtitle: 'From raw CSV to a warehouse and marts',
    minutes: 11,
    lead: 'Project #1 asked questions of a warehouse that already existed. Project #2 builds that warehouse. You will turn one flat CSV of job postings into a tested star schema, then publish focused data marts on top of it.',
    objectives: [
      'Distinguish a data warehouse from a data mart and give a use for each.',
      'Describe the full path from a raw CSV to a business-facing mart.',
      'List the deliverables, schemas, and branch workflow for Project #2.',
      'State the tests that make a pipeline trustworthy.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Data Warehouse vs. Data Mart - Recap', length: '2 mins' },
      { title: 'Project #2 Goals', length: '2 mins' },
      { title: 'Project #2 Scope', length: '5 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'In Project #1 you were a consumer of data. You queried `job_postings_fact` and its dimensions to answer three questions about the remote data engineering market. In Project #2 you become the producer. You start with a raw file on cloud storage and finish with a small, tested analytics platform that a consumer can trust.',
      },
      {
        kind: 'p',
        text: 'The project uses **ELT**, which means extract, load, and transform. DuckDB extracts the CSV from Google Cloud Storage, loads it into staging tables, and then transforms it with SQL. Because the data is small enough for one machine, you can see every step in plain SQL. The design habits are the same ones used in larger warehouses.',
      },
      { kind: 'figure', figure: 'pipeline', caption: 'Project #2 moves data from a raw CSV through staging and a star schema warehouse into three analytical marts.' },
      { kind: 'h', text: 'The source: one flat CSV' },
      {
        kind: 'p',
        text: 'The source file is `job_postings_flat.csv` at `https://storage.googleapis.com/sql_de/job_postings_flat.csv`. Each row is one job posting, but the row mixes three kinds of information: facts about the posting, attributes of the company, and a list of requested skills. The skills arrive as text that looks like a Python list, for example `[\'python\', \'sql\']`.',
      },
      {
        kind: 'table',
        headers: ['Column group', 'Examples', 'Why it needs work'],
        rows: [
          ['Posting facts', '`job_title`, `job_location`, `job_work_from_home`, `salary_year_avg`, `job_posted_date`', 'Repeated text and missing values; no stable posting key exists in the file.'],
          ['Company attributes', '`company_name`', 'The same company appears on thousands of rows.'],
          ['Skill lists', '`job_skills`, `job_type_skills`', 'Many values sit inside one text cell, so SQL cannot group or join on them yet.'],
        ],
        caption: 'The flat file is easy to export and hard to analyze. Staging and modeling fix that.',
      },
      { kind: 'h', text: 'Warehouse and marts: one source of truth, several views' },
      {
        kind: 'p',
        text: 'A **data warehouse** is the central store of integrated, historical data. Here it is the star schema made of `company_dim`, `skills_dim`, `job_postings_fact`, and `skills_job_dim`. A **data mart** is a smaller, purpose-built layer for one set of questions. Marts do not replace the warehouse. They read from it and present data in the shape that a team needs.',
      },
      {
        kind: 'table',
        headers: ['Layer', 'Object', 'Grain (what one row means)', 'Main purpose'],
        rows: [
          ['Warehouse', '`job_postings_fact`', 'One job posting', 'Single source of truth for posting facts.'],
          ['Warehouse', '`company_dim`, `skills_dim`', 'One company or one skill', 'Reusable descriptive attributes.'],
          ['Warehouse', '`skills_job_dim`', 'One job-skill pair', 'Resolves the many-to-many skill relationship.'],
          ['Flat mart', '`flat_mart.job_postings`', 'One posting with skills packed into an array', 'Fast ad-hoc queries without five joins.'],
          ['Skills mart', '`skills_mart.fact_skill_demand_monthly`', 'One skill, month, and role', 'Time-series demand and additive counts.'],
          ['Priority mart', '`priority_mart.priority_jobs_snapshot`', 'One priority-role posting', 'Tracked snapshot that can be updated incrementally.'],
        ],
        caption: 'Each layer has a declared grain. If you cannot say what one row means, the model is not finished.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Normalize first, denormalize on purpose',
        text: 'The warehouse removes duplication so that updates and joins stay consistent. A mart adds duplication back for a known use case. That trade is a design choice, not a mistake.',
      },
      { kind: 'h', text: 'Scope and deliverables' },
      {
        kind: 'p',
        text: 'The project has two stages. First you create and load the warehouse. Then you build the flat, skills, and priority marts. Each stage ends with validation queries and a merge into the development branch. The finished folder in the course repository looks like this:',
      },
      {
        kind: 'code',
        lang: 'text',
        label: 'Project #2 repository layout',
        code: `2_WH_Mart_Build/
├── 01_create_tables_dw.sql        -- warehouse DDL
├── 02_load_schema_dw.sql          -- load source data
├── 03_create_flat_mart.sql        -- flat_mart.job_postings
├── 04_create_skills_mart.sql      -- skills_mart
├── 05_create_priority_mart.sql    -- initial priority mart
├── 06_update_priority_mart.sql    -- incremental MERGE update
├── 07_create_company_mart.sql     -- optional company mart
├── build_dw_marts.sql             -- master build script
└── README.md                      -- architecture and run guide`,
      },
      {
        kind: 'list',
        items: [
          'A star schema warehouse that you can rebuild from scratch without manual cleanup.',
          'Three required marts: a flat table mart, a skills demand mart, and a priority roles mart.',
          'Validation queries with expected results written down, not just eyeballed.',
          'A master script that runs the steps in dependency order.',
          'A README with an architecture diagram, grain statements, run steps, and validation notes.',
        ],
        ordered: true,
      },
      { kind: 'h', text: 'A branch for every change' },
      {
        kind: 'p',
        text: 'You will work in short branches and merge them into a shared development branch. This keeps `main` stable and lets each build step arrive as a reviewable change. Start from an up-to-date development branch, create a feature branch, run the pipeline, validate, commit, and merge.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'A typical project branch',
        code: `git switch development
git pull
git switch -c feature/build-dw

# create the warehouse SQL, then run and validate it
git add 01_create_tables_dw.sql 02_load_schema_dw.sql
git commit -m "Build and load the star schema warehouse"

git switch development
git merge --no-ff feature/build-dw
git push origin development`,
        caption: 'The exact branch names are yours to choose. The habit is what matters: one branch, one focused change.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Idempotency is part of the definition of done',
        text: 'Running your build twice must not double the row count or fail on an existing object. Use `DROP ... IF EXISTS` or `CREATE OR REPLACE` at the start of every build script.',
      },
      {
        kind: 'quote',
        text: 'A pipeline is not finished when a query runs. It is finished when a stranger can run it twice, get the same result, and prove that the result is right.',
        source: 'Project rule of thumb',
      },
    ],
    terms: [
      { term: 'ELT', definition: 'A loading pattern that extracts source data, loads it into a store, and transforms it there with SQL.' },
      { term: 'Staging table', definition: 'A landing table that holds source rows with minimal changes before modeling.' },
      { term: 'Star schema', definition: 'A dimensional model with a central fact table connected to denormalized dimension tables.' },
      { term: 'Data mart', definition: 'A focused subset or reshaping of warehouse data built for a particular analytical need.' },
      { term: 'Grain', definition: 'The meaning of one row in a fact table, stated with enough detail to remove ambiguity.' },
      { term: 'Idempotent build', definition: 'A script that gives the same state whether it runs once or many times.' },
    ],
    takeaways: [
      'Project #2 changes your role from data consumer to data producer.',
      'The star schema is the source of truth; marts reshape it for specific questions.',
      'Each object must have a clear grain, and each build step must be idempotent.',
      'Work in focused branches and merge only after validation passes.',
    ],
    practiceNote: 'This is the project launch chapter. There are no numbered practice problems. Use the chapter checklist as your build plan.',
  },
  {
    id: '1.34',
    part: 'warehouse',
    number: '1.34',
    title: 'Build Data Warehouse',
    subtitle: 'Creating, loading, and validating the star schema',
    minutes: 38,
    lead: 'A warehouse is built in small, testable steps. In this chapter you create the four star schema tables, turn the flat CSV into rows that fit them, and prove with queries that no keys or counts were lost.',
    objectives: [
      'Create the warehouse tables in dependency order with idempotent DDL.',
      'Stage the flat CSV and parse its stringified skill list into rows.',
      'Load the dimensions, fact table, and bridge with generated surrogate keys.',
      'Run validation queries for counts, duplicates, nulls, and referential integrity.',
      'Merge the validated work from a feature branch into development.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Project #2 Git Workflow', length: '2 mins' },
      { title: 'Create Star Schema Tables', length: '11 mins' },
      { title: 'Load Data into Data Warehouse', length: '16 mins' },
      { title: 'Data Validation', length: '5 mins' },
      { title: 'Merge Feature Branch to Development', length: '2 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'The warehouse build has three jobs: define the objects, fill them from source rows, and check the result. Keep each job in its own SQL file. When a validation query fails, you then know exactly which stage to inspect.',
      },
      {
        kind: 'note',
        variant: 'note',
        title: 'Two ways to see the same load',
        text: 'The course repository loads four prepared CSV extracts in `02_load_schema_dw.sql`. In this chapter we start one step earlier, with `job_postings_flat.csv`, so you can see how the company and skill dimensions are derived. Both routes end with the same four warehouse tables.',
      },
      { kind: 'figure', figure: 'star-schema', caption: 'The warehouse star schema. The bridge table `skills_job_dim` sits between jobs and skills because one job has many skills and one skill appears in many jobs.' },
      { kind: 'h', text: 'Step 0: Stage the raw file' },
      {
        kind: 'p',
        text: 'Staging gives the raw file a table name and a stable row identifier. Do not clean values yet. The only addition is `source_row_id`, a surrogate key that later becomes `job_id`. Because the staging table is materialized, the same row keeps the same id through the rest of the build.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Stage the flat CSV',
        code: `CREATE OR REPLACE TABLE stg_job_postings AS
SELECT
    ROW_NUMBER() OVER ()::INTEGER AS source_row_id,
    *
FROM read_csv_auto(
    'https://storage.googleapis.com/sql_de/job_postings_flat.csv',
    header = true
);

SELECT COUNT(*) AS staged_rows FROM stg_job_postings;
DESCRIBE stg_job_postings;`,
        caption: 'The `row_number()` has no `ORDER BY` on purpose: it only needs to be unique within this materialized table. If you need reproducible ids across rebuilds, order by a stable natural key instead.',
      },
      {
        kind: 'p',
        text: 'DuckDB reads the file directly over HTTPS when its `httpfs` extension is available. In a fresh session, run `INSTALL httpfs; LOAD httpfs;` if the first read asks for it. The file has boolean columns for work-from-home, degree mention, and health insurance, numeric salary columns, a timestamp, the company name, and the two text columns `job_skills` and `job_type_skills`.',
      },
      { kind: 'h', text: 'Step 1: Create the tables in dependency order' },
      {
        kind: 'p',
        text: 'A foreign key can only point to a table that already exists. Create dimensions first, then the fact table, then the bridge. Drop in the reverse order so that a rebuild never leaves an orphaned reference behind.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '01_create_tables_dw.sql',
        code: `DROP TABLE IF EXISTS skills_job_dim;
DROP TABLE IF EXISTS job_postings_fact;
DROP TABLE IF EXISTS skills_dim;
DROP TABLE IF EXISTS company_dim;

CREATE TABLE company_dim (
    company_id INTEGER PRIMARY KEY,
    name VARCHAR,
    link VARCHAR,
    link_google VARCHAR,
    thumbnail VARCHAR
);

CREATE TABLE skills_dim (
    skill_id INTEGER PRIMARY KEY,
    skills VARCHAR,
    type VARCHAR
);

CREATE TABLE job_postings_fact (
    job_id INTEGER PRIMARY KEY,
    company_id INTEGER,
    job_title_short VARCHAR,
    job_title VARCHAR,
    job_location VARCHAR,
    job_via VARCHAR,
    job_schedule_type VARCHAR,
    job_work_from_home BOOLEAN,
    search_location VARCHAR,
    job_posted_date TIMESTAMP,
    job_no_degree_mention BOOLEAN,
    job_health_insurance BOOLEAN,
    job_country VARCHAR,
    salary_rate VARCHAR,
    salary_year_avg DOUBLE,
    salary_hour_avg DOUBLE,
    FOREIGN KEY (company_id) REFERENCES company_dim(company_id)
);

CREATE TABLE skills_job_dim (
    skill_id INTEGER,
    job_id INTEGER,
    PRIMARY KEY (skill_id, job_id),
    FOREIGN KEY (skill_id) REFERENCES skills_dim(skill_id),
    FOREIGN KEY (job_id) REFERENCES job_postings_fact(job_id)
);`,
        caption: 'The composite primary key on `skills_job_dim` prevents the same skill from being attached to the same job twice.',
      },
      { kind: 'h', text: 'Step 2: Load the company and skill dimensions' },
      {
        kind: 'p',
        text: 'The flat file has no company id and no skill id. Generate each surrogate key with `ROW_NUMBER()` after taking distinct values. Ordering the `ROW_NUMBER()` by the business name makes the ids deterministic across rebuilds. The flat file has no company links or thumbnails, so leave those columns NULL and say so in the README.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Populate company_dim',
        code: `INSERT INTO company_dim (company_id, name)
SELECT
    ROW_NUMBER() OVER (ORDER BY company_name)::INTEGER AS company_id,
    company_name AS name
FROM (
    SELECT DISTINCT company_name
    FROM stg_job_postings
    WHERE company_name IS NOT NULL
      AND TRIM(company_name) <> ''
);`,
      },
      {
        kind: 'p',
        text: 'Skills need one extra idea. `job_skills` is a list stored as text, so SQL sees one long string. Remove the brackets and quote marks with `REPLACE`, split on commas with `STRING_SPLIT`, and turn each element into a row with `UNNEST`. Trim spaces, drop empty values, and keep distinct names.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Populate skills_dim',
        code: `INSERT INTO skills_dim (skill_id, skills, type)
WITH parsed AS (
    SELECT DISTINCT TRIM(sk.skill) AS skill
    FROM stg_job_postings AS s,
         UNNEST(STRING_SPLIT(
             REPLACE(REPLACE(REPLACE(s.job_skills, '[', ''), ']', ''), '''', ''),
             ','
         )) AS sk(skill)
    WHERE s.job_skills IS NOT NULL
      AND s.job_skills <> '[]'
)
SELECT
    ROW_NUMBER() OVER (ORDER BY skill)::INTEGER AS skill_id,
    skill AS skills,
    CASE
        WHEN skill IN ('python', 'sql', 'java', 'scala', 'go', 'golang', 'r', 'javascript') THEN 'programming'
        WHEN skill IN ('aws', 'azure', 'gcp', 'snowflake', 'databricks', 'bigquery') THEN 'cloud'
        WHEN skill IN ('spark', 'airflow', 'kafka', 'hadoop', 'pyspark') THEN 'data tools'
        ELSE 'other'
    END AS type
FROM parsed
WHERE skill <> '';`,
        caption: 'This `CASE` is a small teaching map for `type`. The prepared `skills_dim` extract carries the full course taxonomy. Do not pretend the short map is exhaustive; document it as a simplification.',
      },
      { kind: 'h', text: 'Step 3: Load the fact table' },
      {
        kind: 'p',
        text: 'The fact table keeps one row per posted job. Use `source_row_id` as `job_id`, then look up `company_id` through the company name. A `LEFT JOIN` preserves postings whose company is missing; those rows get a NULL `company_id`, which is allowed by the foreign key. Never use an inner join here unless you have decided that postings without a company should be dropped.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Populate job_postings_fact',
        code: `INSERT INTO job_postings_fact (
    job_id, company_id, job_title_short, job_title, job_location,
    job_via, job_schedule_type, job_work_from_home, search_location,
    job_posted_date, job_no_degree_mention, job_health_insurance,
    job_country, salary_rate, salary_year_avg, salary_hour_avg
)
SELECT
    s.source_row_id,
    c.company_id,
    s.job_title_short,
    s.job_title,
    s.job_location,
    s.job_via,
    s.job_schedule_type,
    s.job_work_from_home,
    s.search_location,
    s.job_posted_date,
    s.job_no_degree_mention,
    s.job_health_insurance,
    s.job_country,
    s.salary_rate,
    s.salary_year_avg,
    s.salary_hour_avg
FROM stg_job_postings AS s
LEFT JOIN company_dim AS c
    ON c.name = s.company_name;`,
      },
      { kind: 'h', text: 'Step 4: Populate the bridge table' },
      {
        kind: 'p',
        text: 'The bridge connects each posting to every skill named in its list. Parse `job_skills` again, keep `source_row_id` beside each skill, look up the skill id, and insert the distinct pairs. The composite primary key is your safety net against duplicates.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Populate skills_job_dim',
        code: `INSERT INTO skills_job_dim (skill_id, job_id)
SELECT DISTINCT
    d.skill_id,
    p.job_id
FROM (
    SELECT
        s.source_row_id AS job_id,
        TRIM(sk.skill) AS skill
    FROM stg_job_postings AS s,
         UNNEST(STRING_SPLIT(
             REPLACE(REPLACE(REPLACE(s.job_skills, '[', ''), ']', ''), '''', ''),
             ','
         )) AS sk(skill)
    WHERE s.job_skills IS NOT NULL
      AND s.job_skills <> '[]'
) AS p
JOIN skills_dim AS d
    ON d.skills = p.skill
WHERE p.skill <> '';`,
      },
      { kind: 'h', text: 'Step 5: Validate before you trust it' },
      {
        kind: 'p',
        text: 'Validation is a set of questions with known correct answers. Row counts catch a lost or doubled load. Primary key checks catch duplicate generation. Referential integrity checks catch keys that point at nothing. Run these queries after every build and save their output in your notes.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Core validation queries',
        code: `-- 1. Row counts after load
SELECT 'company_dim' AS table_name, COUNT(*) AS rows FROM company_dim
UNION ALL SELECT 'skills_dim', COUNT(*) FROM skills_dim
UNION ALL SELECT 'job_postings_fact', COUNT(*) FROM job_postings_fact
UNION ALL SELECT 'skills_job_dim', COUNT(*) FROM skills_job_dim;

-- 2. Staging rows should equal fact rows (one fact per source posting)
SELECT
    (SELECT COUNT(*) FROM stg_job_postings) AS staged,
    (SELECT COUNT(*) FROM job_postings_fact) AS fact_rows;

-- 3. Duplicate job_ids (expected: 0 rows)
SELECT job_id, COUNT(*) AS copies
FROM job_postings_fact
GROUP BY job_id
HAVING COUNT(*) > 1;

-- 4. Orphan foreign keys (expected: 0 for every check)
SELECT 'fact -> company' AS check_name, COUNT(*) AS orphans
FROM job_postings_fact f
WHERE f.company_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM company_dim c WHERE c.company_id = f.company_id)
UNION ALL
SELECT 'bridge -> job', COUNT(*)
FROM skills_job_dim b
WHERE NOT EXISTS (SELECT 1 FROM job_postings_fact f WHERE f.job_id = b.job_id)
UNION ALL
SELECT 'bridge -> skill', COUNT(*)
FROM skills_job_dim b
WHERE NOT EXISTS (SELECT 1 FROM skills_dim d WHERE d.skill_id = b.skill_id);

-- 5. Postings with no company (investigate if unexpectedly large)
SELECT COUNT(*) AS postings_without_company
FROM job_postings_fact
WHERE company_id IS NULL;`,
        caption: 'Write the expected answer beside each query. A number you cannot judge is not a test.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Compare bridge rows with parsed pairs',
        text: 'If bridge rows look low, count distinct `(job_id, skill)` pairs from the staging parse and compare. A gap usually means a skill in `job_skills` never reached `skills_dim` because of case or spacing differences.',
      },
      {
        kind: 'p',
        text: 'A quick sample query is also useful. Join the fact to the dimensions for ten postings and inspect the raw values with your own eyes. Validation queries find structural errors; a sample finds the strange ones, such as a salary stored in `salary_hour_avg` for a yearly posting.',
      },
      { kind: 'h', text: 'Step 6: Merge the warehouse branch' },
      {
        kind: 'p',
        text: 'Commit the schema and load scripts with the validation queries in the commit message or a short notes file. Switch to development, merge, and run the build once more from a clean database to prove the scripts, not your earlier session, created everything. Delete the feature branch only after the merged build passes.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Commit, merge, and rebuild',
        code: `git add 01_create_tables_dw.sql 02_load_schema_dw.sql
git commit -m "Build and validate the star schema warehouse"
git switch development
git merge --no-ff feature/build-dw

# prove it from a clean file
rm -f dw_marts.duckdb
duckdb dw_marts.duckdb -c ".read 01_create_tables_dw.sql"
duckdb dw_marts.duckdb -c ".read 02_load_schema_dw.sql"`,
        caption: 'The `rm` command deletes only the local test database. Make sure `dw_marts.duckdb` is ignored by Git before you run this.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Verify on a clean database',
        text: 'A script that only works after you created a table by hand in the UI is not reproducible. Rebuild from an empty database before you merge.',
      },
    ],
    terms: [
      { term: 'Staging table', definition: 'A table that holds source rows with minimal changes, used as the input to modeling transforms.' },
      { term: 'Surrogate key', definition: 'A generated integer key with no business meaning, such as `company_id` produced by `ROW_NUMBER()`.' },
      { term: 'Natural key', definition: 'An identifier taken from the data itself, such as a company name used to look up its surrogate id.' },
      { term: 'Referential integrity', definition: 'The rule that every non-null foreign key points to an existing primary key.' },
      { term: 'Bridge table', definition: 'A table with two foreign keys that resolves a many-to-many relationship, here between jobs and skills.' },
      { term: 'Idempotent load', definition: 'A load that can run again without duplicating data or failing on existing objects.' },
    ],
    takeaways: [
      'Stage the raw file once, then derive dimensions, the fact table, and the bridge in dependency order.',
      'Parse stringified skill lists with `REPLACE`, `STRING_SPLIT`, and `UNNEST`.',
      'Generate deterministic surrogate keys and preserve missing companies with a LEFT JOIN.',
      'Validate counts, duplicates, and orphan keys on every build, then prove the merged scripts run on a clean database.',
    ],
    practiceNote: 'This is a build chapter with no numbered practice problems. Your deliverable is the four loaded warehouse tables plus passing validation output.',
  },
  {
    id: '1.35',
    part: 'warehouse',
    number: '1.35',
    title: 'Build Flat Table Mart',
    subtitle: 'One row per posting, with the joins already done',
    minutes: 19,
    lead: 'Some questions do not need a star schema. They need one wide table that is ready to filter. The flat mart denormalizes the warehouse into one row per posting, with company details and skills already attached.',
    objectives: [
      'Explain when a denormalized flat mart is the right tool.',
      'Build `flat_mart.job_postings` with skills aggregated into an array of structs.',
      'Identify fan-out and prove that the mart still has one row per job.',
      'Validate the mart against the warehouse and commit the work cleanly.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Why Build a Flat Table Mart?', length: '2 mins' },
      { title: 'Build Flat Table Mart', length: '11 mins' },
      { title: 'Data Validation', length: '3 mins' },
      { title: 'Commit & Merge', length: '2 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'The star schema is efficient for storage and consistent for analysis, but routine questions often require the same five joins. A **flat mart** pays that join cost once. It stores each posting beside its company name and a compact array of its skills, so an analyst can filter, group, and export without knowing the whole model.',
      },
      {
        kind: 'table',
        headers: ['Question', 'Star schema warehouse', 'Flat mart'],
        rows: [
          ['How many remote postings per country?', 'One table, no join needed.', 'One table, no join needed.'],
          ['Which skills does this job ask for?', 'Join the bridge and skills dimension.', 'Read the `skills_and_types` array.'],
          ['Show salary, company, and skills for top jobs.', 'Three joins.', 'One table.'],
          ['Store one row per job with no repeated job fields.', 'Yes.', 'No: skills are repeated inside the array.'],
        ],
        caption: 'A mart is not more correct than the warehouse. It is more convenient for a known set of queries.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'The grain must not change',
        text: 'The flat mart grain is still **one row per job posting**. Combining many skills into an array keeps the grain intact. Joining skills as ordinary rows without grouping would multiply each job and break every count.',
      },
      { kind: 'h', text: 'Create the mart schema and table' },
      {
        kind: 'p',
        text: 'Drop and recreate the `flat_mart` schema so that every run starts clean. The table copies all fact columns, adds the company id and name, and adds `skills_and_types` as an array of structs. Each struct has a skill `type` and a skill `name`, which keeps two useful pieces of information together without extra columns.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '03_create_flat_mart.sql: table definition',
        code: `DROP SCHEMA IF EXISTS flat_mart CASCADE;
CREATE SCHEMA flat_mart;

CREATE TABLE flat_mart.job_postings (
    job_id INTEGER PRIMARY KEY,
    job_title_short VARCHAR,
    job_title VARCHAR,
    job_location VARCHAR,
    job_via VARCHAR,
    job_schedule_type VARCHAR,
    job_work_from_home BOOLEAN,
    search_location VARCHAR,
    job_posted_date TIMESTAMP,
    job_no_degree_mention BOOLEAN,
    job_health_insurance BOOLEAN,
    job_country VARCHAR,
    salary_rate VARCHAR,
    salary_year_avg DOUBLE,
    salary_hour_avg DOUBLE,
    company_id INTEGER,
    company_name VARCHAR,
    skills_and_types STRUCT(
        type VARCHAR,
        name VARCHAR
    )[]
);`,
      },
      { kind: 'h', text: 'Fill the mart without multiplying rows' },
      {
        kind: 'p',
        text: 'Join the fact table to the company dimension and to the skills tables with `LEFT JOIN`. The left joins keep postings that have no company or no matched skills. Then collapse the skill rows with `ARRAY_AGG` and `STRUCT_PACK`. `GROUP BY ALL` groups by every non-aggregated column, which is convenient, but always state the grain in a comment so a later reader knows what one row means.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '03_create_flat_mart.sql: load',
        code: `INSERT INTO flat_mart.job_postings (
    job_id, job_title_short, job_title, job_location, job_via,
    job_schedule_type, job_work_from_home, search_location,
    job_posted_date, job_no_degree_mention, job_health_insurance,
    job_country, salary_rate, salary_year_avg, salary_hour_avg,
    company_id, company_name, skills_and_types
)
SELECT
    f.job_id,
    f.job_title_short,
    f.job_title,
    f.job_location,
    f.job_via,
    f.job_schedule_type,
    f.job_work_from_home,
    f.search_location,
    f.job_posted_date,
    f.job_no_degree_mention,
    f.job_health_insurance,
    f.job_country,
    f.salary_rate,
    f.salary_year_avg,
    f.salary_hour_avg,
    c.company_id,
    c.name AS company_name,
    ARRAY_AGG(
        STRUCT_PACK(type := d.type, name := d.skills)
        ORDER BY d.skills
    ) FILTER (WHERE d.skill_id IS NOT NULL) AS skills_and_types
FROM job_postings_fact AS f
LEFT JOIN company_dim AS c
    ON f.company_id = c.company_id
LEFT JOIN skills_job_dim AS b
    ON f.job_id = b.job_id
LEFT JOIN skills_dim AS d
    ON b.skill_id = d.skill_id
GROUP BY ALL;`,
        caption: 'The `FILTER` keeps a missing skill join from producing a struct full of NULLs. A posting with no matched skill gets a NULL array; test for that explicitly in later queries.',
      },
      {
        kind: 'p',
        text: 'Why not use `SELECT DISTINCT` instead of `GROUP BY ALL`? Distinct would remove duplicate rows, but it cannot build the array. Grouping with an aggregate does both jobs: one row per combination of fact and company columns, and one array of skills for that job.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Querying the array',
        code: `-- First three skills for ten high-salary postings
SELECT
    job_title_short,
    company_name,
    salary_year_avg,
    skills_and_types[1:3] AS first_three_skills
FROM flat_mart.job_postings
WHERE salary_year_avg IS NOT NULL
ORDER BY salary_year_avg DESC
LIMIT 10;

-- Count postings that mention python, without a join
SELECT COUNT(*) AS python_postings
FROM flat_mart.job_postings
WHERE list_contains(
    list_transform(skills_and_types, lambda s: s.name),
    'python'
);`,
        caption: 'DuckDB lists are one-based, so `[1:3]` takes the first three elements. `list_transform` extracts the names before `list_contains` searches them.',
      },
      { kind: 'h', text: 'Validate the mart' },
      {
        kind: 'p',
        text: 'The central risk in a flat mart is fan-out. Validate that the row count still equals the fact table, that the primary key is unique, and that key measures were not changed by the aggregation. Then check how many postings have a NULL skill array and confirm those are jobs with no matched skills.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Flat mart validation',
        code: `-- 1. One row per job: both counts must match
SELECT
    (SELECT COUNT(*) FROM job_postings_fact) AS fact_rows,
    (SELECT COUNT(*) FROM flat_mart.job_postings) AS mart_rows;

-- 2. Measures must not change during denormalization
SELECT
    ROUND((SELECT SUM(salary_year_avg) FROM job_postings_fact), 2) AS fact_salary,
    ROUND((SELECT SUM(salary_year_avg) FROM flat_mart.job_postings), 2) AS mart_salary,
    (SELECT COUNT(job_id) FROM job_postings_fact WHERE job_work_from_home) AS fact_remote,
    (SELECT COUNT(job_id) FROM flat_mart.job_postings WHERE job_work_from_home) AS mart_remote;

-- 3. Duplicate job_ids must return zero rows
SELECT job_id, COUNT(*) AS copies
FROM flat_mart.job_postings
GROUP BY job_id
HAVING COUNT(*) > 1;

-- 4. Inspect jobs with no matched skills
SELECT COUNT(*) AS postings_without_skills
FROM flat_mart.job_postings
WHERE skills_and_types IS NULL;`,
        caption: 'If the mart has more rows than the fact table, a one-to-many join was not grouped. If measures differ, rows were lost or duplicated.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Reconciliation beats spot checks',
        text: 'A flat mart is correct when its row count, primary key, and numeric measures reconcile with the warehouse. Eyeballing five rows cannot prove that none of the other rows fanned out.',
      },
      { kind: 'h', text: 'Commit, merge, and record the grain' },
      {
        kind: 'p',
        text: 'Add a comment at the top of `03_create_flat_mart.sql` with the grain and the one dependency: it reads the warehouse tables. Commit on the feature branch, merge into development, and rerun the full build from step 01 through step 03. A downstream mart must not depend on a table that only exists in your session.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Commit and merge the flat mart',
        code: `git switch -c feature/flat-mart
git add 03_create_flat_mart.sql
git commit -m "Add flat table mart with aggregated skills array"
git switch development
git merge --no-ff feature/flat-mart

# rerun the whole chain from a clean database
duckdb dw_marts.duckdb -c ".read 03_create_flat_mart.sql"`,
      },
    ],
    terms: [
      { term: 'Denormalization', definition: 'Deliberately repeating or combining data so that reads need fewer joins.' },
      { term: 'Array of structs', definition: 'A list in which each element has named fields, here `type` and `name` for one skill.' },
      { term: 'Fan-out', definition: 'Extra rows created when a one-to-many join is not collapsed before counting.' },
      { term: 'Reconciliation', definition: 'A check that totals and counts agree between two tables that should describe the same data.' },
      { term: 'Ad-hoc query', definition: 'An exploratory question written directly against the data, often without a prebuilt report.' },
    ],
    takeaways: [
      'A flat mart trades storage and rebuild cost for simpler, faster queries.',
      'Aggregate skills into an array so the mart keeps one row per posting.',
      'Use LEFT JOINs plus `ARRAY_AGG ... FILTER` to preserve jobs with missing companies or skills.',
      'Reconcile row counts and measures with the warehouse before merging.',
    ],
    practiceNote: 'This is a build chapter with no numbered practice problems. Your deliverable is `flat_mart.job_postings` plus passing row-count and measure checks.',
  },
  {
    id: '1.36',
    part: 'warehouse',
    number: '1.36',
    title: 'Build Skills Mart',
    subtitle: 'A dimensional mart for skill demand over time',
    minutes: 28,
    lead: 'A good mart answers a family of questions without re-scanning raw postings. The skills mart stores additive monthly counts by skill and role, so demand can be sliced by time, role, remote status, or benefits and still add up correctly.',
    objectives: [
      'Choose dimensions and additive measures for a time-series skill mart.',
      'Build `dim_skill`, `dim_date_month`, and `fact_skill_demand_monthly`.',
      'Validate grain uniqueness and reconcile counts with the warehouse.',
      'Add the mart to the master build script and merge it safely.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Why Build a Skill Demand Mart?', length: '3 mins' },
      { title: 'Building Skill Demand Mart', length: '19 mins' },
      { title: 'Data Validation', length: '2 mins' },
      { title: 'Update Master Build Script & Commit/Merge', length: '2 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'The warehouse can already answer which skills are in demand. But a dashboard that asks for monthly trends, role filters, and remote share would need to join five tables and aggregate thousands of postings on every refresh. The skills mart pre-aggregates those counts at a useful grain. Queries become smaller, and the heavy work happens once per pipeline run.',
      },
      { kind: 'h', text: 'Design the dimensions and the fact' },
      {
        kind: 'p',
        text: 'The fact grain is **one skill in one month for one shortened job title**. Each row answers: for this `skill_id`, `month_start_date`, and `job_title_short`, how many postings mentioned the skill, and how many of those were remote, offered health insurance, or did not mention a degree?',
      },
      {
        kind: 'table',
        headers: ['Table', 'Primary key / grain', 'Columns'],
        rows: [
          ['`skills_mart.dim_skill`', '`skill_id`', '`skills`, `type`'],
          ['`skills_mart.dim_date_month`', '`month_start_date`', '`year`, `month`, `quarter`, `quarter_name`, `year_quarter`'],
          ['`skills_mart.fact_skill_demand_monthly`', '`skill_id`, `month_start_date`, `job_title_short`', '`postings_count`, `remote_postings_count`, `health_insurance_postings_count`, `no_degree_mention_count`'],
        ],
        caption: 'All four measures in the fact table are counts, so they can be summed to any coarser level: by quarter, by year, by role, or by skill.',
      },
      {
        kind: 'p',
        text: 'A measure is **additive** when it is safe to sum after filtering or grouping. Counts are additive. A ratio such as remote share is not additive: you cannot average two monthly shares to get the correct share for the year. Store the counts, then compute the ratio at query time by dividing the summed remote count by the summed posting count.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Store inputs, compute ratios later',
        text: 'The fact table keeps `remote_postings_count` and `postings_count`. A view or query derives `remote_postings_count / postings_count`. This keeps the measures safe to re-aggregate and lets the denominator change by context.',
      },
      { kind: 'h', text: 'Create the mart schema and dimensions' },
      {
        kind: 'p',
        text: 'Start every mart script by dropping the schema with `CASCADE`. That removes its tables in dependency order and makes the build repeatable. Then create the skill dimension as a copy of `skills_dim` and build a month-level date dimension from the distinct posting months.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '04_create_skills_mart.sql: schema and skill dimension',
        code: `DROP SCHEMA IF EXISTS skills_mart CASCADE;
CREATE SCHEMA skills_mart;

CREATE TABLE skills_mart.dim_skill (
    skill_id INTEGER PRIMARY KEY,
    skills VARCHAR,
    type VARCHAR
);

INSERT INTO skills_mart.dim_skill (skill_id, skills, type)
SELECT skill_id, skills, type
FROM skills_dim;`,
      },
      {
        kind: 'p',
        text: 'The date dimension turns each timestamp into a month start plus calendar attributes. `DATE_TRUNC(\'month\', job_posted_date)::DATE` produces the first day of the month as a DATE. `EXTRACT` pulls out the year, month, and quarter. Concatenating the quarter label with `||` builds readable labels for grouping and sorting.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Month-level date dimension',
        code: `CREATE TABLE skills_mart.dim_date_month (
    month_start_date DATE PRIMARY KEY,
    year INTEGER,
    month INTEGER,
    quarter INTEGER,
    quarter_name VARCHAR,
    year_quarter VARCHAR
);

INSERT INTO skills_mart.dim_date_month (
    month_start_date, year, month, quarter, quarter_name, year_quarter
)
SELECT DISTINCT
    DATE_TRUNC('month', job_posted_date)::DATE AS month_start_date,
    EXTRACT(year FROM job_posted_date)::INTEGER AS year,
    EXTRACT(month FROM job_posted_date)::INTEGER AS month,
    EXTRACT(quarter FROM job_posted_date)::INTEGER AS quarter,
    'Q' || CAST(EXTRACT(quarter FROM job_posted_date) AS VARCHAR) AS quarter_name,
    CAST(EXTRACT(year FROM job_posted_date) AS VARCHAR)
        || '-Q' || CAST(EXTRACT(quarter FROM job_posted_date) AS VARCHAR) AS year_quarter
FROM job_postings_fact
WHERE job_posted_date IS NOT NULL;`,
        caption: 'A month dimension is a conformed dimension: other marts can reuse the same definitions of month, quarter, and year.',
      },
      { kind: 'h', text: 'Build the additive fact table' },
      {
        kind: 'p',
        text: 'The ETL step converts booleans to ones and zeros in a CTE, then sums them. `COUNT(*)` at the final grain counts posting rows, not skill rows: each row entering the CTE is already one posting-skill pair from the bridge. Group by skill, month, and shortened job title to produce one row per fact grain.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '04_create_skills_mart.sql: fact table',
        code: `CREATE TABLE skills_mart.fact_skill_demand_monthly (
    skill_id INTEGER,
    month_start_date DATE,
    job_title_short VARCHAR,
    postings_count INTEGER,
    remote_postings_count INTEGER,
    health_insurance_postings_count INTEGER,
    no_degree_mention_count INTEGER,
    PRIMARY KEY (skill_id, month_start_date, job_title_short),
    FOREIGN KEY (skill_id) REFERENCES skills_mart.dim_skill(skill_id),
    FOREIGN KEY (month_start_date) REFERENCES skills_mart.dim_date_month(month_start_date)
);

INSERT INTO skills_mart.fact_skill_demand_monthly (
    skill_id, month_start_date, job_title_short,
    postings_count, remote_postings_count,
    health_insurance_postings_count, no_degree_mention_count
)
WITH job_postings_prepared AS (
    SELECT
        b.skill_id,
        DATE_TRUNC('month', f.job_posted_date)::DATE AS month_start_date,
        f.job_title_short,
        CASE WHEN f.job_work_from_home THEN 1 ELSE 0 END AS is_remote,
        CASE WHEN f.job_health_insurance THEN 1 ELSE 0 END AS has_health_insurance,
        CASE WHEN f.job_no_degree_mention THEN 1 ELSE 0 END AS no_degree_mention
    FROM job_postings_fact AS f
    INNER JOIN skills_job_dim AS b
        ON f.job_id = b.job_id
    WHERE f.job_posted_date IS NOT NULL
)
SELECT
    skill_id,
    month_start_date,
    job_title_short,
    COUNT(*)::INTEGER AS postings_count,
    SUM(is_remote)::INTEGER AS remote_postings_count,
    SUM(has_health_insurance)::INTEGER AS health_insurance_postings_count,
    SUM(no_degree_mention)::INTEGER AS no_degree_mention_count
FROM job_postings_prepared
GROUP BY skill_id, month_start_date, job_title_short;`,
        caption: 'The primary key enforces the grain. If the transform tried to insert a duplicate skill-month-role row, the insert would fail.',
      },
      {
        kind: 'p',
        text: 'Now a query can sum the additive measures and derive ratios at the right level. For example, this returns the ten skills with the most remote postings across all months and roles, plus their remote share and no-degree share.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Using the mart',
        code: `SELECT
    d.skills,
    SUM(f.postings_count) AS postings,
    SUM(f.remote_postings_count) AS remote_postings,
    ROUND(SUM(f.remote_postings_count)::DOUBLE / NULLIF(SUM(f.postings_count), 0), 3) AS remote_share,
    ROUND(SUM(f.no_degree_mention_count)::DOUBLE / NULLIF(SUM(f.postings_count), 0), 3) AS no_degree_share
FROM skills_mart.fact_skill_demand_monthly AS f
JOIN skills_mart.dim_skill AS d
    ON f.skill_id = d.skill_id
GROUP BY d.skills
ORDER BY postings DESC
LIMIT 10;`,
        caption: 'Ratios use the summed numerator and denominator, never an average of monthly ratios.',
      },
      { kind: 'h', text: 'Validate the skills mart' },
      {
        kind: 'p',
        text: 'Four checks give strong coverage. First, no duplicate grain rows. Second, total postings in the mart equal the number of non-null-date posting-skill pairs in the warehouse. Third, the dimension keys match and the date range is plausible. Fourth, no count is negative and no subset count exceeds the total posting count.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Skills mart validation',
        code: `-- 1. Duplicate grain (expected: 0 rows)
SELECT skill_id, month_start_date, job_title_short, COUNT(*) AS copies
FROM skills_mart.fact_skill_demand_monthly
GROUP BY skill_id, month_start_date, job_title_short
HAVING COUNT(*) > 1;

-- 2. Reconcile total postings with the warehouse pairs
SELECT
    (SELECT SUM(postings_count) FROM skills_mart.fact_skill_demand_monthly) AS mart_pairs,
    (SELECT COUNT(*)
     FROM job_postings_fact AS f
     JOIN skills_job_dim AS b ON f.job_id = b.job_id
     WHERE f.job_posted_date IS NOT NULL) AS warehouse_pairs;

-- 3. Date coverage
SELECT MIN(month_start_date) AS first_month,
       MAX(month_start_date) AS last_month,
       COUNT(*) AS months
FROM skills_mart.dim_date_month;

-- 4. Impossible counts (expected: 0 rows)
SELECT *
FROM skills_mart.fact_skill_demand_monthly
WHERE postings_count <= 0
   OR remote_postings_count < 0
   OR health_insurance_postings_count < 0
   OR no_degree_mention_count < 0
   OR remote_postings_count > postings_count
   OR health_insurance_postings_count > postings_count
   OR no_degree_mention_count > postings_count;`,
        caption: 'The foreign keys already protect dimension references. Reconciliation proves that the aggregation itself preserved all pairs.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Do not lose rows to an INNER JOIN on a nullable key',
        text: 'The fact uses `job_title_short` as part of the grain, so rows with a NULL title would form a NULL-key group. Decide explicitly whether to keep or exclude them. If you exclude them, document the rule and reconcile against the same filter. The primary key will reject multiple NULL combinations in some engines, so a filter is often the safer choice.',
      },
      { kind: 'h', text: 'Add the mart to the master build script' },
      {
        kind: 'p',
        text: 'A master script records the order of the pipeline. DuckDB\'s CLI `.read` command runs another SQL file in the current session. Put the warehouse files first, then the marts, then a final verification block. Run it from the project folder so the relative paths resolve.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'build_dw_marts.sql (excerpt)',
        code: `-- Run with: duckdb dw_marts.duckdb -c ".read build_dw_marts.sql"
.read 01_create_tables_dw.sql
.read 02_load_schema_dw.sql
.read 03_create_flat_mart.sql
.read 04_create_skills_mart.sql
.read 05_create_priority_mart.sql
.read 06_update_priority_mart.sql
-- .read 07_create_company_mart.sql   -- optional

SELECT 'Pipeline build complete' AS status;`,
        caption: 'Steps 05 and 06 are added in the next chapter. Comment out optional steps so the required build stays clear.',
      },
      {
        kind: 'p',
        text: 'Test the master script on a fresh database, then commit the new mart script and the master script together on a feature branch. Merge only when the clean rebuild passes and the validation queries reconcile.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Commit and merge the skills mart',
        code: `git switch -c feature/skills-mart
git add 04_create_skills_mart.sql build_dw_marts.sql
git commit -m "Add monthly skill demand mart and wire it into the master build"
git switch development
git merge --no-ff feature/skills-mart
rm -f dw_marts.duckdb
duckdb dw_marts.duckdb -c ".read build_dw_marts.sql"`,
      },
    ],
    terms: [
      { term: 'Additive measure', definition: 'A numeric value, such as a count, that can be summed across any dimension without changing meaning.' },
      { term: 'Non-additive ratio', definition: 'A value such as a share or average that must be recomputed from aggregated numerators and denominators.' },
      { term: 'Conformed dimension', definition: 'A dimension with shared definitions that more than one fact table or mart can use consistently.' },
      { term: 'Date dimension', definition: 'A lookup table of dates or months with calendar attributes used for grouping and filtering.' },
      { term: 'Reconciliation', definition: 'A validation that aggregated totals match the detailed rows they were built from.' },
    ],
    takeaways: [
      'Pre-aggregate at a declared grain so common questions need less work at query time.',
      'Store additive counts; compute shares and averages from those counts when needed.',
      'Enforce the grain with a composite primary key and reconcile totals with the warehouse.',
      'Wire every new mart into the master build script and prove it on a clean database.',
    ],
    practiceNote: 'This is a build chapter with no numbered practice problems. Your deliverable is the skills mart, its validation output, and an updated master build script.',
  },
  {
    id: '1.37',
    part: 'warehouse',
    number: '1.37',
    title: 'Build Priority Mart',
    subtitle: 'Snapshots and incremental updates with MERGE',
    minutes: 22,
    lead: 'Some tables should not be rebuilt from zero. The priority mart tracks a focused list of roles and a snapshot of their postings, then keeps that snapshot current with inserts, updates, and deletes in one MERGE statement.',
    objectives: [
      'Explain the difference between a full refresh and an incremental update.',
      'Create `priority_roles` and load the initial `priority_jobs_snapshot`.',
      'Apply row changes with `MERGE INTO`, including update, insert, and delete branches.',
      'Deploy the warehouse and marts to MotherDuck and describe the optional company mart.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Why Build This Priority Mart?', length: '1 min' },
      { title: 'Create the Priority Mart', length: '7 mins' },
      { title: 'Incremental Updates to Mart', length: '6 mins' },
      { title: 'Update Master Build Script & Commit/Merge', length: '2 mins' },
      { title: 'MotherDuck Deployment of DW & Mart', length: '4 mins' },
      { title: 'Optional Exercise: Build Company Mart', length: '1 min' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Not every consumer needs the whole warehouse. A recruiting team may care about only three roles: Data Engineer, Senior Data Engineer, and Software Engineer. The priority mart gives each role a priority level and keeps a snapshot of matching postings. When the role list or a posting changes, an incremental update brings the snapshot into line.',
      },
      { kind: 'h', text: 'Full refresh versus incremental update' },
      {
        kind: 'table',
        headers: ['Strategy', 'How it works', 'Cost', 'Best for'],
        rows: [
          ['Full rebuild (CTAS)', 'Drop or replace the whole table from a query.', 'Rises with total data size.', 'Small tables; simple daily rebuilds; reproducible batch jobs.'],
          ['Incremental update (MERGE)', 'Compare a source set with the target and change only differing rows.', 'Rises with the size of the changed set.', 'Large snapshots; frequent refreshes; keeping keys and history stable.'],
        ],
        caption: 'A full refresh answers "what is true now?" by rebuilding. An incremental update applies the delta to a table that persists between runs.',
      },
      {
        kind: 'p',
        text: '`MERGE INTO` compares a target table with a source query on a key. Each row falls into one of three cases. A matched row can be updated when values differ. A source row with no target match can be inserted. A target row with no source match can be deleted. DuckDB supports all three branches, including `WHEN NOT MATCHED BY SOURCE`.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'MERGE is one statement, not a transaction you can skip thinking about',
        text: 'Decide the key and the source scope before writing the branches. A MERGE whose source is filtered differently from what you intend can delete rows you meant to keep, especially with `WHEN NOT MATCHED BY SOURCE THEN DELETE`.',
      },
      { kind: 'h', text: 'Create the priority schemas and initial snapshot' },
      {
        kind: 'p',
        text: 'The mart has a small dimension table, `priority_roles`, and a snapshot table, `priority_jobs_snapshot`. The dimension maps each role name to a numeric priority level, where a smaller number means higher priority. The snapshot stores one row per matching job, including the company name, posting date, yearly salary, assigned priority, and the time of the last update.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '05_create_priority_mart.sql: schema, roles, and snapshot',
        code: `DROP SCHEMA IF EXISTS priority_mart CASCADE;
CREATE SCHEMA priority_mart;

CREATE TABLE priority_mart.priority_roles (
    role_id INTEGER PRIMARY KEY,
    role_name VARCHAR,
    priority_lvl INTEGER
);

INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES
    (1, 'Data Engineer', 2),
    (2, 'Senior Data Engineer', 1),
    (3, 'Software Engineer', 3);

CREATE TABLE priority_mart.priority_jobs_snapshot (
    job_id INTEGER PRIMARY KEY,
    job_title_short VARCHAR,
    company_name VARCHAR,
    job_posted_date TIMESTAMP,
    salary_year_avg DOUBLE,
    priority_lvl INTEGER,
    updated_at TIMESTAMP
);

INSERT INTO priority_mart.priority_jobs_snapshot (
    job_id, job_title_short, company_name, job_posted_date,
    salary_year_avg, priority_lvl, updated_at
)
SELECT
    f.job_id,
    f.job_title_short,
    c.name AS company_name,
    f.job_posted_date,
    f.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS f
LEFT JOIN company_dim AS c
    ON f.company_id = c.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON f.job_title_short = r.role_name;`,
        caption: 'The INNER JOIN intentionally keeps only postings whose shortened title appears in the priority list.',
      },
      {
        kind: 'p',
        text: 'Notice the sequence: 05 creates the schema and loads it from scratch, so it is the initial build. The incremental script, 06, assumes that `priority_roles` and `priority_jobs_snapshot` already exist. Keeping the two scripts separate lets a reader see the snapshot at the moment of creation and then watch it change.',
      },
      { kind: 'h', text: 'Apply an incremental update with MERGE' },
      {
        kind: 'p',
        text: 'First the update script changes the reference data: it raises Data Engineer to priority 1 and adds Data Scientist as a new priority-2 role. Then it rebuilds a temporary source table, `src_priority_jobs`, from the latest warehouse rows joined to the current role list. Finally, it merges that source into the snapshot on `job_id`.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '06_update_priority_mart.sql: prepare the source',
        code: `-- Change the role reference data
UPDATE priority_mart.priority_roles
SET priority_lvl = 1
WHERE role_name = 'Data Engineer';

INSERT INTO priority_mart.priority_roles (role_id, role_name, priority_lvl)
VALUES (4, 'Data Scientist', 2);

-- Current desired state of the snapshot
CREATE OR REPLACE TEMP TABLE src_priority_jobs AS
SELECT
    f.job_id,
    f.job_title_short,
    c.name AS company_name,
    f.job_posted_date,
    f.salary_year_avg,
    r.priority_lvl,
    CURRENT_TIMESTAMP AS updated_at
FROM job_postings_fact AS f
LEFT JOIN company_dim AS c
    ON f.company_id = c.company_id
INNER JOIN priority_mart.priority_roles AS r
    ON f.job_title_short = r.role_name;`,
      },
      {
        kind: 'p',
        text: 'The `MERGE` has three branches. A matched row is updated only when the priority level really changed; this avoids rewriting every row with a new timestamp on each run. An unmatched source row is inserted. A target row with no matching source row is deleted, which removes postings that no longer belong to the priority set.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: '06_update_priority_mart.sql: MERGE',
        code: `MERGE INTO priority_mart.priority_jobs_snapshot AS tgt
USING src_priority_jobs AS src
ON tgt.job_id = src.job_id

WHEN MATCHED AND tgt.priority_lvl IS DISTINCT FROM src.priority_lvl THEN
    UPDATE SET
        priority_lvl = src.priority_lvl,
        updated_at = src.updated_at

WHEN NOT MATCHED THEN
    INSERT (
        job_id, job_title_short, company_name, job_posted_date,
        salary_year_avg, priority_lvl, updated_at
    )
    VALUES (
        src.job_id, src.job_title_short, src.company_name, src.job_posted_date,
        src.salary_year_avg, src.priority_lvl, src.updated_at
    )

WHEN NOT MATCHED BY SOURCE THEN
    DELETE;`,
        caption: '`IS DISTINCT FROM` treats NULL as a comparable value. That matters if a priority level is ever missing: ordinary `<>` would not detect the change.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Scope the source to match the delete rule',
        text: '`WHEN NOT MATCHED BY SOURCE THEN DELETE` removes every target row absent from the source. That is correct here because the source is the full current desired state for the priority roles. Never add that branch when the source is only a partial delta or a single day of changes.',
      },
      {
        kind: 'p',
        text: 'Validate the result by checking role counts, row-level priority consistency, and the absence of duplicate job ids. The snapshot primary key already prevents duplicates. A useful extra test is to confirm that the minimum and maximum priority levels match the role table for each role.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Priority mart validation',
        code: `-- Snapshot volume by role
SELECT job_title_short, priority_lvl, COUNT(*) AS postings
FROM priority_mart.priority_jobs_snapshot
GROUP BY job_title_short, priority_lvl
ORDER BY priority_lvl, postings DESC;

-- Every snapshot row must have a valid role in the reference table
SELECT s.job_id, s.job_title_short
FROM priority_mart.priority_jobs_snapshot AS s
LEFT JOIN priority_mart.priority_roles AS r
    ON s.job_title_short = r.role_name
WHERE r.role_id IS NULL;

-- The snapshot count should equal the source count after MERGE
SELECT
    (SELECT COUNT(*) FROM priority_mart.priority_jobs_snapshot) AS target_rows,
    (SELECT COUNT(*) FROM src_priority_jobs) AS source_rows;`,
        caption: 'The final count check is valid only inside the same session where `src_priority_jobs` still exists. In a later session, recompute the source count from the warehouse.',
      },
      { kind: 'h', text: 'Master build, commits, and deployment' },
      {
        kind: 'p',
        text: 'Add both priority scripts to `build_dw_marts.sql` after the skills mart. Notice the difference between development and production scheduling. Running 05 then 06 in the master script rebuilds everything and demonstrates the merge once. In a scheduled production job, 05 runs only when the mart is first created; later runs execute only the source refresh and merge from 06.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Priority steps in the master build script',
        code: `.read 05_create_priority_mart.sql
.read 06_update_priority_mart.sql
-- Then verify the mart
SELECT 'Priority roles' AS table_name, COUNT(*) AS rows FROM priority_mart.priority_roles
UNION ALL
SELECT 'Priority jobs snapshot', COUNT(*) FROM priority_mart.priority_jobs_snapshot;`,
      },
      {
        kind: 'p',
        text: 'To deploy, build locally into a DuckDB database file. A common convention in the course is `dw_marts.duckdb`, but any local filename works. Then connect DuckDB to MotherDuck with your own token and run the same SQL against a MotherDuck database, for example `dw_marts`. The database name and token are configuration, not part of the SQL logic.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Local build, then MotherDuck deployment',
        code: `# 1. Build and test locally
rm -f dw_marts.duckdb
duckdb dw_marts.duckdb -c ".read build_dw_marts.sql"

# 2. With your MotherDuck connection configured, run on MotherDuck
#    (the token is read from your environment, never typed into a file)
duckdb "md:dw_marts" -c ".read build_dw_marts.sql"

# 3. From a new session, attach the deployed database
#    ATTACH 'md:dw_marts';
#    USE dw_marts;`,
        caption: 'Use your own MotherDuck database name and token setup. Do not commit tokens or `.duckdb` files that contain private data.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Deploy by rebuilding, not by copying a file',
        text: 'Running the scripts in MotherDuck proves that the deployed objects come from version-controlled SQL. Uploading a local database file can leave code and data out of sync.',
      },
      { kind: 'h', text: 'Optional exercise: build a company mart' },
      {
        kind: 'p',
        text: 'The optional company mart answers hiring questions by company, role, location, and month. Its grain is one company, shortened job title, location, and month. It uses six dimensions or lookup tables (`dim_company`, `dim_job_title_short`, `dim_job_title`, `dim_location`, `dim_date_month`) plus two bridges (`bridge_company_location`, `bridge_job_title`) and a fact table, `fact_company_hiring_monthly`. The measures include posting count, median yearly salary, and shares computed from flags for remote work, health insurance, and no-degree mention.',
      },
      {
        kind: 'list',
        items: [
          'Create the `company_mart` schema and each dimension with a declared primary key.',
          'Build the two bridge tables from the distinct many-to-many pairs in postings.',
          'Aggregate postings to the fact grain; store counts and median salary, and compute shares from summed flags.',
          'Validate grain uniqueness, foreign keys, and reconciliation with `job_postings_fact`.',
          'Add the optional `07_create_company_mart.sql` to the master script only when you want it in the build.',
        ],
        ordered: true,
      },
      {
        kind: 'p',
        text: 'Finish the required work first: commit 05, 06, the master-script update, and a short deployment note on the feature branch, then merge to development and rebuild from clean.',
      },
    ],
    terms: [
      { term: 'Snapshot', definition: 'A table that stores the current state of a chosen set of rows at a point in time.' },
      { term: 'MERGE', definition: 'A single SQL statement that updates, inserts, and deletes target rows by comparing them with a source on a key.' },
      { term: 'Upsert', definition: 'An update-or-insert operation, one of the branches that MERGE can perform.' },
      { term: 'Incremental load', definition: 'A load that applies only new or changed data to an existing target instead of rebuilding it.' },
      { term: 'IS DISTINCT FROM', definition: 'A NULL-safe comparison that returns true when two values differ, including when one is NULL and the other is not.' },
    ],
    takeaways: [
      'Use a full rebuild when it is simple and small; use MERGE when the target must persist and only changes should be applied.',
      'The three MERGE branches handle changed rows, new rows, and rows that left the source set.',
      'The delete branch is safe only when the source is the complete desired state.',
      'Master scripts are for reproducible rebuilds; scheduled jobs run only the incremental step after the first load.',
      'Deploy by running version-controlled SQL against MotherDuck, and keep credentials out of files.',
    ],
    practiceNote: 'This is a build chapter with no numbered practice problems. Your deliverable is the priority mart, its MERGE update, validation output, a master-script update, and deployment notes.',
  },
  {
    id: '1.38',
    part: 'warehouse',
    number: '1.38',
    title: 'README.md Build',
    subtitle: 'Documenting a pipeline so someone else can run it',
    minutes: 11,
    lead: 'A pipeline that only its author can run is not a portfolio project. The README is the entry point: it explains the problem, the architecture, how to run the build, and how you know the result is correct.',
    objectives: [
      'Write a README that explains the problem before the code.',
      'Document the architecture, schemas, grains, and run order clearly.',
      'Present validation and results without exaggerating them.',
      'Update the repository README and merge the documentation change like any other code change.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Build Project #2 README.md', length: '6 mins' },
      { title: 'Update Main Repo README.md', length: '1 min' },
      { title: 'Commit & Merge', length: '3 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'Think of the README as the front door of the warehouse. A hiring manager may spend two minutes on it. A teammate may use it to rebuild the pipeline. Both readers need the same first facts: what problem the project solves, what it produces, and how to start it.',
      },
      {
        kind: 'p',
        text: 'Project #1\'s README described an analysis. Project #2\'s README describes a system. That means architecture and reproducibility move to the front. The individual insights still matter, but they support the larger claim: this pipeline turns raw data into trustworthy marts.',
      },
      { kind: 'h', text: 'A structure that answers the reader\'s questions' },
      {
        kind: 'table',
        headers: ['README section', 'Question it answers', 'What to include'],
        rows: [
          ['Title and summary', 'What is this and why should I care?', 'One paragraph plus a short bullet list of deliverables.'],
          ['Architecture', 'How does data move?', 'A diagram or text tree from source to staging, warehouse, marts, and consumers.'],
          ['Data model', 'What does one row mean?', 'Schema, table, grain, and key for each warehouse table and mart.'],
          ['Source data', 'Where does the data come from?', 'CSV URL, columns, known limits, and credit to the data provider.'],
          ['How to run', 'What commands do I type?', 'Prerequisites, local run, optional MotherDuck run, and the master script.'],
          ['Validation', 'How do I know it worked?', 'Checks performed and expected values or tolerances.'],
          ['Results and limits', 'What did the build show?', 'A small, honest set of findings and known simplifications.'],
          ['Repository layout', 'Where is each file?', 'An annotated folder tree.'],
        ],
        caption: 'A README is a map. Each section should help a reader make a decision or take an action.',
      },
      { kind: 'h', text: 'Show the architecture twice' },
      {
        kind: 'p',
        text: 'Use a picture when you can, and a text tree for readers who cannot see it or who are reading on a phone. The tree also doubles as an outline of the repository. Keep it short enough to scan and label each file with the job it performs.',
      },
      {
        kind: 'code',
        lang: 'text',
        label: 'Architecture and repository tree for the README',
        code: `Google Cloud Storage
  job_postings_flat.csv
          |
          v
Staging: stg_job_postings
          |
          v
Warehouse star schema
  company_dim -----> job_postings_fact <----- skills_dim
                            ^                      ^
                            |                      |
                       skills_job_dim --------------+
          |
          +--> flat_mart.job_postings
          +--> skills_mart.fact_skill_demand_monthly
          +--> priority_mart.priority_jobs_snapshot
          +--> company_mart (optional)

2_WH_Mart_Build/
├── 01_create_tables_dw.sql       # create warehouse tables
├── 02_load_schema_dw.sql         # stage CSV, load dimensions, fact, bridge
├── 03_create_flat_mart.sql       # flat_mart.job_postings
├── 04_create_skills_mart.sql     # skills_mart dimensions, date dimension, fact
├── 05_create_priority_mart.sql   # initial priority roles and snapshot
├── 06_update_priority_mart.sql   # incremental MERGE update
├── 07_create_company_mart.sql    # optional company mart
├── build_dw_marts.sql            # master build script
└── README.md                     # this guide`,
      },
      { kind: 'h', text: 'A README skeleton you can adapt' },
      {
        kind: 'p',
        text: 'The skeleton below uses Markdown headings, bold labels, and placeholders. Fill every placeholder with facts from your own build. Delete any section that does not apply rather than leaving filler text. When you mention code, put commands in fenced code blocks so they are easy to copy.',
      },
      {
        kind: 'code',
        lang: 'text',
        label: 'README.md skeleton',
        code: `# SQL Data Warehouse and Marts: Job Market Pipeline

## Summary
One or two sentences on what the pipeline builds.

- **Warehouse:** four star schema tables loaded from a flat CSV
- **Marts:** flat, skills demand, priority roles, and an optional company mart
- **Quality:** count, key, and referential-integrity checks at every stage

## Architecture
Short paragraph plus the diagram or tree from above.

## Data Model

| Object | Grain | Key | Purpose |
| --- | --- | --- | --- |
| job_postings_fact | one posting | job_id | posting facts |
| skills_job_dim | one job-skill pair | skill_id, job_id | many-to-many bridge |
| flat_mart.job_postings | one posting | job_id | denormalized ad-hoc queries |
| skills_mart.fact_skill_demand_monthly | skill, month, short title | composite | additive monthly demand |
| priority_mart.priority_jobs_snapshot | one priority-role posting | job_id | incremental snapshot |

## Source Data
Describe the CSV, its URL, its columns, and its time range.
State any cleaning rules and missing-value decisions.

## How to Run
1. Install DuckDB. Explain any extension or connection needed.
2. Run the master script from this folder.
3. Run the validation queries and compare with the expected results.

For MotherDuck, explain how to configure your own token and database name.

## Validation
List each check and the expected result. Explain how to reconcile counts.

## Results
Summarize two or three findings from YOUR build. Label any limitations.

## Repository Layout
Short annotated tree.

## Credits
Course: SQL for Data Engineering by Luke Barousse.
Dataset note and any other sources.`,
      },
      { kind: 'h', text: 'Make “How to Run” copy-paste ready' },
      {
        kind: 'p',
        text: 'A run section fails most often because it hides a precondition. Name the working folder, the expected DuckDB version or feature, and the files created along the way. If a step depends on a MotherDuck token, say how a reader supplies it through their environment without asking them to paste a secret into the repository.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Run section example',
        code: `# From inside the 2_WH_Mart_Build folder
cd 2_WH_Mart_Build

# Build everything into a fresh local database
duckdb dw_marts.duckdb -c ".read build_dw_marts.sql"

# Open the result for inspection
duckdb dw_marts.duckdb -c "SELECT COUNT(*) FROM flat_mart.job_postings;"`,
        caption: 'Check every command from a new terminal before you publish the README.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Report what your build produced',
        text: 'Do not paste screenshots or numbers from someone else\'s run and call them yours. If you reuse a result from the course, label it as the reference run. A pipeline can be valuable even when its output differs from the video because the source file changed.',
      },
      { kind: 'h', text: 'Results, limits, and honesty' },
      {
        kind: 'p',
        text: 'A short results section makes the pipeline concrete. Use counts from your own validation run and one or two analytical findings from the marts. For example, you might show that the skills mart reproduces the warehouse total of remote skill postings, or compare the number of rows in the priority snapshot before and after adding Data Scientist. Then add a limits paragraph: the flat file has no company links, the skill type mapping may be simplified, and the snapshot reflects only the priority roles defined in the mart.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Limits build trust',
        text: 'One clear limitation, such as “the flat-file route assigns an approximate skill type,” shows that you understand your model. Readers trust a README that names its boundaries.',
      },
      { kind: 'h', text: 'Update the main README and merge' },
      {
        kind: 'p',
        text: 'The project README covers the pipeline. The repository README should link to it, add one or two sentences about this project, and keep the run instructions for the whole course repository consistent. Do not duplicate every detail. Treat both README edits as a documentation change on a feature branch, review the rendered Markdown, then merge.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Commit and merge the documentation',
        code: `git switch -c docs/project2-readme
git add 2_WH_Mart_Build/README.md README.md
git commit -m "Document the warehouse and marts pipeline"
git switch development
git merge --no-ff docs/project2-readme
git push origin development`,
      },
      {
        kind: 'list',
        items: [
          'The title and first paragraph say what the pipeline produces.',
          'The architecture diagram matches the actual files and table names.',
          'Every table and mart has a stated grain and key.',
          'Run commands work from a fresh terminal after the listed preconditions.',
          'Validation checks include expected results, not only queries.',
          'Results are from your run, and limitations are explicit.',
          'Secrets, local database files, and generated output are not committed.',
        ],
        ordered: false,
      },
    ],
    terms: [
      { term: 'README', definition: 'The main documentation file of a repository, shown by default on its hosting page.' },
      { term: 'Reproducibility', definition: 'The property that another person can run the documented steps and obtain the same structure and verified results.' },
      { term: 'Architecture diagram', definition: 'A simple picture of sources, processing steps, storage layers, and consumers.' },
      { term: 'Known limitation', definition: 'A documented boundary or simplification that helps a reader judge how far results can be trusted.' },
    ],
    takeaways: [
      'Write the README around the reader\'s decisions: what this is, how it works, how to run it, and how to trust it.',
      'Document the architecture and table grains before listing results.',
      'Give copy-paste run commands and concrete validation expectations.',
      'Report your own results, state limitations, and merge documentation with the same care as code.',
    ],
    practiceNote: 'This is a documentation chapter with no numbered practice problems. Your deliverable is the project README, an updated main repository README, and a merged documentation branch.',
  },
  {
    id: '1.39',
    part: 'warehouse',
    number: '1.39',
    title: 'Share Project #2',
    subtitle: 'Presenting the pipeline and closing the course',
    minutes: 4,
    lead: 'The last step is to make the work visible. A clear project post and a short walkthrough turn a repository into evidence that you can design, build, validate, and explain a data pipeline.',
    objectives: [
      'Prepare a concise walkthrough of Project #2.',
      'Write a project post that states the problem, build, proof, and links.',
      'Check the repository for secrets and clutter before sharing.',
      'Connect the course skills to a next learning step.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'LinkedIn Updates', length: '4 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text: 'You now have two projects that tell one story. Project #1 showed that you can ask analytical questions of a warehouse. Project #2 shows that you can build the warehouse and marts behind those questions. Sharing both, with Project #2 in front, gives a reader a complete picture of your SQL and engineering skills.',
      },
      { kind: 'h', text: 'A pre-share checklist' },
      {
        kind: 'list',
        items: [
          'The master build runs from a clean database and finishes without errors.',
          'Validation queries pass, and the README says what “pass” means.',
          'The architecture diagram uses the same names as the SQL files and tables.',
          'No tokens, `.env` files, local `.duckdb` files, or generated exports are tracked by Git.',
          'The README links to the SQL files and, if you used it, credits the course and dataset.',
          'The repository is public, or the link is accessible to the people you send it to.',
        ],
        ordered: false,
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Final repository checks',
        code: `git status
# should show a clean working tree
git log --oneline -5
# confirm your commits are present

# search tracked files for common secret names before making the repo public
git grep -n -i -E "motherduck_token|api_key|password|secret" -- ':!*.md' || true`,
        caption: 'A clean status and an intentional history make the repository easier to review. Always inspect anything that looks like a credential before sharing.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Rotate any secret you accidentally commit',
        text: 'Deleting a token in a later commit does not remove it from history. If a real token ever reaches Git, revoke it in the provider and create a new one, then remove it from the repository history.',
      },
      { kind: 'h', text: 'Explain the build in ninety seconds' },
      {
        kind: 'p',
        text: 'A strong walkthrough follows four beats. First, the problem: raw job postings arrive as one mixed flat file with skills trapped inside text. Second, the build: staging, a four-table star schema, and three marts. Third, the proof: idempotent rebuild, grain keys, reconciled row counts, and an incremental MERGE. Fourth, the result: a specific example from a mart, such as brand-name postings by skill. Keep the numbers tied to what your own build actually produced.',
      },
      {
        kind: 'table',
        headers: ['Beat', 'What to say', 'What to show'],
        rows: [
          ['Problem', '“One flat CSV mixed postings, companies, and stringified skills.”', 'The source columns or first rows.'],
          ['Build', '“I staged it, normalized it into a star schema, and built marts for three consumers.”', 'Architecture diagram or repository tree.'],
          ['Proof', '“I can rebuild it from clean, and validation reconciles counts and keys.”', 'Validation query output and merge logic.'],
          ['Result', '“The skills mart gives additive monthly demand by role; the flat mart serves ad-hoc queries.”', 'One short mart query and its output.'],
        ],
        caption: 'Four beats, one minute each is plenty. Let the repository carry the detail.',
      },
      { kind: 'h', text: 'A project post you can adapt' },
      {
        kind: 'p',
        text: 'Write in plain language and lead with what you built, not with a generic announcement. State the tools, one design decision you are proud of, one thing you validated, and the link. Ask a specific question if you want feedback. Replace every bracketed placeholder before posting.',
      },
      {
        kind: 'code',
        lang: 'text',
        label: 'Project post template',
        code: `I built an end-to-end SQL data pipeline that turns a raw job-postings CSV into a tested star schema warehouse and three analytical marts.

What is inside:
- Staging and parsing for a stringified skills list
- A DuckDB star schema with generated surrogate keys and a bridge table
- A flat mart with skills packed as an array of structs
- A monthly skills-demand mart with additive counts
- A priority-role snapshot updated with MERGE

One thing I focused on: proving the pipeline is repeatable. It rebuilds from a clean database, and validation queries reconcile row counts and foreign keys at each stage.

Built with DuckDB and SQL, versioned with Git and GitHub. Full project and README: [link]

What would you add to the validation suite?`,
        caption: 'Short paragraphs and concrete nouns perform better than a list of buzzwords.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Post where the work can be checked',
        text: 'Pin the repository link in your profile and add the project to your resume or portfolio. A post without a working link is hard to verify; a link without context is hard to notice.',
      },
      { kind: 'h', text: 'The course in one page' },
      {
        kind: 'table',
        headers: ['Stage', 'What you learned', 'Where it shows up'],
        rows: [
          ['SQL foundations', 'Filtering, expressions, aggregation, joins, and clause execution order.', 'Every query in both projects.'],
          ['Tools', 'Terminal, local DuckDB, VS Code, and the DuckDB/MotherDuck workflow.', 'Running and debugging builds outside a browser editor.'],
          ['Production SQL', 'Types, DDL/DML, subqueries and CTEs, modeling patterns, CASE, dates, set operators, text/NULL handling, window functions, nested data, and Git branches.', 'The warehouse load, marts, MERGE update, and collaborative history.'],
          ['Project #1', 'Exploratory analysis with joins, aggregation, and a documented README.', 'Demand, pay, and optimal-score findings.'],
          ['Project #2', 'A repeatable ELT pipeline with star schema, marts, validation, and deployment.', 'Your portfolio centerpiece.'],
        ],
        caption: 'The topics are not a checklist of tricks. They combine into one engineering workflow.',
      },
      {
        kind: 'p',
        text: 'If you want to keep going, extend Project #2 in small, testable branches. Add a new mart for a question you care about, incremental loading for a second source, or a data quality report that records each validation result on every run. Each addition should have a grain, an idempotent path, a validation query, and a README update. That habit will carry you further than memorizing syntax.',
      },
      {
        kind: 'quote',
        text: 'The goal is not to finish a course. The goal is to become the person a team trusts when data has to be correct.',
        source: 'Closing note',
      },
    ],
    terms: [
      { term: 'Portfolio artifact', definition: 'A public piece of work that demonstrates a skill to a reviewer or hiring manager.' },
      { term: 'Walkthrough', definition: 'A short spoken or written tour of a project that explains the problem, approach, proof, and result.' },
      { term: 'Reproducible build', definition: 'A build that another person can repeat from the documented inputs and get the same verified structure.' },
    ],
    takeaways: [
      'Share the problem, the build, the proof, and one result, in that order.',
      'Run the secret and repository checks before making the project public.',
      'Explain the design choices that a reviewer cannot see from a screenshot.',
      'Keep extending the pipeline with small, validated changes.',
    ],
    practiceNote: 'This is the sharing chapter with no numbered practice problems. Your deliverable is a public project link and a short post that explains it.',
  },
];
