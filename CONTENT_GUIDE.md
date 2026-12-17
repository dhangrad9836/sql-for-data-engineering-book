# Content guide for *SQL for Data Engineering*

This book is an original, CS-textbook-style companion to Luke Barousse's public
course outline, *SQL for Data Engineering*. Follow the outline in the user
request. Do not copy paid notes or solutions. Explain ideas in our own words and
write original practice prompts and worked solutions.

## Voice and format

- Write clear teaching prose. Short paragraphs. Define each term before using it.
- Prefer concrete examples from the `data_jobs` dataset. Use American spelling
  for SQL keywords and consistent title case for headings.
- No emoji in chapter content. Keep the course topic titles clean: e.g.
  "SELECT * / FROM", not the video/problem icons.
- Inline markup in prose strings supports only `` `code` `` and `**bold**`.
  Never put Markdown fences in `code`, `answer`, or any other string.
- Every chapter must stand on its own and also connect to the previous chapter.
- The content must be technically correct for DuckDB (the course engine), using
  the schema below. Where syntax differs from PostgreSQL or SQL Server, say so.
- Use only types from `src/content/types.ts`. Do not add fields.

## Chapter shape

Each chapter has:

- `lead`: 2–4 sentences that state the problem the chapter solves.
- `objectives`: 3–5 concrete things the reader can do afterward.
- `topics`: the exact lesson topics from the course outline, in outline order.
  Include durations from the outline when known. Video topics default to
  `kind: 'video'`. Add the quiz/note topics shown in the outline.
- `blocks`: the body. Use a mix of `p`, `h` (3–6 subheadings), `code`, `list`,
  `table`, `note`, `figure`, and an occasional `quote`. Each chapter should
  teach the concept, show a small example, then show a realistic example.
  Aim for 6–12 substantive blocks per lesson chapter. Project chapters should
  be deeper (12–20 blocks) and show the important SQL, validation, and workflow.
- `terms`: 3–6 key terms with one-sentence definitions.
- `takeaways`: 3–4 short revision points.
- `problems`: all practice problems from the outline for that chapter (or the
  assigned set for missing sections). Every problem needs a specific prompt,
  a useful hint, a correct worked answer in `answer`, and an `explain` that
  says why the query works. Difficulty colors map to:
  green = `easy`, yellow = `medium`, red = `hard`, orange = `project`.
  Order problems by problem number. Put the full problem number in `id`
  (e.g. `"1.2.1"`). Do not repeat the number in `title`.
- `quiz`: only for 1.10 and 1.12. Four or five questions each, four options
  each, one `correct` index, and an explanation.

For chapters with no practice problems, omit `problems` and set
`practiceNote` to a short note that matches the course outline.

Keep the language tight. A lesson chapter body should usually be about
900–1,600 words including problems. Project chapters can be longer, but avoid
padding. Do not invent dataset statistics. Use the verified figures below when
you quote results.

## The course dataset

Hosted in MotherDuck, attached in DuckDB with:

```sql
ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93';
USE data_jobs;
```

It contains real-world data/analytics job postings from 2023 to mid-2025.
Tables:

- `job_postings_fact` — one row per posting.
  - `job_id` (PK), `company_id` (FK), `job_title_short`, `job_title`,
    `job_location`, `job_via`, `job_schedule_type`, `job_work_from_home`
    (BOOLEAN), `search_location`, `job_posted_date` (TIMESTAMP),
    `job_no_degree_mention` (BOOLEAN), `job_health_insurance` (BOOLEAN),
    `job_country`, `salary_rate` (`'year'`, `'hour'`, or NULL),
    `salary_year_avg`, `salary_hour_avg`.
  - Common `job_title_short` values: `'Data Engineer'`, `'Senior Data Engineer'`,
    `'Data Analyst'`, `'Senior Data Analyst'`, `'Data Scientist'`,
    `'Senior Data Scientist'`, `'Business Analyst'`, `'Machine Learning Engineer'`,
    `'Cloud Engineer'`, `'Software Engineer'`.
  - Remote postings have `job_work_from_home = TRUE`; `job_location = 'Anywhere'`
    is also common. Missing values are SQL `NULL`.
- `company_dim` — `company_id` (PK), `name`, `link`, `link_google`, `thumbnail`.
- `skills_dim` — `skill_id` (PK), `skills` (lowercase skill name), `type`
  (e.g. `'programming'`, `'cloud'`, `'databases'`, `'tools'`, `'libraries'`).
- `skills_job_dim` — bridge table with composite PK (`skill_id`, `job_id`).
  Joining a job to its skills requires this bridge.

Verified project #1 results (remote Data Engineer postings):

- Most in-demand skills: SQL (29,221 postings), Python (28,776), AWS (17,823),
  Azure (14,143), Spark (12,799), Airflow (9,996), Snowflake (8,639),
  Databricks (8,183), Java (7,267), GCP (6,446).
- Top-paying skills (median salary, at least 100 postings): Rust ($210,000),
  Terraform and Golang ($184,000), Spring ($175,500), Neo4j ($170,000),
  GDPR (~$169,616), GraphQL ($167,500), Kubernetes ($150,500),
  Airflow ($150,000).
- Optimal score = `LN(demand_count) * median_salary / 1_000_000`, among remote
  Data Engineer postings with a yearly salary and at least 100 postings:
  Terraform 0.98 ($184K, 193 postings), Python 0.95 ($135K, 1,133),
  AWS 0.92 (~$137K, 783), SQL 0.91 ($130K, 1,128), Airflow 0.90
  ($150K, 386), Spark 0.87 ($140K, 503), Kafka 0.83 ($145K, 292).
  The final ranking uses `ORDER BY optimal_score DESC LIMIT 25`.

## Project #2 reference architecture

Source: `https://storage.googleapis.com/sql_de/job_postings_flat.csv`, one flat
CSV with job fields, company fields, and a stringified list of skills. Pipeline:
raw CSV → staging (read_csv) → warehouse star schema (`company_dim`, `skills_dim`,
`job_postings_fact`, `skills_job_dim`) → data marts. Marts live in schemas:

- `flat_mart.job_postings`: one row per posting, denormalized, with company
  columns and `skills_and_types` as an array of structs built by
  `ARRAY_AGG(STRUCT_PACK(type := sd.type, name := sd.skills))` and `GROUP BY ALL`.
- `skills_mart`: `dim_skill`, `dim_date_month`, and
  `fact_skill_demand_monthly` with grain `(skill_id, month_start_date,
  job_title_short)` and additive measures `postings_count`,
  `remote_postings_count`, `health_insurance_postings_count`,
  `no_degree_mention_count`. Month is `DATE_TRUNC('month', job_posted_date)::DATE`.
  Date dimension derives year, month, quarter, `quarter_name` (`'Q' || ...`),
  and `year_quarter` (`'2024-Q1'`).
- `priority_mart.priority_roles (role_id, role_name, priority_lvl)` and
  `priority_mart.priority_jobs_snapshot (job_id, job_title_short, company_name,
  job_posted_date, salary_year_avg, priority_lvl, updated_at)`. Initial load
  joins priority roles to postings; the incremental update uses
  `MERGE INTO ... USING ... ON tgt.job_id = src.job_id` with
  `WHEN MATCHED AND tgt.priority_lvl IS DISTINCT FROM src.priority_lvl THEN UPDATE`,
  `WHEN NOT MATCHED THEN INSERT`, and `WHEN NOT MATCHED BY SOURCE THEN DELETE`.
- Optional company mart: `company_mart` with dimensions, bridges, and
  `fact_company_hiring_monthly`.
- Master build script: `build_dw_marts.sql`; project SQL files are numbered
  01–07. Use the project repository for the exact course SQL where relevant:
  `https://github.com/lukebarousse/SQL_Data_Engineering_Course`.

DuckDB syntax reminders: `MEDIAN(x)` works natively; boolean flags can be
filtered with `= TRUE`; `QUALIFY` filters window results; `CAST(x AS TYPE)`
or `x::TYPE`; `DATE_TRUNC('month', ts)`; `EXTRACT(year FROM ts)`;
`STRING_SPLIT` and `UNNEST` flatten lists; `STRUCT_PACK` builds structs;
`LIST_TRANSFORM`, `LIST_FILTER`, `LIST_AGGREGATE`; `PIVOT` / `UNPIVOT`;
`MERGE INTO` is supported; `EXPLAIN` shows the physical plan; `ROW_NUMBER()`,
`RANK()`, `DENSE_RANK()`, `LAG()`, `LEAD()`, `NTILE()` exist.
