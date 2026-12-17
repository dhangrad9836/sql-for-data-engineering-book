import type { Chapter } from './types';

export const projectOneChapters: Chapter[] = [
  {
    id: '1.13',
    part: 'eda',
    number: '1.13',
    title: 'Project #1 Intro',
    subtitle: 'Turn three queries into one portfolio project',
    minutes: 8,
    lead: "You have learned how to select, filter, group, join, and order data. This project combines those skills into a short exploratory analysis of the data engineering job market. The goal is not only to get three queries working, but to ask useful questions, check the answers, and present them clearly.",
    objectives: [
      'Describe the purpose and grain of the four tables in the course warehouse.',
      'State the three business questions that Project #1 answers.',
      'List the deliverables for the project and the order in which to build them.',
      'Run a small query that checks the data before starting the analysis.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '~1 min' },
      { title: 'Background: Data Warehouse', length: '~2 mins' },
      { title: 'Project #1 Goal', length: '~2 mins' },
      { title: 'Project #1 Scope', length: '~3 mins' },
    ],
    blocks: [
      { kind: 'p', text: 'A **portfolio project** is a small, complete piece of work that shows how you think. For this project, you act as an analyst who has been asked a practical question: which skills should an aspiring data engineer learn first? Instead of offering an opinion, you answer with SQL and evidence from real job postings.' },
      { kind: 'h', text: 'The warehouse behind the questions' },
      { kind: 'p', text: 'The course dataset lives in a **data warehouse**: a database organized for analysis rather than for day-to-day transactions. It uses a **star schema**. One large fact table sits at the center, and smaller dimension tables describe the things connected to it. A bridge table resolves the many-to-many link between jobs and skills.' },
      { kind: 'figure', figure: 'star-schema', caption: 'The course data warehouse. The fact table stores one row per job posting; dimensions add descriptive attributes; the bridge table connects each posting to its skills.' },
      { kind: 'table', caption: 'The four tables in data_jobs', headers: ['Table', 'Role', 'Grain (what one row means)', 'Key columns'], rows: [
        ['job_postings_fact', 'Fact table', 'One job posting', 'job_id, company_id, job_title_short, job_work_from_home, salary_year_avg'],
        ['company_dim', 'Dimension table', 'One company', 'company_id, name, link'],
        ['skills_dim', 'Dimension table', 'One skill', 'skill_id, skills, type'],
        ['skills_job_dim', 'Bridge table', 'One job-skill pair', 'job_id, skill_id'],
      ] },
      { kind: 'p', text: 'The **grain** is the level of detail in a table. Keeping the grain in mind prevents a common error: joining a job to several skills creates several rows for that job. A count of rows is therefore a count of job-skill pairs, not a count of unique jobs.' },
      { kind: 'note', variant: 'key', title: 'The join path', text: 'To go from a posting to its skills, always pass through the bridge: `job_postings_fact` → `skills_job_dim` → `skills_dim`. Joining jobs directly to skills has no shared key and would produce a meaningless cross product.' },
      { kind: 'h', text: 'Three questions, one story' },
      { kind: 'p', text: 'The project asks three connected questions about **remote Data Engineer postings**. Each question adds one analytical idea to the previous one.' },
      { kind: 'list', ordered: true, items: [
        '**Demand:** Which skills appear in the most remote Data Engineer postings? This shows what employers ask for most often.',
        '**Pay:** Among skills with enough postings to be reliable, which have the highest median yearly salary? This shows which skills are linked to higher pay.',
        '**Balance:** Which skills combine strong demand and strong pay? This turns two separate rankings into a practical shortlist.',
      ] },
      { kind: 'h', text: 'Scope and deliverables' },
      { kind: 'p', text: 'The scope is deliberately narrow. You analyze one role title, one work arrangement, and three queries. Narrow scope makes the project reproducible and keeps the focus on clear thinking rather than on volume.' },
      { kind: 'table', caption: 'What you deliver', headers: ['Deliverable', 'Purpose'], rows: [
        ['01_top_demanded_skills.sql', 'Find the ten most requested skills for remote Data Engineer roles.'],
        ['02_top_paying_skills.sql', 'Find the highest-paying skills among remote Data Engineer postings, with a minimum demand threshold.'],
        ['03_optimal_skills.sql', 'Rank skills by a combined score for demand and median salary.'],
        ['README.md', 'Explain the questions, method, key results, and how to run the queries.'],
        ['Git repository', 'Keep a versioned history and publish the finished project on GitHub.'],
      ] },
      { kind: 'p', text: 'Before writing the analysis, attach the shared database in MotherDuck or local DuckDB and confirm that the tables are visible. A quick row count is enough for a first check.' },
      { kind: 'code', lang: 'sql', label: 'Connect and orient yourself', code: `ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93';
USE data_jobs;

SELECT
    COUNT(*) AS total_postings,
    COUNT(*) FILTER (WHERE job_title_short = 'Data Engineer') AS data_engineer_postings,
    COUNT(*) FILTER (
        WHERE job_title_short = 'Data Engineer'
          AND job_work_from_home = TRUE
    ) AS remote_data_engineer_postings
FROM job_postings_fact;`, caption: 'The last column gives the population used in EDA #1. Expect it to be much smaller than total_postings.' },
      { kind: 'h', text: 'A workflow that produces trustworthy answers' },
      { kind: 'list', items: [
        '**Write the question in plain English.** Put it in a comment at the top of the SQL file so a reader knows what the query is for.',
        '**Build the query in stages.** Start with filtering, then add joins, then add aggregation and ordering. Run each stage.',
        '**Check the row count and a few raw rows.** Ask whether the number is plausible before you interpret it.',
        '**Save each query in its own numbered file.** This makes the project easy to navigate and rerun.',
        '**Write the finding in one sentence.** Include the number that supports it.',
      ] },
      { kind: 'note', variant: 'tip', title: 'Reproducibility is part of the result', text: 'A reader should be able to attach the same database, run your files in order, and get the same shape of result. Record filters and assumptions in the SQL comments and in the README.' },
    ],
    terms: [
      { term: 'Exploratory data analysis (EDA)', definition: 'The process of summarizing a dataset to find patterns, test assumptions, and generate questions before deeper analysis.' },
      { term: 'Data warehouse', definition: 'A database designed for analytical queries over integrated historical data.' },
      { term: 'Star schema', definition: 'A data model with a central fact table connected to dimension tables.' },
      { term: 'Grain', definition: 'The real-world entity represented by one row of a table.' },
      { term: 'Bridge table', definition: 'A table that resolves a many-to-many relationship by storing one row per pair of related keys.' },
    ],
    takeaways: [
      'Project #1 answers three questions about remote Data Engineer postings: skill demand, skill pay, and the balance between them.',
      'The star schema separates posting facts from company and skill descriptions, with a bridge table for the job-skill relationship.',
      'Each SQL file should state its question, apply explicit filters, and be easy to rerun.',
      'Build the analysis in stages and validate row counts before trusting a finding.',
    ],
  },
  {
    id: '1.14',
    part: 'eda',
    number: '1.14',
    title: 'EDA 1 - In-Demand Skills',
    subtitle: 'Counting what the market asks for',
    minutes: 9,
    lead: 'The first analysis question is simple to state: which skills appear most often in remote Data Engineer postings? Answering it requires one join path, one filter, and one aggregate. The interesting work is checking that the count means what you think it means.',
    objectives: [
      'Write a three-table join from postings through the bridge to skills.',
      'Count postings per skill for remote Data Engineer roles and return the top ten.',
      'Explain why the bridge table changes the row count and why that is intended here.',
      'Validate the result with independent checks before interpreting it.',
    ],
    topics: [{ title: 'EDA #1 - In-Demand Skills', length: '~9 mins' }],
    blocks: [
      { kind: 'p', text: 'A hiring manager cares about **skill demand**: how often a skill is requested. In this dataset, a skill is requested when a posting has a row in `skills_job_dim` linking that posting to a row in `skills_dim`. Demand is therefore a count of postings per skill, under the filters that define our market.' },
      { kind: 'h', text: 'Define the market first' },
      { kind: 'p', text: 'Three filters define the slice of data for all three project queries. We analyze postings where the short title is `Data Engineer`, the role is remote (`job_work_from_home = TRUE`), and, when we analyze salary, the posting has a yearly salary. For this first query, salary is not required: a posting still tells us which skills are in demand even when the employer did not publish pay.' },
      { kind: 'code', lang: 'sql', label: 'Start with the filtered fact table', code: `SELECT
    COUNT(*) AS remote_de_jobs
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND job_work_from_home = TRUE;`, caption: 'Run this first. It gives the denominator: the number of job postings in scope.' },
      { kind: 'h', text: 'Follow the relationship through the bridge' },
      { kind: 'p', text: 'The fact table has no skill column. A job can need many skills, and a skill can appear in many jobs, so the relationship is many-to-many. `skills_job_dim` stores one row for each valid job-skill pair. Join from the fact table to the bridge on `job_id`, then join the bridge to `skills_dim` on `skill_id`.' },
      { kind: 'p', text: 'The joins use `INNER JOIN`. A posting with no listed skills will not appear in the result, and that is correct: it contributes no evidence about any particular skill. A skill that no posting requests also drops out, which is correct for a demand ranking.' },
      { kind: 'h', text: 'The complete query' },
      { kind: 'code', lang: 'sql', label: '01_top_demanded_skills.sql', code: `/*
Question: Which skills appear most often in remote Data Engineer postings?
Scope: job_title_short = 'Data Engineer' AND job_work_from_home = TRUE
Output: the ten skills with the largest number of postings.
*/

SELECT
    sd.skills,
    COUNT(*) AS demand_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE
    jpf.job_title_short = 'Data Engineer'
    AND jpf.job_work_from_home = TRUE
GROUP BY
    sd.skills
ORDER BY
    demand_count DESC
LIMIT 10;`, caption: 'The query groups matching job-skill rows by skill name and sorts the groups from largest to smallest.' },
      { kind: 'p', text: 'Read the clauses from the inside out. The `WHERE` clause first keeps only remote Data Engineer postings. Each surviving posting is joined to its skill rows. `GROUP BY sd.skills` collects all rows that refer to the same skill, and `COUNT(*)` counts the rows in each group. One row in the joined result is one posting-skill pair, so the count is the number of postings requesting that skill.' },
      { kind: 'h', text: 'Read the result' },
      { kind: 'table', caption: 'Top ten skills by demand, remote Data Engineer postings (verified course result)', headers: ['Rank', 'Skill', 'Postings', 'What it signals'], rows: [
        ['1', 'sql', '29,221', 'The default language of analytical work; almost every posting expects it.'],
        ['2', 'python', '28,776', 'The main general-purpose language for pipelines, automation, and data processing.'],
        ['3', 'aws', '17,823', 'The leading cloud platform in this slice of the market.'],
        ['4', 'azure', '14,143', 'The second major cloud platform; strong demand alongside AWS.'],
        ['5', 'spark', '12,799', 'Large-scale data processing remains a core engineering tool.'],
        ['6', 'airflow', '9,996', 'Workflow orchestration: scheduling and monitoring pipelines.'],
        ['7', 'snowflake', '8,639', 'Cloud data warehousing.'],
        ['8', 'databricks', '8,183', 'A managed platform for Spark, notebooks, and lakehouse workloads.'],
        ['9', 'java', '7,267', 'A common language in large-scale data infrastructure.'],
        ['10', 'gcp', '6,446', 'Google Cloud Platform rounds out the cloud demand.'],
      ] },
      { kind: 'p', text: 'Two patterns stand out. First, SQL and Python are in a tier of their own, each requested in roughly 29,000 postings and close to double the next skill. Second, the rest of the top ten is mostly infrastructure: clouds, processing engines, orchestrators, and warehouses. A data engineer is expected to move and operate data, not only query it.' },
      { kind: 'note', variant: 'key', title: 'Do not sum the demand counts', text: 'A single posting can request several skills, so the column adds up to more job-skill pairs than there are postings. The counts are meaningful per skill. They are not shares of a total and should never be shown as percentages that add to 100.' },
      { kind: 'h', text: 'Why not use COUNT(DISTINCT jpf.job_id)?' },
      { kind: 'p', text: 'Because the composite primary key on `(job_id, skill_id)` already guarantees at most one row per job-skill pair, `COUNT(*)` gives one count per posting. Using `COUNT(DISTINCT jpf.job_id)` would protect against duplicate bridge rows, but it also hides a data quality problem: if the bridge contained duplicates, you would want to know and fix the load, not silently correct the report.' },
      { kind: 'h', text: 'Validation before interpretation' },
      { kind: 'list', ordered: true, items: [
        '**Count the population.** Compare `COUNT(*)` of filtered postings with the first query made in this chapter. The demand counts must not exceed it for any skill.',
        '**Check the total for one skill.** Pick `sql` and run a separate count. It should equal the 29,221 shown above. A mismatch means a join or filter is wrong.',
        '**Look for missing names.** Query for rows where `sd.skills IS NULL`. There should be none after an inner join, and any result points to a broken dimension load.',
        '**Inspect ties at the cutoff.** `LIMIT 10` can drop a skill tied with rank ten. If ties matter for the story, mention the cutoff or use `FETCH FIRST 10 ROWS WITH TIES`.',
        '**Try one alternative slice.** Rerun without the remote filter or for `Senior Data Engineer`. The ranking should shift in plausible ways, not change randomly.',
      ] },
      { kind: 'quote', text: 'The query returns the answer. The checks decide whether you are allowed to believe it.' },
    ],
    terms: [
      { term: 'Inner join', definition: 'A join that returns only rows with a matching key on both sides.' },
      { term: 'Bridge table', definition: 'A table with one row per pair of related keys, used here for the many-to-many job-skill relationship.' },
      { term: 'Demand count', definition: 'In this project, the number of matching job postings that request a given skill.' },
      { term: 'Population', definition: 'The full set of rows that meet the filters of an analysis, before grouping.' },
    ],
    takeaways: [
      'Join jobs to skills through `skills_job_dim`; the bridge row represents one job-skill pair.',
      'SQL and Python lead remote Data Engineer demand, followed by cloud platforms, Spark, and orchestration tools.',
      'Demand counts overlap across skills, so they do not form parts of a whole.',
      'Compare counts with the filtered population and spot-check at least one skill before reporting the result.',
    ],
  },
  {
    id: '1.15',
    part: 'eda',
    number: '1.15',
    title: 'EDA 2 - Highest-Paying Skills',
    subtitle: 'Measuring pay without letting outliers run the story',
    minutes: 9,
    lead: 'Demand tells you what employers ask for. Pay tells you what they are willing to spend. This chapter changes the measure from a count to a median salary, adds a minimum demand threshold, and examines the tradeoff between a high salary and a small number of postings.',
    objectives: [
      'Compute the median yearly salary per skill for remote Data Engineer postings.',
      'Filter skill groups with a HAVING clause so tiny groups do not dominate the ranking.',
      'Explain why the median is usually safer than the mean for salary data.',
      'Describe the tradeoff between a skill that pays well and a skill that is widely requested.',
    ],
    topics: [{ title: 'EDA #2 - Highest-Paying Skills', length: '~9 mins' }],
    blocks: [
      { kind: 'p', text: 'The second question asks which skills are associated with the highest pay. We keep the same market filter as EDA #1, but now the measure is the yearly salary. Not every posting includes a salary, and salaries vary enormously, so the choice of summary statistic matters.' },
      { kind: 'h', text: 'Why median instead of mean?' },
      { kind: 'p', text: 'The **mean** adds every value and divides by the count. One unusually large salary can pull it far above what a typical posting offers. The **median** is the middle value when salaries are sorted. Half the values are at or below it and half are at or above it, so a few extreme values cannot move it much.' },
      { kind: 'table', caption: 'Two ways to summarize the same right-skewed pay data', headers: ['Property', 'Mean', 'Median'], rows: [
        ['How it is calculated', 'Sum divided by the number of non-NULL values', 'Middle value of the sorted non-NULL values'],
        ['Sensitivity to extreme values', 'High; one very large posting can move it', 'Low; extremes sit in the tails and do not change the middle'],
        ['Typical wording', '"The average posted salary"', '"The typical posted salary"'],
        ['Behavior with NULLs', 'Ignores NULLs', 'Ignores NULLs'],
      ] },
      { kind: 'p', text: 'Salary data is usually **right-skewed**: most postings sit in a broad middle range, while a smaller number of very senior or specialized roles pay much more. In that situation, the median describes the typical posting more honestly. DuckDB provides `MEDIAN()` directly, so no subquery or percentile trick is needed.' },
      { kind: 'h', text: 'The complete query' },
      { kind: 'code', lang: 'sql', label: '02_top_paying_skills.sql', code: `/*
Question: Which skills are linked to the highest median yearly salary
for remote Data Engineer postings?
Scope: remote Data Engineer postings; skills with at least 100 postings.
Output: the 25 highest median salaries with the posting count for context.
*/

SELECT
    sd.skills,
    ROUND(MEDIAN(jpf.salary_year_avg), 0) AS median_salary,
    COUNT(*) AS skill_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE
    jpf.job_title_short = 'Data Engineer'
    AND jpf.job_work_from_home = TRUE
GROUP BY
    sd.skills
HAVING
    COUNT(*) >= 100
ORDER BY
    median_salary DESC
LIMIT 25;`, caption: 'HAVING filters groups after aggregation. The WHERE clause filters rows before grouping.' },
      { kind: 'p', text: 'The join path is identical to EDA #1. What changed is the `SELECT` list and the threshold. `skill_count` is not decoration: a salary ranking without demand is incomplete, because a very high median from a small group is easy to produce by chance.' },
      { kind: 'note', variant: 'warn', title: 'NULL salaries and the demand count', text: '`MEDIAN(salary_year_avg)` ignores postings where salary is NULL, but `COUNT(*)` still counts those postings. That means `skill_count` measures total posting demand, not the number of postings with pay data. If you want the threshold to apply only to postings with a salary, add `AND jpf.salary_year_avg IS NOT NULL` to the WHERE clause and say so in the README.' },
      { kind: 'h', text: 'Read the result' },
      { kind: 'table', caption: 'Highest-paying skills, remote Data Engineer postings with at least 100 postings (selected rows from the verified result)', headers: ['Skill', 'Median yearly salary', 'Postings', 'Interpretation'], rows: [
        ['rust', '$210,000', '232', 'Highest median pay, but a much smaller share of demand than SQL or Python.'],
        ['terraform', '$184,000', '3,248', 'Infrastructure as code with both high pay and substantial demand.'],
        ['golang', '$184,000', '912', 'A systems language tied to backend and platform engineering.'],
        ['spring', '$175,500', '364', 'Java application framework often found in large enterprise systems.'],
        ['neo4j', '$170,000', '277', 'Graph database niche with a small, well-paid group.'],
        ['gdpr', '~$169,616', '582', 'A privacy regulation; likely linked to senior governance-heavy roles.'],
        ['graphql', '$167,500', '445', 'API query language associated with specialized platform work.'],
        ['kubernetes', '$150,500', '4,202', 'Container orchestration with strong demand and high pay.'],
        ['airflow', '$150,000', '9,996', 'Orchestration tool that also appears near the top of the demand ranking.'],
      ] },
      { kind: 'p', text: 'The very top of this table is not a simple list of things every beginner should learn. Rust, Neo4j, Spring, and GDPR are associated with particular kinds of engineering or governance roles. A skill can have a high median salary because it appears in senior postings, because the employer is in a high-paying industry, or because the skill is genuinely scarce. The query alone cannot tell us which explanation is correct.' },
      { kind: 'h', text: 'The demand-pay tradeoff' },
      { kind: 'p', text: 'Compare the top of this table with the demand table. Some highly paid skills, such as Rust, GraphQL, and Spring, appear in a few hundred postings. Others, such as Terraform, Kubernetes, and Airflow, combine six-figure medians with thousands of postings. For a learner, those overlapping skills are more useful signals than a niche tool at the top of a single ranking.' },
      { kind: 'note', variant: 'key', title: 'Thresholds are analytical choices', text: 'A minimum of 100 postings is not a law of statistics. Lower it and niche skills with unstable medians will fill the list. Raise it and specialized skills disappear. State the threshold next to the result so the reader can judge how selective the ranking is.' },
      { kind: 'h', text: 'Robustness checks' },
      { kind: 'list', ordered: true, items: [
        '**Change the threshold.** Run the query with 50, 100, and 500. Which names stay near the top? Stable names are safer conclusions than names that appear only at the lowest threshold.',
        '**Count the salary sample.** Add `COUNT(salary_year_avg) AS salary_count` next to `skill_count`. The two numbers differ when a skill has postings without pay data.',
        '**Compare mean and median.** Select both `AVG(salary_year_avg)` and `MEDIAN(salary_year_avg)`. Large gaps point to skew or outliers.',
        '**Inspect the raw postings for one skill.** Look at 20 known postings that require terraform or rust. Ask whether the pay pattern makes sense for those job titles.',
      ] },
      { kind: 'quote', text: 'A high median salary is a clue about a labor market, not a promise to the person who learns the skill.' },
    ],
    terms: [
      { term: 'Median', definition: 'The middle value of an ordered set of numbers; half the values are at or below it.' },
      { term: 'Mean', definition: 'The arithmetic average, calculated as the sum of values divided by their count.' },
      { term: 'Right-skewed data', definition: 'A distribution with a long tail of unusually high values.' },
      { term: 'HAVING', definition: 'A SQL clause that filters groups after GROUP BY and aggregate functions have been applied.' },
      { term: 'Threshold', definition: 'A minimum or maximum cutoff used to keep a group large enough or relevant enough to report.' },
    ],
    takeaways: [
      'Use the median to summarize typical salary when high outliers could distort the mean.',
      'HAVING filters aggregated groups; WHERE filters rows before grouping.',
      'Rust tops median pay in this dataset, while Terraform, Kubernetes, and Airflow combine high pay with stronger demand.',
      'Report the demand threshold and sample size with every salary ranking.',
    ],
  },
  {
    id: '1.16',
    part: 'eda',
    number: '1.16',
    title: 'EDA 3 - Most Optimal Skills',
    subtitle: 'Combining demand and pay with a transparent score',
    minutes: 15,
    lead: 'Demand and pay give two different rankings. A learner needs a way to think about both at once. This chapter builds a simple combined score, explains every design choice in it, and then asks the most important question: how much should one number be trusted?',
    objectives: [
      'Build a single query that computes median salary, demand, and a combined optimal score per skill.',
      'Explain how the natural logarithm compresses demand and why the score divides by one million.',
      'Interpret the top of the optimal-skill ranking without treating it as career advice.',
      'Test how sensitive the ranking is to thresholds, transformations, and filters.',
    ],
    topics: [{ title: 'EDA #3 - Most Optimal Skills', length: '~15 mins' }],
    blocks: [
      { kind: 'p', text: 'The first query rewards frequency. The second rewards pay. A skill that pays $180,000 but appears in 120 postings lives in a different market from a skill that appears in 1,000 postings at $135,000. The third query makes that tradeoff explicit with a **composite score**: a single number built from both measures.' },
      { kind: 'h', text: 'Three inputs and a formula' },
      { kind: 'p', text: 'For each skill, the query computes three things: the number of postings that request it, its median yearly salary, and a score built from those two values. In this project, the score is defined as follows.' },
      { kind: 'code', lang: 'text', label: 'Optimal score', code: `optimal_score = LN(demand_count) * median_salary / 1_000_000

demand_count  = number of matching remote Data Engineer postings requesting the skill
median_salary = median yearly salary across matching postings with a non-NULL salary
threshold     = demand_count >= 100` },
      { kind: 'p', text: 'The division by `1_000_000` only rescales the output so the numbers are easy to read. It does not change the ranking. The meaningful choices are the logarithm and the multiplication by median salary.' },
      { kind: 'h', text: 'Why the logarithm?' },
      { kind: 'p', text: 'Without a transformation, multiplying demand by salary would let raw frequency dominate: the gap between 1,000 postings and 100 postings is a factor of ten, while the gap between $130,000 and $180,000 is only about 1.4. Taking the **natural logarithm** turns that tenfold demand gap into an additive difference of about 2.3. Additional postings still raise the score, but each extra posting adds less than the one before. This is a simple model of diminishing returns: the hundredth posting says less about a skill than the tenth.' },
      { kind: 'p', text: 'Other transformations are possible. You could rank each skill by percentile for demand and pay and add the two ranks. You could standardize both measures into z-scores. Each choice encodes a different judgment about how much demand should matter compared with salary. The logarithm is attractive here because it is simple, transparent, and keeps the score in familiar units once multiplied by dollars.' },
      { kind: 'h', text: 'The complete query' },
      { kind: 'code', lang: 'sql', label: '03_optimal_skills.sql', code: `/*
Question: Which skills balance strong demand with high median pay
for remote Data Engineer postings?
Scope: remote Data Engineer postings with a yearly salary,
and skills with at least 100 postings.
Output: 25 skills ordered by the combined optimal score.
*/

SELECT
    sd.skills,
    ROUND(MEDIAN(jpf.salary_year_avg), 1) AS median_salary,
    COUNT(*) AS demand_count,
    ROUND(LN(COUNT(*)), 1) AS ln_demand_count,
    ROUND(
        LN(COUNT(*)) * MEDIAN(jpf.salary_year_avg) / 1_000_000,
        2
    ) AS optimal_score
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE
    jpf.job_title_short = 'Data Engineer'
    AND jpf.job_work_from_home = TRUE
    AND jpf.salary_year_avg IS NOT NULL
GROUP BY
    sd.skills
HAVING
    COUNT(*) >= 100
ORDER BY
    optimal_score DESC
LIMIT 25;`, caption: 'All aggregate expressions in the SELECT list use the same grouping and filters.' },
      { kind: 'p', text: 'There are four guards in the query. The `WHERE` clause fixes the role, work arrangement, and availability of a yearly salary. The `INNER JOIN` path limits rows to postings that list skills. The `HAVING` clause removes small groups. Finally, `ORDER BY optimal_score DESC` ranks the survivors.' },
      { kind: 'note', variant: 'warn', title: 'Do not repeat the rounding too early', text: 'The query displays `ln_demand_count` and `optimal_score` with `ROUND()`, but the ordering should use the unrounded score. If two skills are close, rounding first could change their order. In this query the expression in ORDER BY is evaluated before the display rounding, which is the right behavior.' },
      { kind: 'h', text: 'Read the result' },
      { kind: 'table', caption: 'Top skills by optimal score, remote Data Engineer postings with yearly salary and at least 100 postings (verified course result)', headers: ['Rank', 'Skill', 'Median salary', 'Demand', 'LN(demand)', 'Optimal score'], rows: [
        ['1', 'terraform', '$184,000', '193', '5.3', '0.98'],
        ['2', 'python', '$135,000', '1,133', '7.0', '0.95'],
        ['3', 'aws', '~$137,320', '783', '6.7', '0.92'],
        ['4', 'sql', '$130,000', '1,128', '7.0', '0.91'],
        ['5', 'airflow', '$150,000', '386', '6.0', '0.90'],
        ['6', 'spark', '$140,000', '503', '6.2', '0.87'],
        ['7', 'kafka', '$145,000', '292', '5.7', '0.83'],
      ] },
      { kind: 'p', text: 'The ranking tells a coherent story. Terraform has the highest score because its median salary is high and its demand is large enough to clear the threshold comfortably. Python and SQL score almost as well through much higher demand, even though their median salaries are lower. Airflow, Spark, and Kafka combine solid demand with above-average median pay.' },
      { kind: 'h', text: 'What the score does not tell you' },
      { kind: 'p', text: 'The word "optimal" sounds more definitive than the evidence allows. The score is optimal only with respect to the formula we chose and the slice of data we queried. It does not measure how easy a skill is to learn, how many open roles you personally qualify for, or whether salaries will stay at the same level.' },
      { kind: 'list', items: [
        '**The formula is a judgment.** A different weight on demand, or a different transformation, produces a different ranking. That is not a flaw in the SQL; it is a reason to show the method openly.',
        '**The data is observational.** A skill with a high median salary may be attached to senior roles. The query shows association, not the effect of learning the skill.',
        '**The slice is narrow.** Remote roles with a yearly salary are not the whole market. On-site roles, hourly postings, and other job titles are excluded on purpose.',
        '**The threshold shapes the list.** A minimum of 100 postings drops specialized skills that could matter in a particular niche.',
        '**Rounding is not evidence.** A score of 0.98 does not mean Terraform is 3% better than Python. It is an ordering device, not a unit of value.',
      ] },
      { kind: 'note', variant: 'key', title: 'A model answer should include its limits', text: 'In the README, present the score as "a transparent heuristic for balancing demand and median pay," not as a prediction. Name the filters, the threshold, and at least one alternative interpretation.' },
      { kind: 'h', text: 'Sensitivity checks to run yourself' },
      { kind: 'list', ordered: true, items: [
        '**Lower and raise the threshold.** Try 50 and 500 postings. Which skills remain near the top? A conclusion that survives reasonable threshold changes is stronger.',
        '**Swap median for mean.** Compare the rankings. Skills that jump when the mean is used may be driven by a small number of very high salaries.',
        '**Remove the logarithm.** Multiply raw demand by median salary. The top skills should shift toward the most frequently requested ones. Explain why.',
        '**Change the role filter.** Rerun for `Senior Data Engineer` or remove the role filter. Note how the top skills and median salaries move.',
        '**Inspect one surprising row.** For example, look at 10 postings requesting terraform and read the job titles. Explain what kind of role creates the high median.',
      ] },
      { kind: 'quote', text: 'A ranking is an argument. Show the evidence, state the rule, and invite the reader to test it.' },
    ],
    terms: [
      { term: 'Composite score', definition: 'A single number calculated from two or more measures to compare items on several criteria at once.' },
      { term: 'Natural logarithm', definition: 'A logarithm with base e, commonly written LN, that compresses large multiplicative differences into smaller additive steps.' },
      { term: 'Diminishing returns', definition: 'The idea that each additional unit of an input adds less to the outcome than the previous unit.' },
      { term: 'Sensitivity analysis', definition: 'Rerunning an analysis with different reasonable choices to see whether the conclusions stay stable.' },
      { term: 'Observational data', definition: 'Data recorded without controlling the conditions, so patterns show association rather than cause.' },
    ],
    takeaways: [
      'The optimal score combines `LN(demand_count)` with median salary and applies a minimum demand threshold of 100 postings.',
      'The logarithm stops raw popularity from overwhelming salary differences; dividing by one million only makes the score easier to read.',
      'Terraform, Python, AWS, SQL, and Airflow lead the verified ranking, but the ordering depends on the chosen formula and filters.',
      'Use sensitivity checks and state the limits of the score in the README.',
    ],
  },
  {
    id: '1.17',
    part: 'eda',
    number: '1.17',
    title: 'README.md Build',
    subtitle: 'Write the page that makes the project usable',
    minutes: 16,
    lead: 'A repository is not finished when the queries run. A reader needs to know what question you asked, what data you used, and what you found. The README is the front door of the project, and Markdown is the simple markup language used to build it.',
    objectives: [
      'Use Markdown headings, lists, links, tables, code blocks, and images.',
      'Structure a SQL project README so a hiring manager can understand it in two minutes.',
      'Write findings that pair a claim with a specific number and query file.',
      'Add clear run instructions without exposing credentials.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'README.md Intro', length: '~2 mins' },
      { title: 'Markdown Basics', length: '~7 mins' },
      { title: 'README.md Build', length: '~7 mins' },
    ],
    blocks: [
      { kind: 'p', text: 'A **README** is the file GitHub shows when someone opens your repository. It is a short manual, a summary, and an argument for why the project matters. In a data portfolio, the README often makes the first impression before anyone reads a single line of SQL.' },
      { kind: 'h', text: 'Markdown in five minutes' },
      { kind: 'p', text: 'Markdown uses plain text with a few symbols for structure. The file name ends in `.md`. GitHub turns the markup into formatted headings, lists, tables, links, and code blocks.' },
      { kind: 'table', caption: 'Common Markdown elements', headers: ['Element', 'Syntax', 'Use it for'], rows: [
        ['Heading', '# Title, ## Section, ### Subsection', 'A hierarchy from project title down to details'],
        ['Bold', '**important**', 'Key terms and the main result'],
        ['Link', '[text](https://example.com)', 'Dataset, course, profile, or source'],
        ['Bulleted list', '- item', 'Scannable points such as deliverables or tools'],
        ['Numbered list', '1. item', 'Ordered steps such as how to run the project'],
        ['Inline code', '`column_name`', 'SQL keywords, file names, and column names'],
        ['Code block', 'Three backticks, optional language, then code', 'SQL queries and terminal commands'],
        ['Table', 'Pipes and a separator row of dashes', 'Small comparisons and findings'],
        ['Image', '![alt text](path/to/image.png)', 'Charts with a meaningful description'],
      ] },
      { kind: 'p', text: 'A fenced code block starts and ends with three backticks. You can put a language name after the opening fence, such as `sql`, `bash`, or `markdown`, so the code is colored correctly on GitHub.' },
      { kind: 'code', lang: 'text', label: 'Markdown example', code: `# SQL EDA: The Data Engineer Job Market

## Questions
- Which skills are most in demand for remote Data Engineer roles?
- Which skills are linked to the highest median salary?
- Which skills balance demand and pay?

## Data model
![Star schema](images/star_schema.png)

## Key findings
| Question | Query | Finding |
|---|---|---|
| Demand | 01_top_demanded_skills.sql | SQL and Python lead, with about 29,000 postings each. |

## How to run
1. Attach the course database in MotherDuck or DuckDB.
2. Run each SQL file in order.
3. Compare your output with the results in this README.`, caption: 'Markdown uses a small set of symbols. The structure does the work.' },
      { kind: 'h', text: 'The anatomy of a project README' },
      { kind: 'p', text: 'Use the README like a short paper. A busy reader should get the question, the method, and the answer before scrolling twice. The sections below are a reliable structure for an analytical SQL project.' },
      { kind: 'code', lang: 'text', label: 'README outline', code: `# Title: The question and data in one line

One-paragraph summary: what I analyzed, how, and the most important result.

## Executive summary
- Scope: how many queries, which role, which market slice
- Method: joins, aggregations, filters, and the combined score
- Key findings: three short bullets with numbers
- Link to the three SQL files

## Problem and context
Who cares about this question, and why? Describe the market and the data.

## Data model
Show the star schema. List the fact, dimension, and bridge tables.
State the grain of the main fact table.

## Repository structure
List each file and what it does.

## Analysis and results
For each question:
1. State the question.
2. Explain the query in two or three sentences.
3. Show a small results table or chart.
4. Write two or three sentences of interpretation.

## How to run
List the tools, connection step, and the order to run the SQL files.
Do not include passwords, tokens, or private connection strings.

## Limitations and next steps
Name the filters, missing salaries, and assumptions. Suggest one extension.

## Credits
Credit the course, dataset, and any images you did not create.`, caption: 'Delete or merge sections for a smaller project, but keep the order: question, method, result, limits.' },
      { kind: 'h', text: 'Write findings, not file descriptions' },
      { kind: 'p', text: 'A weak README says, "The first query joins three tables and uses GROUP BY." A strong README says what the query revealed and why it matters. The query technique can follow in one sentence for a technical reader.' },
      { kind: 'table', caption: 'Turn a result into a finding', headers: ['Weak description', 'Stronger finding'], rows: [
        ['Used INNER JOIN and GROUP BY to count skills.', 'SQL and Python appear in about 29,000 remote Data Engineer postings, nearly twice as often as AWS.'],
        ['Calculated median salary and used HAVING.', 'Among skills with at least 100 postings, Terraform and Golang have the highest medians after Rust, at $184,000.'],
        ['Created an optimal score with LN.', 'Terraform, Python, and AWS lead the combined score, but SQL and Python win on demand and Terraform wins on pay.'],
      ] },
      { kind: 'note', variant: 'tip', title: 'Make numbers easy to verify', text: 'Next to every finding, name the SQL file that produces it. A reader who doubts a claim should be able to open the file, run it, and compare the output.' },
      { kind: 'h', text: 'Document the method and the limits' },
      { kind: 'p', text: 'The README should make the analysis reproducible. Include which tables you used, how remote roles are defined, and which postings were excluded because salary was missing. Explain the minimum of 100 postings and the exact optimal-score formula. Then state two limitations, such as missing salaries or the difference between remote and on-site roles.' },
      { kind: 'note', variant: 'warn', title: 'Never put secrets in a README', text: 'Do not commit passwords, API keys, MotherDuck tokens, or private connection strings. The course database is attached with a read-only share identifier, which is safe to show. Any personal credential belongs in an environment variable or a local file excluded by `.gitignore`.' },
      { kind: 'h', text: 'A final README checklist' },
      { kind: 'list', items: [
        'The title and first paragraph state the question and dataset.',
        'Three key findings are visible near the top.',
        'The data model image or table explains the join path.',
        'At least one output table or chart appears for each question.',
        'The run instructions are numbered and tested on a clean session.',
        'Limitations are stated honestly, without undermining the work.',
        'The course and dataset sources are credited.',
        'Links and image paths work when the repository is viewed on GitHub.',
      ] },
    ],
    terms: [
      { term: 'README.md', definition: 'A Markdown file at the root of a repository that explains the project.' },
      { term: 'Markdown', definition: 'A lightweight plain-text markup language for formatting documents.' },
      { term: 'Fenced code block', definition: 'A block of text between two lines of three backticks, optionally labeled with a language.' },
      { term: 'Reproducible', definition: 'Able to be rerun by another person with the same inputs and steps to obtain the same results.' },
    ],
    takeaways: [
      'A README is a short paper: question, method, findings, limits, and run steps.',
      'Markdown headings, lists, tables, and code blocks make a repository easy to scan.',
      'Pair every finding with a number and the SQL file that produces it.',
      'Keep secrets out of the README and commit history.',
    ],
  },
  {
    id: '1.18',
    part: 'eda',
    number: '1.18',
    title: 'Git & GitHub, Part 1',
    subtitle: 'Put the project under version control and publish it',
    minutes: 36,
    lead: 'You have three SQL files and a README. Git records how those files change over time, and GitHub hosts the repository so others can read it. This chapter covers the daily loop: edit, stage, commit, and push.',
    objectives: [
      'Distinguish Git from GitHub and describe the working tree, staging area, and repository.',
      'Initialize a repository, make commits, and inspect the history.',
      'Create a remote repository, connect it to a local repository, and push changes.',
      'Pull remote changes safely and handle the errors that commonly appear.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '~1 min' },
      { title: 'Git vs. GitHub', length: '~5 mins' },
      { title: 'Homebrew & Git Install (Mac Users Only)', length: '~3 mins' },
      { title: 'Git Setup (git config)', length: '~2 mins' },
      { title: 'Create Local Repository (git init, add, commit)', length: '~13 mins' },
      { title: 'GitHub Setup w/ Remote Repository', length: '~2 mins' },
      { title: 'Push & Pull Repo w/ GitHub (git push, git pull)', length: '~10 mins' },
      { title: 'Lesson Problems Note', kind: 'note' },
    ],
    blocks: [
      { kind: 'p', text: '**Git** is a version control system that runs on your computer. **GitHub** is a website that hosts Git repositories and adds collaboration tools. You can use Git without GitHub, but GitHub needs a Git repository to receive your work.' },
      { kind: 'h', text: 'The three places your work lives' },
      { kind: 'p', text: 'A Git project has three local areas, plus an optional remote copy. The **working tree** is the folder you edit. The **staging area** is a holding zone for the exact changes that will go into the next commit. The **repository** stores committed snapshots and their history. The staging area lets you choose which changes belong together in one commit; the remote copy on GitHub receives those commits when you push.' },
      { kind: 'table', caption: 'The daily Git loop', headers: ['Area', 'What it holds', 'Command that moves work there'], rows: [
        ['Working tree', 'Current edited files', 'You edit files in your editor.'],
        ['Staging area', 'Changes selected for the next commit', 'git add file.sql'],
        ['Local repository', 'Committed snapshots and history', 'git commit -m "message"'],
        ['Remote repository', 'A copy hosted on GitHub', 'git push'],
      ] },
      { kind: 'p', text: 'A **commit** is a snapshot with a unique ID, an author, a time, a message, and a link to its parent commit. A **branch** is a movable pointer to a commit. The default branch is usually named `main`. A **remote** is a named URL for another copy of the repository; the conventional name for the GitHub copy is `origin`.' },
      { kind: 'h', text: 'Install and identify yourself' },
      { kind: 'p', text: 'On macOS, install Git with Homebrew using `brew install git`, or let the system prompt install the command line developer tools. On Windows, install Git for Windows and use Git Bash or PowerShell. Check the installation and set the name and email that will appear in every commit.' },
      { kind: 'code', lang: 'bash', label: 'Check Git and set your identity', code: `git --version

git config --global user.name "Your Name"
git config --global user.email "you@example.com"

git config --list`, caption: 'Set the email you use on GitHub if you want commits linked to your profile.' },
      { kind: 'h', text: 'Create the local repository' },
      { kind: 'p', text: 'Move into the project folder that contains your SQL files and README. Run `git init` once. Then check `git status` to see which files are untracked. Stage the files you want and commit them with a message that describes the change.' },
      { kind: 'code', lang: 'bash', label: 'First commit', code: `cd sql_eda_project
git init
git status

git add README.md 01_top_demanded_skills.sql 02_top_paying_skills.sql 03_optimal_skills.sql
git commit -m "Add Project 1 queries and README"

git log --oneline` },
      { kind: 'p', text: 'If your initial branch is named `master` and you prefer `main`, rename it with `git branch -M main`. Inspecting `git status` before every `git add` is a simple habit that prevents committing generated files or secrets by accident.' },
      { kind: 'h', text: 'Create the GitHub repository and connect it' },
      { kind: 'p', text: 'Create an empty public repository on GitHub. Do not initialize it with a README, license, or `.gitignore` if your local repository already has commits; two unrelated histories are harder for a beginner to merge. Copy the repository URL and add it as the `origin` remote.' },
      { kind: 'code', lang: 'bash', label: 'Connect and push', code: `# Replace YOUR_USERNAME with your GitHub handle.
git remote add origin https://github.com/YOUR_USERNAME/sql-de-project-1.git
git remote -v

git branch -M main
git push -u origin main` },
      { kind: 'p', text: 'The `-u` flag records `origin/main` as the upstream branch for your local `main`. After that first push, `git push` and `git pull` work without repeating the remote name and branch from that branch.' },
      { kind: 'h', text: 'Push and pull' },
      { kind: 'p', text: '`git push` uploads local commits to the remote. `git pull` downloads remote commits and integrates them into your current local branch. Pull before you start work if someone else may have changed the repository, and pull before you push to avoid a rejected update.' },
      { kind: 'code', lang: 'bash', label: 'The full working loop', code: `# Start from the latest remote state
git pull

# Edit files, then inspect and stage
git status
git diff
git add README.md

# Save and publish
git commit -m "Document the optimal skills result"
git push` },
      { kind: 'note', variant: 'tip', title: 'Commit messages that help later', text: 'Finish the sentence "This commit will ..." Use a short imperative summary: `Add demand query`, `Fix remote filter in README`, or `Document salary threshold`. Avoid messages such as `update` or `final final`.' },
      { kind: 'h', text: 'When commands fail' },
      { kind: 'table', caption: 'Common first-repository errors', headers: ['Message or symptom', 'Likely cause', 'Safe response'], rows: [
        ['fatal: not a git repository', 'git init was not run in this folder, or you are in the wrong folder.', 'Run pwd, change to the project folder, and run git init.'],
        ['remote origin already exists', 'A remote named origin is already configured.', 'Run git remote -v to inspect it, then git remote set-url origin <url> if it is wrong.'],
        ['rejected ... fetch first', 'The remote has commits that your local branch does not have.', 'Run git pull, resolve any conflict, commit, then push again.'],
        ['Updates were rejected because the remote contains work you did not have', 'The GitHub repository was created with a README or other file.', 'Pull with git pull --rebase origin main, resolve conflicts, then push.'],
        ['Author identity unknown', 'user.name and user.email are not set.', 'Run the two git config commands from this chapter.'],
      ] },
      { kind: 'note', variant: 'warn', title: 'Do not reach for destructive commands', text: 'If a push is rejected, do not use `git push --force` on a shared or published repository. Force-pushing can erase commits you have not seen. Pull, inspect the difference, and make a new commit or resolve the conflict.' },
      { kind: 'note', variant: 'history', title: 'About the lesson problems', text: 'The problems below walk through a complete first-repository workflow. Use a practice folder or your real project, and replace the example username and URLs with your own. The GitHub steps can be done on the website or with the GitHub CLI.' },
    ],
    terms: [
      { term: 'Repository', definition: 'A project folder whose history is tracked by Git.' },
      { term: 'Commit', definition: 'A saved snapshot of staged changes with a message and a unique identifier.' },
      { term: 'Staging area', definition: 'The index of changes selected for the next commit.' },
      { term: 'Remote', definition: 'A named reference to another copy of the repository, usually on GitHub.' },
      { term: 'Upstream branch', definition: 'The remote branch that a local branch tracks for push and pull operations.' },
    ],
    practiceNote: 'Use a practice repository for these problems. Commands that create a GitHub repository require your own GitHub account; use placeholders if you are only practicing locally.',
    problems: [
      {
        id: '1.18.1',
        title: 'Project Directory and Git Initialization',
        level: 'easy',
        prompt: 'Create a new folder named `sql_eda_project`, move into it, initialize a Git repository, and display its status. What should Git report before you add any files?',
        hint: 'Use `mkdir`, `cd`, and `git init` in that order.',
        answer: `mkdir sql_eda_project
cd sql_eda_project
git init
git status`,
        lang: 'bash',
        explain: '`git init` creates the hidden `.git` directory that stores history. `git status` should say that you are on the initial branch with no commits yet and that there is nothing to commit.',
      },
      {
        id: '1.18.2',
        title: 'Staging and Committing Changes',
        level: 'easy',
        prompt: 'Assume `README.md` and `01_top_demanded_skills.sql` exist in the repository. Stage both files and commit them with the message `Add demand analysis query and README`. Then confirm the working tree is clean.',
        hint: 'Stage by name rather than using `git add .`, then run `git status` after committing.',
        answer: `git add README.md 01_top_demanded_skills.sql
git commit -m "Add demand analysis query and README"
git status`,
        lang: 'bash',
        explain: '`git add` copies the selected file versions into the staging area. `git commit` records those staged versions as one snapshot. The final status should report a clean working tree.',
      },
      {
        id: '1.18.3',
        title: 'Inspecting and Committing Changes',
        level: 'easy',
        prompt: 'You edit `01_top_demanded_skills.sql` to clarify a comment. Inspect the unstaged change, stage only that file, commit it with the message `Clarify demand query comments`, and show the last three commits in one-line format.',
        hint: '`git diff` shows unstaged changes. `git log --oneline` shows compact history.',
        answer: `git status
git diff
git add 01_top_demanded_skills.sql
git commit -m "Clarify demand query comments"
git log --oneline -3`,
        lang: 'bash',
        explain: '`git diff` lets you review exactly what changed before saving it. Staging only the intended file keeps the commit focused. `git log --oneline -3` confirms the new commit is at the top of the history.',
      },
      {
        id: '1.18.4',
        title: 'Creating a Remote GitHub Repository',
        level: 'project',
        prompt: 'Create an empty public GitHub repository named `sql-de-project-1` with a short description. Do not add a README, license, or `.gitignore` because the local repository already contains files. You may use the GitHub website or the GitHub CLI.',
        hint: 'With the GitHub CLI, `gh repo create` accepts `--public` and `--description`. Without the CLI, use the New repository form on GitHub.',
        answer: `# Option A: GitHub CLI
gh repo create sql-de-project-1 \\
  --public \\
  --description "SQL exploratory data analysis of the data engineering job market"

# Option B: on github.com, create an empty repository named sql-de-project-1
# and leave "Add a README", "Add .gitignore", and "Choose a license" blank.`,
        lang: 'bash',
        explain: 'An empty remote avoids two unrelated Git histories. The CLI command creates the repository on GitHub without adding an initial commit. If you use the web form, the repository URL is shown after creation.',
      },
      {
        id: '1.18.5',
        title: 'Connecting to Remote Repository',
        level: 'project',
        prompt: 'In your local `sql_eda_project` repository, connect the empty GitHub repository as the `origin` remote, ensure the local branch is named `main`, push it, and set the upstream branch. Verify the remote URL afterward.',
        hint: 'Use `git remote add origin <url>`, `git branch -M main`, and `git push -u origin main`.',
        answer: `git remote add origin https://github.com/YOUR_USERNAME/sql-de-project-1.git
git remote -v
git branch -M main
git push -u origin main
git remote -v`,
        lang: 'bash',
        explain: '`git remote add origin` gives the GitHub URL a short name. `git branch -M main` renames the current branch. `git push -u origin main` uploads the commits and records `origin/main` as the upstream so later pushes and pulls can omit those arguments.',
      },
      {
        id: '1.18.6',
        title: 'Pulling Remote Changes with Git',
        level: 'project',
        prompt: 'A collaborator adds a short "How to run" section to `README.md` directly on GitHub. Bring that change into your local `main` branch, then show the last three commits. Why should you pull before making your next local commit?',
        hint: 'Make sure you are on `main`, pull from `origin`, and use `git log --oneline -3`.',
        answer: `git switch main
git pull origin main
git log --oneline -3`,
        lang: 'bash',
        explain: '`git pull` fetches the remote commit and merges it into the current local branch. Pulling first keeps local work based on the newest remote state and prevents a rejected push later. `git log --oneline -3` should show the collaborator commit at the top.',
      },
    ],
    takeaways: [
      'Git tracks history on your computer; GitHub hosts a copy and adds collaboration features.',
      'Stage selected changes with `git add`, snapshot them with `git commit`, and upload commits with `git push`.',
      'Connect a local repository to an empty remote with `git remote add origin`, then push with `-u`.',
      'Pull before you push, and never force-push to solve a rejected update on a shared repository.',
    ],
  },
  {
    id: '1.19',
    part: 'eda',
    number: '1.19',
    title: 'Project #1 Share',
    subtitle: 'Publish the work and explain why it matters',
    minutes: 7,
    lead: 'The analysis works, the README explains it, and the repository is under version control. The final step is to make the project easy to find and to tell its story in a short, honest post.',
    objectives: [
      'Push the finished README and queries so the repository is complete on GitHub.',
      'Check the repository as a visitor would see it.',
      'Write a concise project post that states the question, method, result, and link.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'GitHub Final Push - Add README.md', length: '~3 mins' },
      { title: 'LinkedIn - Project Share & Post', length: '~3 mins' },
    ],
    blocks: [
      { kind: 'p', text: 'Sharing a project is not bragging. It is a way to show your reasoning and invite useful feedback. A recruiter or another analyst should be able to open the repository, understand the question in a few seconds, and find the evidence without hunting.' },
      { kind: 'h', text: 'Final push checklist' },
      { kind: 'p', text: 'Confirm that the README is saved, that the tables and images render on GitHub, and that no temporary files or credentials are staged. Then make one final commit and push it.' },
      { kind: 'code', lang: 'bash', label: 'Publish the finished README', code: `git status
git add README.md
git commit -m "Complete Project 1 README with findings and run steps"
git push
git status` },
      { kind: 'p', text: 'Open the repository in a private browser window. Check the rendered README, click each file, and confirm that relative links and images load. If you added a chart, give it a real alt text description and mention in the caption what the axes show.' },
      { kind: 'h', text: 'Make the repository easy to scan' },
      { kind: 'list', items: [
        '**Keep the repository name clear.** `sql-de-project-1` or `sql-data-engineer-job-market` tells a visitor what the project is.',
        '**Add a short description on GitHub.** One sentence, such as "Exploratory SQL analysis of remote data engineering job postings."',
        '**Use topics or tags.** Add a few accurate ones such as `sql`, `duckdb`, `data-analysis`, and `data-engineering`.',
        '**Put the best finding at the top of the README.** Do not make the reader scroll to discover why the project exists.',
        '**Link to the source of the data and the course.** Credit builds trust and helps readers repeat your work.',
      ] },
      { kind: 'h', text: 'Tell the story in a short post' },
      { kind: 'p', text: 'A good project post has four parts: the question, the method, the main finding, and a link. Keep it specific. One clear number is stronger than five vague adjectives. Mention that the analysis uses real job posting data and state the limits if they affect the conclusion.' },
      { kind: 'code', lang: 'text', label: 'Project post template', code: `I analyzed remote Data Engineer job postings with SQL to answer
a practical question: which skills are worth learning first?

Using a star-schema warehouse in DuckDB, I measured three things:
1. Skill demand across remote Data Engineer postings.
2. Median yearly salary by skill, keeping skills with 100+ postings.
3. A combined score that balances demand with median pay.

What stood out:
- SQL and Python lead demand, with about 29,000 postings each.
- Rust has the highest median salary ($210K), but Terraform combines
  high pay ($184K) with much broader demand.
- Terraform, Python, and AWS top the combined score.

The project includes three SQL files, a data model, validation notes,
and a README with the full results:
https://github.com/YOUR_USERNAME/sql-de-project-1

Feedback and suggestions for the next analysis are welcome.` },
      { kind: 'note', variant: 'tip', title: 'Post the finding, not the dashboard screenshot', text: 'A single small table image can help, but the link matters more. Make sure the post can be understood without the image, and avoid claiming results that are not in the repository.' },
      { kind: 'note', variant: 'warn', title: 'Check before you publish', text: 'Only quote numbers you reproduced yourself. If you changed the threshold, filter, or date range, say so. If your output differs from the course figures, investigate before sharing rather than hiding the difference.' },
      { kind: 'h', text: 'Share, listen, and iterate' },
      { kind: 'p', text: 'Send the link to one or two people who will ask real questions. Note the first question they ask; it often reveals what the README should explain better. Keep the project public so you can add a chart, a new query, or a clearer limitations section later. Each small improvement is another commit and another chance to explain your work.' },
    ],
    terms: [
      { term: 'Portfolio project', definition: 'A public piece of work that demonstrates practical skills to employers or peers.' },
      { term: 'Repository description', definition: 'A short GitHub summary that appears next to the repository name.' },
      { term: 'Alt text', definition: 'A short written description of an image for readers who cannot see it.' },
    ],
    takeaways: [
      'Finish with a clean commit, a rendered README, and a visitor-friendly repository.',
      'A project post states the question, method, key result, link, and limits in a few short paragraphs.',
      'Only share numbers you have reproduced and can explain.',
      'Use feedback to improve the README and the next version of the analysis.',
    ],
  },
];
