import type { Chapter } from './types';

export const productionCChapters: Chapter[] = [
  {
    id: '1.30',
    part: 'production',
    number: '1.30',
    title: 'Window Functions',
    subtitle: 'Rank, accumulate, and compare without collapsing rows',
    minutes: 34,
    lead: 'Aggregation collapses rows into groups. Many analytical questions need both at once: every row and a summary computed across a related set of rows. Window functions add that summary beside each row without removing it, which makes them the main tool for ranking, running totals, and comparisons over time.',
    objectives: [
      'Explain what a window is and how the `OVER` clause defines it.',
      'Use `PARTITION BY`, `ORDER BY`, and explicit frames to control which rows a function sees.',
      'Choose between `ROW_NUMBER`, `RANK`, `DENSE_RANK`, and `NTILE` for ranking tasks.',
      'Compute running totals and compare neighboring rows with `LAG`, `LEAD`, and `SUM` over a window.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'What are Window Functions?', length: '3 mins' },
      { title: 'Window Function Syntax', length: '3 mins' },
      { title: 'PARTITION BY', length: '5 mins' },
      { title: 'ORDER BY', length: '3 mins' },
      { title: 'PARTITION & ORDER BY', length: '6 mins' },
      { title: 'Aggregation Functions', length: '3 mins' },
      { title: 'Row & Rank Functions', length: '5 mins' },
      { title: 'Navigation Functions', length: '6 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'A regular aggregate such as `AVG(salary_year_avg)` turns many rows into one. A **window function** computes an aggregate or a positional value for each row, using a group of related rows called a **window**. The row stays in the result. That difference lets you place a salary next to the average salary for its role, or place a monthly count next to the previous month.'
      },
      { kind: 'h', text: 'A window is a moving group of rows' },
      {
        kind: 'p',
        text: 'You describe the window immediately after the function with an `OVER (...)` clause. `PARTITION BY` splits rows into independent groups. `ORDER BY` sorts rows inside each partition. An optional **frame** says which rows around the current row belong to the calculation. Without an `ORDER BY`, an aggregate window sees the whole partition.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Each posting beside the average for its role',
        code: `SELECT
    job_id,
    job_title_short,
    salary_year_avg,
    ROUND(AVG(salary_year_avg) OVER (
        PARTITION BY job_title_short
    ), 0) AS role_avg_salary,
    ROUND(salary_year_avg - AVG(salary_year_avg) OVER (
        PARTITION BY job_title_short
    ), 0) AS gap_to_role_avg
FROM job_postings_fact
WHERE job_title_short IN ('Data Engineer', 'Data Analyst', 'Data Scientist')
  AND salary_year_avg IS NOT NULL
ORDER BY job_title_short, salary_year_avg DESC
LIMIT 10;`,
        caption: 'Every posting keeps its own row. `PARTITION BY` restarts the average for each role.'
      },
      {
        kind: 'table',
        headers: ['Clause', 'Question it answers', 'Effect when omitted'],
        rows: [
          ['`PARTITION BY`', 'Which group of rows does this row belong to?', 'All rows form one partition.'],
          ['`ORDER BY`', 'In what order are rows inside the partition?', 'Aggregates see the whole partition; rank functions still require an order.'],
          ['Frame', 'Which rows relative to the current row are included?', 'With `ORDER BY`, the default is a running frame up to the current row and its peers.']
        ]
      },
      { kind: 'h', text: 'PARTITION BY and ORDER BY' },
      {
        kind: 'p',
        text: '`PARTITION BY` is like `GROUP BY` for a single column, except the result keeps every original row. Adding `ORDER BY` makes the window directional. For cumulative values, state the frame explicitly so the result does not depend on whether ties should be included together. `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` includes every earlier row plus the current row only.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Running salary total for each company',
        code: `SELECT
    company_id,
    job_id,
    job_posted_date,
    salary_year_avg,
    SUM(salary_year_avg) OVER (
        PARTITION BY company_id
        ORDER BY job_posted_date, job_id
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_salary_total
FROM job_postings_fact
WHERE salary_year_avg IS NOT NULL
ORDER BY company_id, job_posted_date, job_id
LIMIT 20;`,
        caption: 'Adding the unique `job_id` tie-breaker makes the order deterministic when two postings share a timestamp.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Default frames can surprise you',
        text: 'With `ORDER BY` and no frame, an aggregate window uses `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Rows with the same order value are peers, so a running total includes the whole peer group at once. This is also why `LAST_VALUE` with the default frame usually returns the current row. Write an explicit frame when the exact rows matter.'
      },
      { kind: 'h', text: 'Aggregate functions as windows' },
      {
        kind: 'p',
        text: 'Most aggregate functions work as window functions: `SUM`, `AVG`, `COUNT`, `MIN`, `MAX`, and in DuckDB also `MEDIAN` and others. You can mix them with ordinary columns and with other expressions. You cannot put a window function in `WHERE`, because `WHERE` runs before windows are calculated. Filter the base rows in a CTE or use DuckDB\'s `QUALIFY` clause for the window result.'
      },
      {
        kind: 'table',
        headers: ['Function', 'Result for the current row', 'Typical question'],
        rows: [
          ['`SUM(x) OVER (...)`', 'Sum of `x` across the window.', 'What is the running total for this company?'],
          ['`AVG(x) OVER (...)`', 'Average of `x` across the window.', 'How does this salary compare with its role average?'],
          ['`COUNT(*) OVER (...)`', 'Number of rows in the window.', 'How many postings does this role have in total?'],
          ['`MIN(x) OVER (...)` / `MAX(x) OVER (...)`', 'Smallest or largest value in the window.', 'What is the salary range for this title?']
        ]
      },
      { kind: 'h', text: 'Row and rank functions' },
      {
        kind: 'p',
        text: 'Ranking functions need an `ORDER BY` inside `OVER`, and they do not use a frame. `ROW_NUMBER` gives every row a unique number. `RANK` gives tied rows the same number and leaves a gap. `DENSE_RANK` gives tied rows the same number with no gap. `NTILE(n)` spreads ordered rows into `n` buckets as evenly as possible. Always add a unique tie-breaker to `ROW_NUMBER` so the result is repeatable.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'The three ranking functions side by side',
        code: `WITH ranked AS (
    SELECT
        job_id,
        job_title_short,
        salary_year_avg,
        ROW_NUMBER() OVER (
            PARTITION BY job_title_short
            ORDER BY salary_year_avg DESC, job_id
        ) AS row_num,
        RANK() OVER (
            PARTITION BY job_title_short
            ORDER BY salary_year_avg DESC
        ) AS rank_num,
        DENSE_RANK() OVER (
            PARTITION BY job_title_short
            ORDER BY salary_year_avg DESC
        ) AS dense_rank_num
    FROM job_postings_fact
    WHERE job_title_short IN ('Data Engineer', 'Data Analyst')
      AND salary_year_avg IS NOT NULL
)
SELECT *
FROM ranked
WHERE job_title_short = 'Data Engineer'
  AND row_num <= 5
ORDER BY row_num;`,
        caption: 'If two postings tie at $150,000, `RANK` jumps from 1 to 3 while `DENSE_RANK` gives both rows 2 and the next row 3.'
      },
      {
        kind: 'p',
        text: 'Filtering a rank is the classic **top-N per group** pattern. Use `ROW_NUMBER` when you need exactly N rows, and use `RANK` or `DENSE_RANK` when every tied row must be kept. DuckDB lets you write the filter directly with `QUALIFY ROW_NUMBER() OVER (...) <= 3`, but a CTE with a named rank column is easier to read and works in more database engines.'
      },
      { kind: 'h', text: 'Navigation functions: looking backward and forward' },
      {
        kind: 'p',
        text: 'Navigation functions read another row in the same window. `LAG(x, n, default)` returns the value from `n` rows before the current row; `LEAD` looks ahead. `FIRST_VALUE` and `LAST_VALUE` return values from the edges of the frame. These functions are how SQL expresses "the previous posting", "the next month", or "the best salary in this department".'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Month-over-month change in Data Engineer postings',
        code: `WITH monthly AS (
    SELECT
        DATE_TRUNC('month', job_posted_date)::DATE AS month_start,
        COUNT(*) AS posting_count
    FROM job_postings_fact
    WHERE job_title_short = 'Data Engineer'
      AND job_posted_date IS NOT NULL
    GROUP BY 1
)
SELECT
    month_start,
    posting_count,
    LAG(posting_count) OVER (ORDER BY month_start) AS previous_month_count,
    posting_count - LAG(posting_count) OVER (ORDER BY month_start) AS month_over_month_change,
    ROUND(
        100.0 * (posting_count - LAG(posting_count) OVER (ORDER BY month_start))
        / NULLIF(LAG(posting_count) OVER (ORDER BY month_start), 0),
        1
    ) AS pct_change
FROM monthly
ORDER BY month_start;`,
        caption: '`LAG` returns NULL on the first month because there is no earlier row in the window.'
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Name a window that you reuse',
        text: 'If several expressions share the same `OVER` definition, DuckDB supports a named window: `SELECT salary_year_avg, AVG(salary_year_avg) OVER w AS role_avg FROM job_postings_fact WINDOW w AS (PARTITION BY job_title_short)`. Named windows shorten long queries, though plain `OVER` clauses are often clearer in teaching code.'
      },
      {
        kind: 'p',
        text: 'Window functions evaluate after `FROM`, `WHERE`, `GROUP BY`, and `HAVING`, and before `DISTINCT`, `ORDER BY`, and `LIMIT`. That order explains two rules. First, you filter rows before the window sees them, so putting `salary_year_avg IS NOT NULL` in `WHERE` changes the average. Second, you cannot filter on a window result in `WHERE`; wrap the query in a CTE or use `QUALIFY`.'
      }
    ],
    terms: [
      { term: 'Window', definition: 'The set of rows that a window function reads for the current row, defined by `OVER`.', },
      { term: 'Partition', definition: 'A group of rows inside a window; calculations restart for each partition.' },
      { term: 'Frame', definition: 'A rule that selects which rows relative to the current row participate in a window calculation.' },
      { term: 'Peer group', definition: 'Rows with the same `ORDER BY` values inside a window; they can cause a running frame to include several rows at once.' },
      { term: 'Top-N per group', definition: 'A query pattern that ranks rows inside each partition and keeps only the first N ranks.' }
    ],
    takeaways: [
      'Window functions add calculations to each row; `GROUP BY` replaces the rows with one row per group.',
      '`PARTITION BY` defines the group and `ORDER BY` defines the direction; write an explicit frame for running totals.',
      'Use `ROW_NUMBER` for a unique sequence, `RANK` or `DENSE_RANK` to respect ties, and `LAG` or `LEAD` to compare neighboring rows.',
      'Window results cannot appear in `WHERE`; filter them in an outer query or with `QUALIFY`.'
    ],
    problems: [
      {
        id: '1.30.1',
        title: 'Chronological Job Posting Row Index',
        level: 'easy',
        prompt: 'Assign every job posting a unique row number in chronological order: earliest `job_posted_date` first, then smallest `job_id` first. Return `job_id`, `job_posted_date`, and `row_index`, ordered by `row_index`.',
        hint: 'Use `ROW_NUMBER()` with an `OVER (ORDER BY ...)` clause and include `job_id` as a tie-breaker.',
        answer: `SELECT
    job_id,
    job_posted_date,
    ROW_NUMBER() OVER (
        ORDER BY job_posted_date ASC, job_id ASC
    ) AS row_index
FROM job_postings_fact
ORDER BY row_index;`,
        explain: 'There is no `PARTITION BY`, so one window covers the entire table. `ROW_NUMBER` gives each row a distinct number in the requested order. The unique `job_id` breaks ties between postings with the same timestamp, so the result is deterministic.'
      },
      {
        id: '1.30.2',
        title: 'Job Salary vs. Location Average',
        level: 'easy',
        prompt: 'For each Data Engineer posting with a non-NULL yearly salary and a non-NULL location, return `job_id`, `job_location`, `salary_year_avg`, the average yearly salary for that location, and the difference between the posting salary and the location average. Round the two calculated columns to two decimals. Order by location, then salary descending, then `job_id`.',
        hint: 'Use `AVG(salary_year_avg) OVER (PARTITION BY job_location)` twice, or reuse the value in an expression.',
        answer: `SELECT
    job_id,
    job_location,
    salary_year_avg,
    ROUND(AVG(salary_year_avg) OVER (
        PARTITION BY job_location
    ), 2) AS location_avg_salary,
    ROUND(salary_year_avg - AVG(salary_year_avg) OVER (
        PARTITION BY job_location
    ), 2) AS salary_vs_location_avg
FROM job_postings_fact
WHERE job_title_short = 'Data Engineer'
  AND salary_year_avg IS NOT NULL
  AND job_location IS NOT NULL
ORDER BY job_location, salary_year_avg DESC, job_id;`,
        explain: 'The filter runs first, so each location average includes only qualifying Data Engineer rows. The window is partitioned by `job_location` and has no `ORDER BY`, so every row in a location sees the average for the whole location. The second window expression subtracts that same average from the row salary.'
      },
      {
        id: '1.30.3',
        title: 'Global Skill Frequency per Job',
        level: 'easy',
        prompt: 'For every Data Engineer job-skill pair, return `job_id`, `skills`, the number of Data Engineer postings that require that skill (`skill_job_count`), and the number of skills listed on that posting (`skills_on_job`). Order by `skill_job_count` descending, then `job_id`, then `skills`.',
        hint: 'Join the three tables and use `COUNT(*) OVER (PARTITION BY ...)` twice: once for the skill and once for the job.',
        answer: `SELECT
    jpf.job_id,
    sd.skills,
    COUNT(*) OVER (PARTITION BY sd.skills) AS skill_job_count,
    COUNT(*) OVER (PARTITION BY jpf.job_id) AS skills_on_job
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
ORDER BY skill_job_count DESC, jpf.job_id, sd.skills;`,
        explain: 'Each joined row is one job-skill pair. `COUNT(*) OVER (PARTITION BY sd.skills)` counts all rows in the Data Engineer result that mention that skill, while `COUNT(*) OVER (PARTITION BY jpf.job_id)` counts the skills attached to the current job. No `GROUP BY` is needed, so the pair stays visible.'
      },
      {
        id: '1.30.4',
        title: 'Cumulative Salary Growth by Company',
        level: 'easy',
        prompt: 'For each company, order its postings with a non-NULL yearly salary by `job_posted_date` and then `job_id`. Return `company_id`, `job_id`, `job_posted_date`, `salary_year_avg`, the running total salary, and the running number of postings as of each row. Use an explicit `ROWS` frame. Order by company, date, and job.',
        hint: 'Use `SUM(salary_year_avg) OVER (...)` and `COUNT(*) OVER (...)` with the same `PARTITION BY company_id ORDER BY ... ROWS BETWEEN ...` clause.',
        answer: `SELECT
    company_id,
    job_id,
    job_posted_date,
    salary_year_avg,
    SUM(salary_year_avg) OVER (
        PARTITION BY company_id
        ORDER BY job_posted_date, job_id
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_salary,
    COUNT(*) OVER (
        PARTITION BY company_id
        ORDER BY job_posted_date, job_id
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS cumulative_posting_count
FROM job_postings_fact
WHERE salary_year_avg IS NOT NULL
ORDER BY company_id, job_posted_date, job_id;`,
        explain: 'The window restarts for each `company_id`. `ROWS` counts physical rows, so the total includes every earlier posting plus the current one, even when two postings share a timestamp. The `job_id` tie-breaker makes the row order unique.'
      },
      {
        id: '1.30.5',
        title: 'Latest Job Posting per Company',
        level: 'project',
        prompt: 'Find the latest job posting for each company that has at least one posting. If several postings share the latest timestamp, choose the one with the largest `job_id`. Return `company_id`, `company_name`, `job_id`, `job_title_short`, and `job_posted_date`, ordered by company name.',
        hint: 'Join `company_dim` to `job_postings_fact`, use `ROW_NUMBER() OVER (PARTITION BY company_id ORDER BY job_posted_date DESC, job_id DESC)`, and keep only row 1.',
        answer: `WITH ranked AS (
    SELECT
        cd.company_id,
        cd.name AS company_name,
        jpf.job_id,
        jpf.job_title_short,
        jpf.job_posted_date,
        ROW_NUMBER() OVER (
            PARTITION BY cd.company_id
            ORDER BY jpf.job_posted_date DESC, jpf.job_id DESC
        ) AS rn
    FROM company_dim AS cd
    JOIN job_postings_fact AS jpf
        ON jpf.company_id = cd.company_id
)
SELECT
    company_id,
    company_name,
    job_id,
    job_title_short,
    job_posted_date
FROM ranked
WHERE rn = 1
ORDER BY company_name;`,
        explain: '`ROW_NUMBER` sorts each company\'s postings newest first and picks exactly one row. The descending `job_id` decides ties deterministically, so `ROW_NUMBER` is safer than `RANK` here. An inner join guarantees that only companies with at least one posting are returned.'
      },
      {
        id: '1.30.6',
        title: 'Ranking Top Salaries by Job Category',
        level: 'project',
        prompt: 'For each `job_title_short` that has at least 50 postings with a non-NULL yearly salary, return its three highest-paid postings. Show `job_title_short`, `job_id`, `job_title`, `salary_year_avg`, and `salary_rank`. Break salary ties by smallest `job_id`, order by category and rank, and keep exactly three rows per category.',
        hint: 'Count salaried postings per title with a window or a separate aggregate, and use `ROW_NUMBER` partitioned by title for the top three.',
        answer: `WITH salaried AS (
    SELECT
        job_id,
        job_title_short,
        job_title,
        salary_year_avg,
        COUNT(*) OVER (PARTITION BY job_title_short) AS category_postings,
        ROW_NUMBER() OVER (
            PARTITION BY job_title_short
            ORDER BY salary_year_avg DESC, job_id
        ) AS salary_rank
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    job_title_short,
    job_id,
    job_title,
    salary_year_avg,
    salary_rank
FROM salaried
WHERE category_postings >= 50
  AND salary_rank <= 3
ORDER BY job_title_short, salary_rank;`,
        explain: 'The CTE computes both the category size and each posting\'s rank before any filtering. The outer `WHERE` keeps categories with at least 50 salaried postings and keeps the first three positions. Because `ROW_NUMBER` includes `job_id`, equal salaries still produce exactly three rows per category.'
      },
      {
        id: '1.30.7',
        title: 'Ranking Job Salaries by Location',
        level: 'project',
        prompt: 'For each non-NULL location with at least five Data Engineer postings that have a yearly salary, rank those postings by salary using `DENSE_RANK` (highest salary is rank 1). Return `job_location`, `job_id`, `salary_year_avg`, and `salary_rank` for ranks 1 through 5. Ties share a rank, so a location may return more than five rows. Order by location, rank, and `job_id`.',
        hint: 'Compute the location posting count with `COUNT(*) OVER (PARTITION BY job_location)` and the rank with `DENSE_RANK() OVER (PARTITION BY job_location ORDER BY salary_year_avg DESC)`.',
        answer: `WITH ranked AS (
    SELECT
        job_id,
        job_location,
        salary_year_avg,
        COUNT(*) OVER (PARTITION BY job_location) AS location_postings,
        DENSE_RANK() OVER (
            PARTITION BY job_location
            ORDER BY salary_year_avg DESC
        ) AS salary_rank
    FROM job_postings_fact
    WHERE job_title_short = 'Data Engineer'
      AND salary_year_avg IS NOT NULL
      AND job_location IS NOT NULL
)
SELECT
    job_location,
    job_id,
    salary_year_avg,
    salary_rank
FROM ranked
WHERE location_postings >= 5
  AND salary_rank <= 5
ORDER BY job_location, salary_rank, job_id;`,
        explain: 'The `WHERE` clause first limits the data to salaried Data Engineer postings in a known location. The window count then measures how many such postings each location has. `DENSE_RANK` gives equal salaries the same rank and does not skip the next rank, so the filter keeps every posting at ranks 1 through 5.'
      },
      {
        id: '1.30.8',
        title: 'Salary Deviation by Job Title',
        level: 'project',
        prompt: 'For each job title with at least 20 postings that have a non-NULL yearly salary, show every salaried posting for that title with its `job_id`, `job_title_short`, salary, the title\'s rounded average salary, the salary deviation from that average (rounded to whole dollars), and the percentage deviation (one decimal). Order by title size descending, then absolute deviation descending, then `job_id`.',
        hint: 'Compute the title count and title average with windows over `job_title_short`, then filter titles with at least 20 salaried postings in an outer query.',
        answer: `WITH salaried AS (
    SELECT
        job_id,
        job_title_short,
        salary_year_avg,
        COUNT(*) OVER (PARTITION BY job_title_short) AS title_postings,
        AVG(salary_year_avg) OVER (PARTITION BY job_title_short) AS title_avg_salary
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    job_id,
    job_title_short,
    salary_year_avg,
    ROUND(title_avg_salary, 0) AS title_avg_salary,
    ROUND(salary_year_avg - title_avg_salary, 0) AS salary_deviation,
    ROUND(
        100.0 * (salary_year_avg - title_avg_salary) / NULLIF(title_avg_salary, 0),
        1
    ) AS deviation_pct
FROM salaried
WHERE title_postings >= 20
ORDER BY title_postings DESC, ABS(salary_year_avg - title_avg_salary) DESC, job_id;`,
        explain: 'All three windows use the same `job_title_short` partition and no ordering, so each row sees the full set of salaried postings for its title. The outer filter removes titles with fewer than 20 salaried postings. `NULLIF` prevents division by zero if an average is ever zero.'
      },
      {
        id: '1.30.9',
        title: 'Days Between Consecutive Job Postings',
        level: 'hard',
        prompt: 'For each company, order its postings with a non-NULL `job_posted_date` by date and then `job_id`. Return `company_id`, `job_id`, `job_posted_date`, the previous posting date, the number of days since that previous posting, and a boolean `gap_over_30_days` that is TRUE only when the gap is greater than 30 days. The first posting for a company has a NULL gap and FALSE for the flag. Order by company, date, and job.',
        hint: 'Use `LAG(job_posted_date)` inside the partition, then `DATE_DIFF(\'day\', previous_posting_date, job_posted_date)` in the outer query.',
        answer: `WITH postings AS (
    SELECT
        company_id,
        job_id,
        job_posted_date,
        LAG(job_posted_date) OVER (
            PARTITION BY company_id
            ORDER BY job_posted_date, job_id
        ) AS previous_posting_date
    FROM job_postings_fact
    WHERE job_posted_date IS NOT NULL
)
SELECT
    company_id,
    job_id,
    job_posted_date,
    previous_posting_date,
    DATE_DIFF('day', previous_posting_date, job_posted_date) AS days_since_previous,
    CASE
        WHEN DATE_DIFF('day', previous_posting_date, job_posted_date) > 30 THEN TRUE
        ELSE FALSE
    END AS gap_over_30_days
FROM postings
ORDER BY company_id, job_posted_date, job_id;`,
        explain: '`LAG` reads the previous posting date inside each company partition. `DATE_DIFF(\'day\', start, end)` counts calendar-day boundaries between the two timestamps. For a first posting, the previous date is NULL, the difference is NULL, and the `CASE` falls through to FALSE.'
      },
      {
        id: '1.30.10',
        title: 'Tracking Sequential Job Salary Trends',
        level: 'hard',
        prompt: 'For each company, order postings with a non-NULL yearly salary by `job_posted_date` and `job_id`. Return `company_id`, `job_id`, `job_posted_date`, current salary, previous salary, the dollar change, the percentage change (two decimals), and a `trend` label: `first posting`, `up`, `down`, or `flat`. Order by company, date, and job.',
        hint: 'Use `LAG(salary_year_avg) OVER (PARTITION BY company_id ORDER BY job_posted_date, job_id)` in a CTE, then classify the result with `CASE`.',
        answer: `WITH trends AS (
    SELECT
        company_id,
        job_id,
        job_posted_date,
        salary_year_avg,
        LAG(salary_year_avg) OVER (
            PARTITION BY company_id
            ORDER BY job_posted_date, job_id
        ) AS previous_salary
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    company_id,
    job_id,
    job_posted_date,
    salary_year_avg,
    previous_salary,
    salary_year_avg - previous_salary AS salary_change,
    ROUND(
        100.0 * (salary_year_avg - previous_salary) / NULLIF(previous_salary, 0),
        2
    ) AS pct_change,
    CASE
        WHEN previous_salary IS NULL THEN 'first posting'
        WHEN salary_year_avg > previous_salary THEN 'up'
        WHEN salary_year_avg < previous_salary THEN 'down'
        ELSE 'flat'
    END AS trend
FROM trends
ORDER BY company_id, job_posted_date, job_id;`,
        explain: 'The CTE attaches the previous salary to each posting within its company. The outer query computes the difference and percentage change. Checking for a NULL previous salary first prevents the first posting from being mislabeled as "up" or "flat".'
      },
      {
        id: '1.30.11',
        title: 'Job Salary Share of Company Spend',
        level: 'hard',
        prompt: 'For every posting with a non-NULL yearly salary, calculate what percentage of its company\'s total listed yearly salary that posting represents. Return `company_id`, `job_id`, `salary_year_avg`, the company\'s total listed salary (`company_total_salary`), and `salary_share_pct` rounded to two decimals. Order by company, share descending, and `job_id`. Treat the sum of listed average salaries as a proxy for salary spend.',
        hint: 'Use `SUM(salary_year_avg) OVER (PARTITION BY company_id)` with no `ORDER BY` so the window covers the whole company.',
        answer: `WITH company_totals AS (
    SELECT
        company_id,
        job_id,
        salary_year_avg,
        SUM(salary_year_avg) OVER (
            PARTITION BY company_id
        ) AS company_total_salary
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    company_id,
    job_id,
    salary_year_avg,
    company_total_salary,
    ROUND(
        100.0 * salary_year_avg / NULLIF(company_total_salary, 0),
        2
    ) AS salary_share_pct
FROM company_totals
ORDER BY company_id, salary_share_pct DESC, job_id;`,
        explain: 'An aggregate window with `PARTITION BY company_id` and no `ORDER BY` reads the entire company partition on every row. Dividing the row salary by that total gives its share. `NULLIF` protects the division if a total is ever zero. The total is a sum of posting-level averages, not audited payroll.'
      },
      {
        id: '1.30.12',
        title: 'Normalizing Salary Scores by Job Title',
        level: 'hard',
        prompt: 'For each job title with at least 20 postings that have a non-NULL yearly salary, place each posting\'s salary on a 0-to-1 scale inside its own title: `(salary - title minimum) / (title maximum - title minimum)`. Return `job_title_short`, `job_id`, `salary_year_avg`, and `normalized_salary_score` rounded to three decimals. Exclude titles where the minimum equals the maximum. Order by title, score descending, and `job_id`.',
        hint: 'Compute `COUNT`, `MIN`, and `MAX` with windows over `job_title_short`, then apply the formula in the outer query and cast to `DOUBLE`.',
        answer: `WITH normalized AS (
    SELECT
        job_title_short,
        job_id,
        salary_year_avg,
        COUNT(*) OVER (PARTITION BY job_title_short) AS title_postings,
        MIN(salary_year_avg) OVER (PARTITION BY job_title_short) AS min_salary,
        MAX(salary_year_avg) OVER (PARTITION BY job_title_short) AS max_salary
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
)
SELECT
    job_title_short,
    job_id,
    salary_year_avg,
    ROUND(
        (salary_year_avg - min_salary)::DOUBLE / NULLIF(max_salary - min_salary, 0),
        3
    ) AS normalized_salary_score
FROM normalized
WHERE title_postings >= 20
  AND max_salary > min_salary
ORDER BY job_title_short, normalized_salary_score DESC, job_id;`,
        explain: 'The windows calculate each title\'s count, minimum, and maximum without collapsing rows. The outer query filters small titles, avoids division by zero, and scales salaries so the minimum becomes 0 and the maximum becomes 1. Scores are comparable only within the same title, not across titles.'
      }
    ]
  },
  {
    id: '1.31',
    part: 'production',
    number: '1.31',
    title: 'Nested Functions',
    subtitle: 'Arrays, structs, maps, and JSON in DuckDB',
    minutes: 50,
    lead: 'Relational tables do not have to hold only single values. A column can hold an ordered list, a record with named fields, a key-value map, or a JSON document. These nested types reduce repetition and keep related values together, but they also change how you query and flatten data. This chapter shows how DuckDB represents each type and when a nested value is the right tool.',
    objectives: [
      'Create and query DuckDB lists, structs, maps, and JSON values.',
      'Use list lambdas and aggregates to transform and summarize arrays.',
      'Work with an array of structs such as `flat_mart.job_postings.skills_and_types`.',
      'Flatten nested values back into rows with `UNNEST` and explain when normalization is still better.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'Intro to Nested Data Structures', length: '5 mins' },
      { title: 'Arrays', length: '7 mins' },
      { title: 'Structs', length: '6 mins' },
      { title: 'Array of Structs', length: '4 mins' },
      { title: 'Maps', length: '6 mins' },
      { title: 'JSON - JavaScript Object Notation', length: '6 mins' },
      { title: 'Final Example - Arrays', length: '9 mins' },
      { title: 'Final Example - Array of Structs', length: '6 mins' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'So far every column has held one **scalar** value: one integer, one string, one timestamp. A **nested data structure** holds several values inside one column. DuckDB supports four kinds that matter for data engineering: lists (arrays), structs, maps, and JSON. Each keeps related data together in one row, which can save joins and storage, but each has different rules for access and aggregation.'
      },
      {
        kind: 'table',
        headers: ['Type', 'Shape', 'Access pattern', 'Best used for'],
        rows: [
          ['`LIST` (array)', 'Ordered sequence such as `[\'sql\', \'python\']`.', 'Position: `list[1]` or list functions.', 'Tags, skills, or ordered events in one row.'],
          ['`STRUCT`', 'Named fields such as `{name: \'Ada\', salary: 120000}`.', 'Field name: `record.name`.', 'A fixed record shape stored in one column.'],
          ['`MAP`', 'Key-value pairs such as `MAP {\'sql\': 29221}`.', 'Key lookup: `m[\'sql\']`.', 'Dynamic lookup tables of keys and values.'],
          ['`JSON`', 'Text that follows JSON syntax.', 'Operators `->` and `->>`.', 'Semi-structured payloads from APIs or logs.']
        ],
        caption: 'DuckDB lists are typed arrays. Do not apply PostgreSQL array syntax or functions to them.'
      },
      { kind: 'h', text: 'Arrays: ordered lists of values' },
      {
        kind: 'p',
        text: 'A **list** (also called an array in DuckDB) is written with square brackets. Lists are ordered and may contain repeated values. DuckDB indexes them starting at **1**, not 0, and a slice such as `skills[1:2]` returns a sublist. `ARRAY_LENGTH` returns the number of elements. Higher-order functions such as `LIST_TRANSFORM` and `LIST_FILTER` take a short lambda expression; `lambda x: x * 10` means "for each element `x`, return `x * 10`". DuckDB 2.x uses the `lambda` keyword; older releases used the now-deprecated arrow form `x -> x * 10`.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'List literals and list functions',
        code: `SELECT
    [1, 2, 3] AS scores,
    [1, 2, 3][2] AS second_score,
    ARRAY_LENGTH([1, 2, 3]) AS number_of_scores,
    LIST_TRANSFORM([1, 2, 3], lambda x: x * 10) AS scaled_scores,
    LIST_FILTER([1, 2, 3], lambda x: x >= 2) AS kept_scores,
    LIST_AGGREGATE([1, 2, 3], 'sum') AS total_score;`,
        caption: 'DuckDB prints lists in square brackets. The second element is at index 2.'
      },
      {
        kind: 'p',
        text: 'Lists become powerful when they come from rows. `ARRAY_AGG` groups values into a list during aggregation; `STRING_SPLIT` turns a delimited string into a list; `LIST_CONCAT` joins two lists. A list can be passed through several transformations and then unnested back into rows when a downstream tool needs tabular output.'
      },
      { kind: 'h', text: 'Structs: named fields in one value' },
      {
        kind: 'p',
        text: 'A **struct** is a record with fixed named fields and possibly different types. `STRUCT_PACK(name := value, ...)` creates one. You read a field with a dot, such as `job.salary`, or with `STRUCT_EXTRACT(job, \'salary\')`. Structs are useful when one logical value has several attributes, for example a skill with both its name and its type. They keep the shape explicit and avoid a JSON parsing step.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Packing and reading a struct',
        code: `WITH sample AS (
    SELECT STRUCT_PACK(
        job_title := 'Data Engineer',
        salary := 135000,
        remote := TRUE
    ) AS job
)
SELECT
    job,
    job.job_title AS title,
    job.salary AS salary,
    STRUCT_EXTRACT(job, 'remote') AS is_remote
FROM sample;`,
        caption: 'Fields keep their names and types. Renaming a field means rebuilding the struct.'
      },
      { kind: 'h', text: 'Arrays of structs: one column, many records' },
      {
        kind: 'p',
        text: 'An **array of structs** combines both ideas. Project #2 uses it in `flat_mart.job_postings`: each job row carries a `skills_and_types` list whose elements have a `type` and a `name`. The flat mart joins jobs to their skills, groups by every job column, and packs each skill into a struct. The result is one row per posting with all its skills attached.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'How the flat mart builds skills_and_types',
        code: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    ARRAY_AGG(
        STRUCT_PACK(
            type := sd.type,
            name := sd.skills
        )
    ) AS skills_and_types
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd
    ON jpf.company_id = cd.company_id
LEFT JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
LEFT JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
GROUP BY ALL;`,
        caption: 'This is the core transformation from the course project. `GROUP BY ALL` groups by every non-aggregated selected column.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Reading fields inside the array',
        code: `SELECT
    job_id,
    company_name,
    ARRAY_LENGTH(skills_and_types) AS skill_count,
    LIST_TRANSFORM(skills_and_types, lambda s: s.name) AS skill_names,
    LIST_FILTER(skills_and_types, lambda s: s.type = 'cloud') AS cloud_skills
FROM flat_mart.job_postings
WHERE ARRAY_LENGTH(skills_and_types) > 0
LIMIT 5;`,
        caption: 'Lambdas such as `lambda s: s.name` read a struct field for every element in the list.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Check empty-skill rows after a left join',
        text: 'When a posting has no skills, the left joins produce a NULL skill. An `ARRAY_AGG` over that row may create a list containing a NULL struct or an empty list depending on the expression. Filter with `WHERE skill_item.name IS NOT NULL` after `UNNEST(skills_and_types) AS skill_item`, or use `LIST_FILTER(skills_and_types, lambda s: s.name IS NOT NULL)` before measuring list length.'
      },
      { kind: 'h', text: 'Maps: dynamic key-value pairs' },
      {
        kind: 'p',
        text: 'A **map** stores associations from keys to values, written `MAP {\'key\': value, ...}`. Unlike a struct, map keys are data, not fixed column names. You can look up a value with `demand[\'sql\']`, list all keys with `MAP_KEYS`, list values with `MAP_VALUES`, or count entries with `CARDINALITY`. Keys in a DuckDB map must be unique. Maps are convenient for small lookup tables; they are not a replacement for a dimension table because they are awkward to join and index at scale.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A map of skill demand',
        code: `WITH demand_map AS (
    SELECT MAP {
        'sql': 29221,
        'python': 28776,
        'aws': 17823
    } AS demand
)
SELECT
    demand,
    demand['python'] AS python_postings,
    CARDINALITY(demand) AS tracked_skills,
    MAP_KEYS(demand) AS skill_names
FROM demand_map;`,
        caption: 'The literal keys are strings. A missing key returns NULL rather than an error.'
      },
      { kind: 'h', text: 'JSON: text that carries structure' },
      {
        kind: 'p',
        text: '**JSON (JavaScript Object Notation)** is a text format for nested objects, arrays, strings, numbers, booleans, and nulls. APIs and logs often deliver JSON, so loading it unchanged and extracting fields later is common. In DuckDB the JSON extension is loaded automatically when needed. Cast text with `CAST(text AS JSON)`, or use the `JSON` literal. The `->` operator returns JSON; `->>` returns text. Use `json_valid` to check input and `json_array_length` to measure a JSON array.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Extracting fields from a JSON payload',
        code: `WITH raw AS (
    SELECT CAST(
        '{"title":"Data Engineer","remote":true,"skills":["sql","python"]}'
        AS JSON
    ) AS payload
)
SELECT
    payload ->> 'title' AS title,
    CAST(payload ->> 'remote' AS BOOLEAN) AS is_remote,
    payload -> 'skills' AS skills_json,
    json_array_length(payload -> 'skills') AS skill_count
FROM raw;`,
        caption: '`->>` returns VARCHAR, so cast values when you need a number or boolean. `->` keeps the result as JSON.'
      },
      {
        kind: 'p',
        text: 'Use JSON at the edge of a pipeline, not at its center. Parse and validate payloads as they arrive, then store stable attributes in typed columns and relationships in normalized tables. Keep the original JSON in a staging column if you may need to reprocess it. That gives you both flexibility and query reliability.'
      },
      { kind: 'h', text: 'From nested back to rows: UNNEST' },
      {
        kind: 'p',
        text: '`UNNEST` expands a list into one row per element. It is the inverse of `ARRAY_AGG`. Use it when a nested column must be joined, filtered element by element, or counted by value. When a list is built from comma-separated text, `STRING_SPLIT` and `UNNEST` make quick work of tokenizing it.'
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Flattening a list into rows',
        code: `WITH job AS (
    SELECT 101 AS job_id, ['sql', 'python', 'aws'] AS skills
)
SELECT
    job_id,
    UNNEST(skills) AS skill
FROM job
ORDER BY skill;`,
        caption: 'Three list elements become three rows. The other columns of the job repeat on each row.'
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Nested does not mean normalized',
        text: 'A star schema with a bridge table remains the safest design for many-to-many relationships such as jobs and skills. Arrays and structs are best when a group of values belongs to one row and is mostly read together. Before nesting, ask whether you need to join on an element, enforce a foreign key, or update one element without rewriting the row.'
      }
    ],
    terms: [
      { term: 'List / array', definition: 'An ordered sequence of values stored in one column, indexed from 1 in DuckDB.' },
      { term: 'Struct', definition: 'A composite value with a fixed set of named fields, accessed with dot notation.' },
      { term: 'Lambda expression', definition: 'A short inline function such as `lambda x: x * 2` passed to list functions like `LIST_TRANSFORM`.' },
      { term: 'Map', definition: 'A nested value holding unique keys and their associated values, accessed with bracket lookup.' },
      { term: 'UNNEST', definition: 'A table function that turns one list value into one row per element.' }
    ],
    takeaways: [
      'DuckDB lists are 1-indexed and support lambdas, filtering, aggregation, and `UNNEST`.',
      'Structs give fixed named fields; maps give key-value lookup; JSON stores semi-structured text and needs explicit casts.',
      'An array of structs keeps one row per job while preserving all skills, as in `flat_mart.job_postings`.',
      'Normalize relationships when you need joins or constraints; nest when values are read together as one unit.'
    ],
    problems: [
      {
        id: '1.31.1',
        title: 'Identifying High Skill Count Jobs',
        level: 'easy',
        prompt: 'For Data Engineer postings, build a sorted list of each posting\'s skills and count them. Return `job_id`, `skill_names` as an alphabetically sorted list, and `skill_count` for jobs with at least 8 skills. Order by `skill_count` descending, then `job_id`, and return the first 20 rows.',
        hint: 'Join jobs to skills, use `ARRAY_AGG(sd.skills ORDER BY sd.skills)` in the `SELECT`, and filter the aggregate with `HAVING COUNT(*) >= 8`.',
        answer: `SELECT
    jpf.job_id,
    ARRAY_AGG(sd.skills ORDER BY sd.skills) AS skill_names,
    COUNT(*) AS skill_count
FROM job_postings_fact AS jpf
JOIN skills_job_dim AS sjd
    ON sjd.job_id = jpf.job_id
JOIN skills_dim AS sd
    ON sd.skill_id = sjd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
GROUP BY jpf.job_id
HAVING COUNT(*) >= 8
ORDER BY skill_count DESC, jpf.job_id
LIMIT 20;`,
        explain: 'The bridge and dimension joins give one row per job-skill pair. Grouping by `job_id` packs those rows into one summary row per posting, and `ARRAY_AGG` preserves them as a list. Because the bridge table has a composite primary key, each skill appears at most once per job. `HAVING` filters after the list is built.'
      },
      {
        id: '1.31.2',
        title: 'Unique Hiring Locations per Company',
        level: 'easy',
        prompt: 'For each company with at least one posting, build a sorted list of its distinct non-NULL `job_location` values. Return `company_id`, `company_name`, `locations`, and `location_count`. Order by `location_count` descending, then company name, and return 15 rows.',
        hint: 'First select distinct company-location pairs in a CTE, then `ARRAY_AGG(job_location ORDER BY job_location)` and count per company.',
        answer: `WITH company_locations AS (
    SELECT DISTINCT
        cd.company_id,
        cd.name AS company_name,
        jpf.job_location
    FROM company_dim AS cd
    JOIN job_postings_fact AS jpf
        ON jpf.company_id = cd.company_id
    WHERE jpf.job_location IS NOT NULL
)
SELECT
    company_id,
    company_name,
    ARRAY_AGG(job_location ORDER BY job_location) AS locations,
    COUNT(*) AS location_count
FROM company_locations
GROUP BY company_id, company_name
ORDER BY location_count DESC, company_name
LIMIT 15;`,
        explain: 'The CTE deduplicates company-location pairs and drops NULL locations. Grouping then collapses only those pairs, so `COUNT(*)` is the number of distinct locations. The list is sorted independently of the outer row order by the `ORDER BY` inside `ARRAY_AGG`.'
      },
      {
        id: '1.31.3',
        title: 'Filtering Salaries by Priority Roles',
        level: 'easy',
        prompt: 'Define a priority-role list containing `Data Engineer`, `Senior Data Engineer`, and `Data Scientist`. Use a list function, not `IN`, to filter yearly-salaried postings to those roles. Return `job_id`, `job_title_short`, and `salary_year_avg`, ordered by salary descending and then `job_id`, limited to 25 rows.',
        hint: 'Use `LIST_CONTAINS([\'Data Engineer\', ...], jpf.job_title_short)` in the `WHERE` clause.',
        answer: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    jpf.salary_year_avg
FROM job_postings_fact AS jpf
WHERE LIST_CONTAINS(
        ['Data Engineer', 'Senior Data Engineer', 'Data Scientist'],
        jpf.job_title_short
      )
  AND jpf.salary_year_avg IS NOT NULL
ORDER BY jpf.salary_year_avg DESC, jpf.job_id
LIMIT 25;`,
        explain: 'The list literal contains the allowed role names. `LIST_CONTAINS(list, value)` returns TRUE when the posting title matches one of them, much like `IN` but with an explicit list value that can be stored, passed as a parameter, or built by another query. Filtering for non-NULL salaries keeps the ranking meaningful.'
      },
      {
        id: '1.31.4',
        title: 'Comparing Average Skills per Role',
        level: 'project',
        prompt: 'For each `job_title_short` with at least 100 postings that list at least one skill, calculate the average number of skills per posting. First count skills for each posting, then average those counts by role. Return `job_title_short`, `postings_with_skills`, and `avg_skills_per_posting` rounded to two decimals. Order by the average descending, then role. State that postings with no listed skills are excluded.',
        hint: 'Use one CTE that groups by job and role with `COUNT(sjd.skill_id)`, then group that CTE by role and apply `AVG`.',
        answer: `WITH job_skill_counts AS (
    SELECT
        jpf.job_id,
        jpf.job_title_short,
        COUNT(sjd.skill_id) AS skill_count
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd
        ON sjd.job_id = jpf.job_id
    GROUP BY jpf.job_id, jpf.job_title_short
)
SELECT
    job_title_short,
    COUNT(*) AS postings_with_skills,
    ROUND(AVG(skill_count), 2) AS avg_skills_per_posting
FROM job_skill_counts
GROUP BY job_title_short
HAVING COUNT(*) >= 100
ORDER BY avg_skills_per_posting DESC, job_title_short;`,
        explain: 'Averaging skill rows directly would be wrong: a job with 12 skills would pull the average more than a job with 2. The first CTE reduces every posting to one row with its skill count. The second aggregate then gives every posting equal weight. The inner join naturally excludes postings that have no skill rows.'
      },
      {
        id: '1.31.5',
        title: 'Ranking Companies by Geographic Diversity',
        level: 'project',
        prompt: 'For companies with at least 25 postings, count distinct non-NULL countries and distinct non-NULL cities/locations among their postings. Rank companies by `country_count` descending, then `location_count` descending, then company name. Return `diversity_rank`, `company_id`, `company_name`, `country_count`, and `location_count`, ordered by rank and `company_id`.',
        hint: 'Aggregate first in a CTE with `HAVING COUNT(*) >= 25`, then apply `RANK() OVER (ORDER BY country_count DESC, location_count DESC, company_name)` to the aggregated rows.',
        answer: `WITH company_geo AS (
    SELECT
        cd.company_id,
        cd.name AS company_name,
        COUNT(DISTINCT jpf.job_country) AS country_count,
        COUNT(DISTINCT jpf.job_location) AS location_count
    FROM company_dim AS cd
    JOIN job_postings_fact AS jpf
        ON jpf.company_id = cd.company_id
    GROUP BY cd.company_id, cd.name
    HAVING COUNT(*) >= 25
)
SELECT
    RANK() OVER (
        ORDER BY country_count DESC, location_count DESC, company_name
    ) AS diversity_rank,
    company_id,
    company_name,
    country_count,
    location_count
FROM company_geo
ORDER BY diversity_rank, company_id;`,
        explain: '`COUNT(DISTINCT ...)` ignores NULLs, so no extra filter is needed. The CTE produces one row per qualifying company. The window rank then compares those company-level rows; ranking before aggregation would rank individual postings instead. Including the company name gives a deterministic tie-breaker in the rank order.'
      },
      {
        id: '1.31.6',
        title: 'Flattening and Mapping Job Skills',
        level: 'project',
        prompt: 'Use `flat_mart.job_postings` and its `skills_and_types` array of structs. For remote Data Engineer postings, flatten the arrays to rows, convert each skill name to uppercase, and count how many postings require each skill. Ignore entries with a NULL skill name. Return `skill_name`, `skill_type`, and `posting_count` for the top 10 skills, ordered by count descending and then name.',
        hint: 'In a CTE, select `UNNEST(skills_and_types) AS skill_item` for remote Data Engineer jobs, then filter, group by `UPPER(skill_item.name)`, and use `ANY_VALUE(skill_item.type)` for the type.',
        answer: `WITH remote_de AS (
    SELECT
        job_id,
        UNNEST(skills_and_types) AS skill_item
    FROM flat_mart.job_postings
    WHERE job_title_short = 'Data Engineer'
      AND job_work_from_home = TRUE
)
SELECT
    UPPER(skill_item.name) AS skill_name,
    ANY_VALUE(skill_item.type) AS skill_type,
    COUNT(*) AS posting_count
FROM remote_de
WHERE skill_item.name IS NOT NULL
GROUP BY UPPER(skill_item.name)
ORDER BY posting_count DESC, skill_name
LIMIT 10;`,
        explain: '`UNNEST` turns each job\'s array of structs into one row per skill while repeating `job_id`. The CTE keeps only remote Data Engineer postings. Each resulting row is a posting-skill pair, so counting rows grouped by uppercase skill name gives the number of postings that mention it. `ANY_VALUE` picks a type label for the skill name.'
      },
      {
        id: '1.31.7',
        title: 'Ranking Companies by Skill Variety',
        level: 'hard',
        prompt: 'For each company with at least 20 postings in `job_postings_fact`, collect the distinct skill names found across all its postings into one sorted list. Rank companies by the length of that list using `DENSE_RANK` (largest list is rank 1). Return `variety_rank`, `company_id`, `company_name`, `posting_count`, `distinct_skill_count`, and `first_five_skills` (the first five names in the sorted list). Order by distinct skill count descending, then company name.',
        hint: 'Use a CTE for qualifying companies, a CTE of distinct company-skill pairs, then `ARRAY_AGG(skills ORDER BY skills)`. Finish with `ARRAY_LENGTH` and a windowed `DENSE_RANK`.',
        answer: `WITH company_posting_counts AS (
    SELECT
        company_id,
        COUNT(*) AS posting_count
    FROM job_postings_fact
    GROUP BY company_id
    HAVING COUNT(*) >= 20
),
company_skill_rows AS (
    SELECT DISTINCT
        cd.company_id,
        cd.name AS company_name,
        sd.skills
    FROM company_dim AS cd
    JOIN company_posting_counts AS cpc
        ON cpc.company_id = cd.company_id
    JOIN job_postings_fact AS jpf
        ON jpf.company_id = cd.company_id
    JOIN skills_job_dim AS sjd
        ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd
        ON sd.skill_id = sjd.skill_id
),
company_rollup AS (
    SELECT
        company_id,
        company_name,
        ARRAY_AGG(skills ORDER BY skills) AS skill_list
    FROM company_skill_rows
    GROUP BY company_id, company_name
)
SELECT
    DENSE_RANK() OVER (
        ORDER BY ARRAY_LENGTH(skill_list) DESC
    ) AS variety_rank,
    cr.company_id,
    cr.company_name,
    cpc.posting_count,
    ARRAY_LENGTH(cr.skill_list) AS distinct_skill_count,
    cr.skill_list[1:5] AS first_five_skills
FROM company_rollup AS cr
JOIN company_posting_counts AS cpc
    ON cpc.company_id = cr.company_id
ORDER BY distinct_skill_count DESC, cr.company_name;`,
        explain: 'The first CTE applies the 20-posting threshold to the full table. The distinct company-skill pairs remove duplicates across postings, so each skill is counted once per company. `ARRAY_AGG` packs those pairs into a list, `ARRAY_LENGTH` counts unique skills, and slicing `[1:5]` previews the sorted list. `DENSE_RANK` compares the finished company lists.'
      },
      {
        id: '1.31.8',
        title: 'Identifying Salary Outliers via Arrays',
        level: 'hard',
        prompt: 'For each job title with at least 20 postings that have a non-NULL yearly salary, build a sorted list of those salaries. Use `LIST_AGGREGATE` on that array to compute the median salary, then return postings whose salary is more than twice the median for their title. Return `job_id`, `job_title_short`, `salary_year_avg`, the rounded median (`role_median_salary`), and `times_median` rounded to two decimals. Order by `times_median` descending, then `job_id`.',
        hint: 'Aggregate salaries into a list per title in a CTE, compute `LIST_AGGREGATE(salary_list, \'median\')`, join the result back to the postings, and filter with `salary_year_avg > 2 * median`.',
        answer: `WITH role_lists AS (
    SELECT
        job_title_short,
        ARRAY_AGG(salary_year_avg ORDER BY salary_year_avg) AS salary_list
    FROM job_postings_fact
    WHERE salary_year_avg IS NOT NULL
    GROUP BY job_title_short
    HAVING COUNT(*) >= 20
),
role_stats AS (
    SELECT
        job_title_short,
        LIST_AGGREGATE(salary_list, 'median') AS median_salary
    FROM role_lists
)
SELECT
    jpf.job_id,
    jpf.job_title_short,
    jpf.salary_year_avg,
    ROUND(rs.median_salary, 0) AS role_median_salary,
    ROUND(jpf.salary_year_avg / NULLIF(rs.median_salary, 0), 2) AS times_median
FROM job_postings_fact AS jpf
JOIN role_stats AS rs
    ON rs.job_title_short = jpf.job_title_short
WHERE jpf.salary_year_avg > 2 * rs.median_salary
ORDER BY times_median DESC, jpf.job_id;`,
        explain: 'The first CTE collects each qualifying title\'s salaries into a sorted list. `LIST_AGGREGATE(salary_list, \'median\')` applies the median aggregate to that list and returns the title-level median. Joining the title statistic back to individual postings lets the outer `WHERE` compare each salary with its own title\'s median. The rule is a simple teaching heuristic, not a formal statistical outlier test.'
      },
      {
        id: '1.31.9',
        title: 'Jobs Exceeding Company Skill Average',
        level: 'hard',
        prompt: 'For each company, compare every posting that lists at least one skill with the company average number of skills per posting (over postings that list skills). Return `company_id`, `company_name`, `job_id`, `job_title_short`, `skill_count`, the rounded company average (`company_avg_skills`), and `skill_names` (an alphabetically sorted list) for postings whose skill count is strictly above that company average. Order by `company_id`, `skill_count` descending, and `job_id`.',
        hint: 'Aggregate skill names per posting in a CTE, compute `ARRAY_LENGTH(skill_names)` and an `AVG(...) OVER (PARTITION BY company_id)` in a second CTE, then filter with the window result in the outer query.',
        answer: `WITH job_skills AS (
    SELECT
        jpf.job_id,
        jpf.company_id,
        jpf.job_title_short,
        ARRAY_AGG(sd.skills ORDER BY sd.skills) AS skill_names
    FROM job_postings_fact AS jpf
    JOIN skills_job_dim AS sjd
        ON sjd.job_id = jpf.job_id
    JOIN skills_dim AS sd
        ON sd.skill_id = sjd.skill_id
    GROUP BY jpf.job_id, jpf.company_id, jpf.job_title_short
),
with_avg AS (
    SELECT
        js.*,
        ARRAY_LENGTH(skill_names) AS skill_count,
        AVG(ARRAY_LENGTH(skill_names)) OVER (
            PARTITION BY company_id
        ) AS company_avg_skills
    FROM job_skills AS js
)
SELECT
    wa.company_id,
    cd.name AS company_name,
    wa.job_id,
    wa.job_title_short,
    wa.skill_count,
    ROUND(wa.company_avg_skills, 2) AS company_avg_skills,
    wa.skill_names
FROM with_avg AS wa
JOIN company_dim AS cd
    ON cd.company_id = wa.company_id
WHERE wa.skill_count > wa.company_avg_skills
ORDER BY wa.company_id, wa.skill_count DESC, wa.job_id;`,
        explain: 'The first CTE creates one row per posting with a list of skills; the inner joins exclude postings without skills. The second CTE measures each list with `ARRAY_LENGTH` and averages that measure across the company partition. The outer query can compare `skill_count` with the window result because the window already exists at that stage.'
      }
    ]
  },
  {
    id: '1.32',
    part: 'production',
    number: '1.32',
    title: 'Git & GitHub, Part 2',
    subtitle: 'Branch, review, merge, and ship with confidence',
    minutes: 42,
    lead: 'Part 1 gave you a linear history: edit, stage, commit, push. Real projects run several lines of work at once. Branches let you isolate a feature or a hotfix, pull requests let teammates review it, and merging brings the work back without losing commits. This chapter turns those ideas into a repeatable workflow.',
    objectives: [
      'Explain what a branch pointer and `HEAD` are, and create, switch, and delete branches.',
      'Distinguish a fast-forward merge from a three-way merge and resolve a conflict safely.',
      'Contribute through a pull request and clean up merged branches.',
      'Configure `.gitignore` rules and run a hotfix that is merged back into development.'
    ],
    topics: [
      { title: 'Lesson Intro', length: '1 min' },
      { title: 'What is a Branch?', length: '4 mins' },
      { title: 'Managing Branches (git branch, git switch)', length: '5 mins' },
      { title: 'Making Changes on a Branch', length: '4 mins' },
      { title: 'Merging Branches: Fast Forward Merge', length: '6 mins' },
      { title: 'Merging Branches: Three-Way Merge', length: '10 mins' },
      { title: 'Pull Requests (PRs)', length: '3 mins' },
      { title: '.gitignore File', length: '9 mins' },
      { title: 'Lesson Problem Note', kind: 'note' }
    ],
    blocks: [
      {
        kind: 'p',
        text: 'In Part 1, every commit moved one branch forward. A **branch** lets you start a separate line of work from a chosen commit. You can add a feature, break it, test it, and commit several times without moving `main`. When the work is ready, you merge the branch back. This is how teams keep unfinished code away from the version that others depend on.'
      },
      { kind: 'h', text: 'What is a branch?' },
      {
        kind: 'p',
        text: 'A branch is not a copy of your project folder. It is a lightweight, movable pointer to one **commit**. The special pointer `HEAD` says which branch you currently have checked out. When you commit, Git moves the current branch pointer to the new commit and moves `HEAD` with it. Switching branches rewrites the working tree to match the commit the branch points to.'
      },
      {
        kind: 'code',
        lang: 'text',
        label: 'Two branches, one shared history',
        code: `A --- B --- C   main
             \
              D --- E   feature/priority-mart

HEAD -> feature/priority-mart

Commits A, B, and C are shared. D and E exist only on the feature branch.
If main has not moved since C, merging is a fast-forward to E.`
      },
      {
        kind: 'p',
        text: 'Because a branch is only a pointer, creating one is instant even in a large repository. The cost you pay later is integration: the longer a branch lives apart from `main`, the more likely both lines have edited the same lines. Short-lived branches and small pull requests keep merges cheap.'
      },
      { kind: 'h', text: 'Managing branches' },
      {
        kind: 'p',
        text: '`git switch` changes branches, and `git switch -c` creates a branch and moves to it in one step. Older tutorials use `git checkout -b`; it still works, but `switch` is clearer because it cannot accidentally overwrite files the way some checkout forms can. `git branch` without arguments lists local branches and marks the current one with an asterisk.'
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Everyday branch commands',
        code: `git branch                              # list local branches (* marks the current one)
git switch -c feature/priority-mart     # create a branch from HEAD and switch to it
git switch main                         # switch back to main
git switch -                         # switch to the previously checked-out branch
git branch -vv                          # show local branches and their upstream branches
git branch -a                           # include remote-tracking branches`,
        caption: 'Run `git status` after switching to confirm which branch is active.'
      },
      { kind: 'h', text: 'Making changes on a branch' },
      {
        kind: 'p',
        text: 'Work on a branch follows the same stage-and-commit loop from Part 1. The difference is that you commit before the work is finished. A small commit that adds one data-quality check is easier to review and revert than a single commit that adds the whole project. Push the branch early so teammates can see it and continuous checks can run.'
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Commit on a feature branch and publish it',
        code: `git switch -c feature/data-quality-checks
git status
git diff                              # review unstaged changes
git add checks/row_counts.sql
git commit -m "Add row count check for job postings"
git push -u origin feature/data-quality-checks`,
        caption: 'The `-u` flag records `origin` as the upstream branch, so later push and pull commands need no extra arguments.'
      },
      { kind: 'h', text: 'Merging: fast-forward and three-way' },
      {
        kind: 'p',
        text: 'First switch to the branch that should receive the work, usually `main`, then run `git merge <branch>`. If `main` has not moved since the feature branch was created, Git can simply slide the `main` pointer forward to the feature tip. That is a **fast-forward merge**; no merge commit is created. Fast-forward keeps history linear but removes the visible record that a feature existed.'
      },
      {
        kind: 'p',
        text: 'If both branches have new commits, Git must combine two lines of history. It finds the **merge base**, the most recent commit shared by both branches, and compares what each side changed since then. A clean **three-way merge** creates a new merge commit with two parents. Passing `--no-ff` forces that merge commit even when a fast-forward would be possible, which many teams use to preserve feature boundaries.'
      },
      {
        kind: 'table',
        headers: ['Situation', 'What Git does', 'Result'],
        rows: [
          ['`main` points at the merge base', 'Fast-forwards `main` to the feature tip.', 'Linear history; no merge commit.'],
          ['Both branches have new commits, different lines edited', 'Three-way merge with base, `main`, and feature.', 'New merge commit with two parents.'],
          ['Both branches changed the same lines', 'Stops and marks a conflict.', 'You resolve, then commit the merge.'],
          ['`--no-ff` is passed', 'Always creates a merge commit with two parents.', 'Explicit feature boundary in history.']
        ]
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Merging a feature branch locally',
        code: `git switch main
git pull --ff-only origin main     # make sure main includes teammates' latest commits
git merge feature/priority-mart    # fast-forwards if main has not moved
git log --oneline --graph -5`,
        caption: 'Use `git merge --no-ff feature/priority-mart` when your team wants an explicit merge commit.'
      },
      { kind: 'h', text: 'Resolving a merge conflict' },
      {
        kind: 'p',
        text: 'A conflict is not a failure. It means Git cannot decide which version of the same lines is correct. Run `git status` to see which files are **both modified**. Open each file and look for conflict markers: `<<<<<<< HEAD` shows your current branch, `=======` separates the sides, and `>>>>>>> branch-name` shows the incoming change. Edit the file until it contains the version you want and remove all three markers.'
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Finish a conflicted merge',
        code: `git status                           # find files that are both modified
# Open each conflicted file, choose or combine the changes, and delete all markers.
git add checks/row_counts.sql        # mark each resolved file as staged
git commit                           # conclude the merge (Git supplies a message)
git push`,
        caption: 'To abandon the merge instead, run `git merge --abort` and return to the state before the merge began.'
      },
      { kind: 'h', text: 'Pull requests' },
      {
        kind: 'p',
        text: 'A **pull request (PR)** is a hosting-platform feature, not a Git command. On GitHub it is a conversation around a proposed merge: it shows the diff, runs automated checks, collects review comments, and records why the change was accepted. The author pushes a feature branch and opens the PR against a base branch such as `main`. Reviewers approve or request changes. After the merge, the branch can be deleted.'
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Start from an up-to-date `main` and create a descriptive branch such as `feature/data-quality-checks`.',
          'Make small commits, push the branch, and open a pull request against `main`.',
          'Describe the problem, the change, and how you validated it. Link the relevant issue.',
          'Respond to review comments with new commits on the same branch; the PR updates automatically.',
          'Merge with the team\'s chosen method, delete the branch, and pull `main` locally.'
        ]
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Open a pull request from the terminal',
        code: `git push -u origin feature/data-quality-checks
gh pr create --base main --title "Add data quality checks" --body "Adds row-count and duplicate-key checks for job_postings_fact. Tested locally with DuckDB."`,
        caption: 'The GitHub CLI (`gh`) is optional. Without it, open the repository in a browser and use the Compare & pull request button that appears after pushing.'
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Merge, squash, or rebase?',
        text: 'A merge commit preserves every commit and the branch shape. A squash merge combines the PR into one commit for a tidy main history, but the branch tip is no longer an ancestor of main. A rebase merge replays commits on top of the base for a linear history. Follow the convention of the repository; do not mix methods on the same shared branch without agreement.'
      },
      { kind: 'h', text: 'Ignoring files with .gitignore' },
      {
        kind: 'p',
        text: 'A **.gitignore** file tells Git which untracked paths it should not add. Put it at the repository root and commit it so everyone shares the rules. Each line is a pattern; a trailing slash matches directories, `*` matches within a path segment, `**` matches across directories, and a leading `!` re-includes a path excluded by an earlier rule. Ignoring a file does not delete it from your computer.'
      },
      {
        kind: 'code',
        lang: 'text',
        label: '.gitignore for a DuckDB and Python SQL project',
        code: `# Local database files
*.duckdb
*.duckdb.wal
*.db

# Secrets and local environment
.env
.env.*
!.env.example

# Python and tool caches
__pycache__/
*.pyc
.venv/
.pytest_cache/

# Logs, temporary output, and OS files
*.log
tmp/
.DS_Store`,
        caption: 'The negation `!.env.example` re-includes the safe template after `.env.*` excludes the secret variants.'
      },
      {
        kind: 'p',
        text: 'Two limits catch people. First, `.gitignore` only affects **untracked** files. If a file was committed earlier, adding it to `.gitignore` does nothing until you remove it from the index with `git rm --cached <file>`. Second, ignoring a `.env` file after a secret was committed does not erase the secret from history. Rotate the credential, then remove the file from tracking. Keep a placeholder such as `.env.example` with variable names and no real values.'
      },
      { kind: 'h', text: 'A hotfix workflow and branch syncing' },
      {
        kind: 'p',
        text: 'A **hotfix** is a small urgent fix for production. Branch from the production commit (`main`), make the smallest safe change, open a pull request, and merge it back. If the team also keeps a `development` branch, merge the fix into `development` afterwards so the next release does not reintroduce the bug. This is called a **back-merge**. Tag the release so you can always identify exactly what was deployed.'
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Hotfix from main, then back-merge into development',
        code: `git switch main
git pull --ff-only origin main
git switch -c hotfix/duplicate-count main
# Fix the file, run the checks, then commit and push.
git add checks/row_counts.sql
git commit -m "Fix duplicate job ID count"
git push -u origin hotfix/duplicate-count
gh pr create --base main --title "Fix duplicate job ID count" --body "Corrects the duplicate-key check and adds a regression test."

# After the pull request is merged into main:
git switch main
git pull --ff-only origin main
git tag -a v1.4.1 -m "Fix duplicate job ID count"
git push origin v1.4.1
git switch development
git pull --ff-only origin development
git merge --no-ff main -m "Merge hotfix v1.4.1 into development"
git push origin development`,
        caption: 'Never commit a hotfix directly to main when branch protection is in place. The same review and checks should still run, even for urgent fixes.'
      },
      {
        kind: 'p',
        text: 'Feature branches also drift from `main`. To sync a shared feature branch, merge `origin/main` into it, resolve conflicts, and push the merge commit. Rebasing produces a cleaner line but rewrites commit hashes, so avoid rebasing branches that teammates have already pulled. `git fetch --prune` removes local references to remote branches that were deleted, keeping your branch list honest.'
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Optional cleanup: deleting a repository',
        text: 'The course suggests an optional cleanup after this lesson. Deleting a GitHub repository removes issues, pull requests, releases, and remote branches, and it cannot be undone. If you want to practise, use a throwaway practice repository. To remove a local clone, delete its folder only after confirming there is nothing in it you still need.'
      }
    ],
    terms: [
      { term: 'Branch', definition: 'A movable pointer to a commit that gives an independent line of development.' },
      { term: 'HEAD', definition: 'The pointer to the branch or commit currently checked out in your working tree.' },
      { term: 'Fast-forward merge', definition: 'A merge that moves the receiving branch pointer forward when it has no commits that the other branch lacks.' },
      { term: 'Merge base', definition: 'The most recent commit shared by two branches; a three-way merge compares both tips against it.' },
      { term: 'Pull request', definition: 'A hosting-platform proposal to merge one branch into another, with a diff, checks, review, and discussion.' },
      { term: 'Back-merge', definition: 'Merging a hotfix from the production branch back into another long-lived branch such as development.' }
    ],
    takeaways: [
      'A branch is a pointer to a commit; `HEAD` points to the branch you are on, and switching rewrites the working tree.',
      'A fast-forward merge moves a pointer; a three-way merge combines two histories with a merge commit; conflicts are resolved by editing, staging, and committing.',
      'Pull requests add review and automated checks around a branch merge and are merged with a team-chosen strategy.',
      '`.gitignore` only affects untracked files; untrack secrets with `git rm --cached`, rotate exposed credentials, and keep `.env.example`.'
    ],
    problems: [
      {
        id: '1.32.1',
        title: 'Git Feature Branch and Initialization',
        level: 'easy',
        lang: 'bash',
        prompt: 'Create a new project folder named `sql-marts`, initialize a Git repository whose default branch is `main`, make an initial commit containing a `README.md` with the heading `# SQL Marts`, and then create and switch to a branch named `feature/data-quality-checks`.',
        hint: 'Use `git init -b main`. A branch needs at least one commit to point to, so commit the README before running `git switch -c`.',
        answer: `mkdir sql-marts
cd sql-marts
git init -b main
printf '# SQL Marts\n' > README.md
git add README.md
git commit -m "Initialize project"
git switch -c feature/data-quality-checks`,
        explain: '`git init -b main` creates the repository with `main` as the initial branch. The first commit gives the repository a commit that a branch can point to. `git switch -c` then creates the feature branch at that commit and moves `HEAD` to it, so new work does not move `main`.'
      },
      {
        id: '1.32.2',
        title: 'Staging SQL Data Quality Checks',
        level: 'easy',
        lang: 'bash',
        prompt: 'You are on `feature/data-quality-checks`. Create a `checks` folder and a file `checks/row_counts.sql` that returns total rows, distinct `job_id` values, and the number of duplicate IDs in `job_postings_fact`. Stage only that file, commit it with the message `Add job posting row count check`, and show the last three commits in one-line format.',
        hint: 'Use `mkdir -p checks`, a quoted heredoc so the SQL is written literally, then `git add`, `git commit`, and `git log --oneline -3`.',
        answer: `mkdir -p checks
cat > checks/row_counts.sql <<'SQL'
SELECT
    COUNT(*) AS total_rows,
    COUNT(DISTINCT job_id) AS distinct_job_ids,
    COUNT(*) - COUNT(DISTINCT job_id) AS duplicate_job_ids
FROM job_postings_fact;
SQL
git add checks/row_counts.sql
git commit -m "Add job posting row count check"
git log --oneline -3`,
        explain: 'The quoted heredoc delimiter `\'SQL\'` writes the query without shell expansion. `git add` stages only the named SQL file, leaving unrelated changes alone. The commit records a snapshot on the feature branch, and `git log --oneline -3` confirms that the new commit is at the tip.'
      },
      {
        id: '1.32.3',
        title: 'Pushing a Branch and Opening a Pull Request',
        level: 'easy',
        lang: 'bash',
        prompt: 'The remote `origin` already exists. Push `feature/data-quality-checks` and set its upstream tracking branch. Then open a pull request against `main` with the title `Add data quality checks` and a body that says the change adds row-count and duplicate-key checks and was tested locally in DuckDB. Show both the GitHub CLI version and the browser alternative.',
        hint: 'Use `git push -u origin <branch>` and `gh pr create --base main --head <branch> --title ... --body ...`.',
        answer: `git push -u origin feature/data-quality-checks
gh pr create --base main --head feature/data-quality-checks --title "Add data quality checks" --body "Adds row-count and duplicate-key checks for job_postings_fact. Tested locally in DuckDB."

# Browser alternative after pushing: open the repository on GitHub and
# click "Compare & pull request" for feature/data-quality-checks.`,
        explain: '`-u` links the local branch to `origin/feature/data-quality-checks`, so later `git push` and `git pull` calls know where to go. `gh pr create` is a GitHub CLI shortcut for the same web form. A good PR description states what changed and how it was checked, which helps reviewers focus.'
      },
      {
        id: '1.32.4',
        title: 'Merging a Pull Request and Cleaning Up',
        level: 'project',
        lang: 'bash',
        prompt: 'The pull request for `feature/data-quality-checks` was just merged into `main` on GitHub with a merge commit. The remote feature branch still exists. Starting from the feature branch, switch to `main`, pull the merged work without creating an unrelated merge commit, delete the local feature branch, delete the remote feature branch, prune stale remote references, and list all remaining branches.',
        hint: 'Use `git pull --ff-only origin main`, `git branch -d`, `git push origin --delete`, and `git fetch --prune`.',
        answer: `git switch main
git pull --ff-only origin main
git branch -d feature/data-quality-checks
git push origin --delete feature/data-quality-checks
git fetch --prune
git branch -a`,
        explain: 'After a merge-commit merge, the feature tip is reachable from `main`, so `git branch -d` deletes the local branch safely. `git push origin --delete` removes the remote branch, and `git fetch --prune` clears stale remote-tracking refs. If the remote branch was already auto-deleted, skip the push-delete line. If the PR was squash-merged instead, `-d` will refuse because the commits are not ancestors of `main`; confirm the merge and use `-D`.'
      },
      {
        id: '1.32.5',
        title: 'Executing a Git Hotfix Workflow',
        level: 'hard',
        lang: 'bash',
        prompt: 'A bug in the `checks/row_counts.sql` query is causing wrong counts in production on `main`. Create a hotfix branch from the latest `origin/main`, fix and commit `checks/row_counts.sql`, push it, and open a PR to `main`. Then, assuming the PR was merged on `main`, pull the merge, tag the release `v1.4.1` with the message `Fix duplicate job ID count`, push the tag, and back-merge the updated `main` into `development` with a merge commit. Show the full workflow, including the back-merge push.',
        hint: 'Create `hotfix/duplicate-count` from `main`, use `--no-ff` for the back-merge into `development`, and do not forget `git push origin v1.4.1`.',
        answer: `git switch main
git pull --ff-only origin main
git switch -c hotfix/duplicate-count main
# Edit checks/row_counts.sql so the duplicate count is correct, then:
git add checks/row_counts.sql
git commit -m "Fix duplicate job ID count"
git push -u origin hotfix/duplicate-count
gh pr create --base main --title "Fix duplicate job ID count" --body "Corrects the duplicate-key check and adds a regression test."

# After the pull request is reviewed and merged into main:
git switch main
git pull --ff-only origin main
git tag -a v1.4.1 -m "Fix duplicate job ID count"
git push origin v1.4.1
git switch development
git pull --ff-only origin development
git merge --no-ff main -m "Merge hotfix v1.4.1 into development"
git push origin development`,
        explain: 'Branching from the current production commit keeps the fix isolated until it is reviewed. An annotated tag marks the exact release commit after the merge. The `--no-ff` back-merge records that the hotfix was integrated into `development`, so a later release branch will include it. If the hotfix is merged into `main` with a squash merge, the back-merge may report conflicts or an empty change because Git sees different commits; resolve or skip duplicate changes carefully.'
      },
      {
        id: '1.32.6',
        title: 'Configuring Git Ignore Rules',
        level: 'project',
        lang: 'bash',
        prompt: 'A `.env` file containing local settings was committed earlier by mistake, and `.env.example` is already tracked. Write and commit a `.gitignore` in the repository root that ignores `*.duckdb`, `*.duckdb.wal`, `.env`, other `.env.*` variants except `.env.example`, Python caches, virtual environments, logs, `tmp/`, and `.DS_Store`. Remove `.env` from tracking without deleting the local file, commit the new rules, confirm that `.env` is ignored, and show a short status.',
        hint: 'Use a quoted heredoc for `.gitignore`, then `git rm --cached .env`, stage `.gitignore`, commit, and run `git check-ignore -v .env`.',
        answer: `cat > .gitignore <<'EOF'
# Local DuckDB files
*.duckdb
*.duckdb.wal

# Secrets and local environment
.env
.env.*
!.env.example

# Python and tool caches
__pycache__/
*.pyc
.venv/
.pytest_cache/

# Logs, temporary output, and OS files
*.log
tmp/
.DS_Store
EOF

git rm --cached .env
git add .gitignore
git commit -m "Configure git ignore rules"
git check-ignore -v .env
git status --short`,
        explain: '`.env` is removed from the index only, so the local file stays on disk, and future commits no longer track it. The negation `!.env.example` re-includes the safe template after `.env.*` excludes secret variants. `git check-ignore -v .env` prints the rule that matches; running it on `.env.example` should print nothing. If the committed `.env` held real credentials, rotate them because they remain in Git history.'
      },
      {
        id: '1.32.7',
        title: 'Deleting Local and Remote Branches',
        level: 'easy',
        lang: 'bash',
        prompt: 'The merged branch `feature/old-check` exists locally and on `origin`. Delete the local branch safely, delete the remote branch, prune stale remote-tracking references, and list all local and remote-tracking branches. You are currently on `main`.',
        hint: 'Use `git branch -d`, `git push origin --delete`, `git fetch --prune`, and `git branch -a`.',
        answer: `git branch -d feature/old-check
git push origin --delete feature/old-check
git fetch --prune
git branch -a`,
        explain: '`git branch -d` refuses to delete a local branch whose commits are not merged, which protects work. The remote branch disappears only after the `git push origin --delete` command. `git fetch --prune` removes local remote-tracking names for branches that no longer exist on the remote. If the remote branch was already deleted, skip that line; if the local branch is unmerged and you truly want to discard it, use `git branch -D` after confirming.'
      },
      {
        id: '1.32.8',
        title: 'Syncing Feature Branches with Git',
        level: 'easy',
        lang: 'bash',
        prompt: 'You are working on the shared branch `feature/priority-mart`, and `origin/main` has new commits from teammates. Sync the feature branch with the latest `origin/main` by merging the remote branch into it (do not rebase the shared history), then push the updated branch. Include the conflict-resolution steps in comments.',
        hint: 'Switch to the feature branch, `git fetch origin`, `git merge origin/main`, then `git push`. On conflicts, edit, `git add <file>`, `git commit`, and push.',
        answer: `git switch feature/priority-mart
git fetch origin
git merge origin/main

# If the merge reports conflicts:
#   1. Open each conflicted file and remove the conflict markers.
#   2. git add <resolved-file>
#   3. git commit
#   4. git push

git push`,
        explain: 'Merging `origin/main` into the feature branch creates a merge commit when both lines have advanced, so teammates who already pulled the branch do not lose history. If the merge autocommits, or after you commit resolved conflicts, the final `git push` publishes the merge commit. Rebasing could be used on a private branch, but it rewrites commit hashes and should not be forced onto a shared branch.'
      }
    ]
  }
];
