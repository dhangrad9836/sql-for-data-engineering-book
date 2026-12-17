import type { Chapter } from './types';

export const introChapters: Chapter[] = [
  {
    id: '0.1',
    part: 'orientation',
    number: '0.1',
    title: 'Welcome',
    subtitle: 'Why SQL is the working language of data engineering',
    minutes: 6,
    lead: "Every data pipeline begins with a question and ends with a table that someone trusts. SQL is the language that connects the two. This chapter explains what this book is for, how it follows the course, and what you will build by the final page.",
    objectives: [
      "Explain why SQL remains a core skill for data engineers.",
      "Describe the difference between the two portfolio projects in this book.",
      "Use the chapter structure, practice sets, and reference notes effectively.",
    ],
    topics: [
      { title: "Course Intro", length: "6 mins", kind: "video" },
    ],
    blocks: [
      {
        kind: "p",
        text: "A modern company stores its activity in dozens of systems: applications, payment processors, web servers, spreadsheets, and software that tracks job postings or customer orders. Each system records facts. Very few systems record those facts in a form that is ready for analysis. A data engineer builds the path between raw records and reliable answers.",
      },
      {
        kind: "p",
        text: "SQL is the main tool on that path. It describes tables, loads data, checks quality, reshapes records, and answers questions. A data engineer may also write Python, configure orchestration tools, and manage cloud infrastructure, but SQL is the common language that almost every layer understands.",
      },
      {
        kind: "h",
        text: "What you will learn",
      },
      {
        kind: "p",
        text: "This book follows the public outline of **SQL for Data Engineering** by Luke Barousse. It is an independent companion text, not the paid course material. Each chapter mirrors one lesson in the outline, adds a textbook explanation, and supplies original practice problems. The exercises use the same `data_jobs` dataset as the course, attached from MotherDuck.",
      },
      {
        kind: "table",
        headers: ["Unit", "Central question", "What you produce"],
        rows: [
          ["SQL Foundations", "How do I turn a business question into a correct query?", "Fluent use of filtering, sorting, grouping, joins, and query logic."],
          ["Project I: Exploratory Data Analysis", "What does the data engineering job market actually reward?", "A query portfolio covering in-demand skills, pay, and the best trade-offs."],
          ["Production SQL", "How do I change data safely and build reusable logic?", "DDL, DML, CTEs, subqueries, window functions, and versioned SQL files."],
          ["Project II: Data Warehouse and ETL Pipeline", "How do I move raw files into trustworthy analytical tables?", "A star schema warehouse and three data marts, built and validated in SQL."],
        ],
        caption: "The four units of the book build on one another.",
      },
      {
        kind: "h",
        text: "Two projects, one pipeline",
      },
      {
        kind: "p",
        text: "The first project is an **analysis**. You start with a warehouse that already exists, ask three questions about remote data engineering roles, and write SQL that produces evidence. The second project is a **build**. You start with a single flat CSV file, load it into DuckDB, shape it into a star schema, and publish focused data marts for downstream users.",
      },
      {
        kind: "p",
        text: "Together, the projects show both sides of the job. Analysts consume well-shaped data. Data engineers create and protect it. A strong data engineer can do both, and can explain each choice in plain language.",
      },
      {
        kind: "note",
        variant: "history",
        title: "About this companion",
        text: "The course videos and outline are by Luke Barousse and the course team. The explanatory text and practice problems here are original. You can watch the full course on YouTube and inspect the official project files in the `lukebarousse/SQL_Data_Engineering_Course` GitHub repository.",
      },
      {
        kind: "h",
        text: "How to read this book",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "**Read the idea first.** Each chapter opens with objectives and a short explanation before any syntax.",
          "**Run every example.** Change a filter, remove a `WHERE` clause, or add a column. SQL is learned by observing results.",
          "**Attempt practice before opening a solution.** A failed query teaches more than a remembered answer.",
          "**Close the chapter with the takeaways.** If you can explain each point in your own words, you are ready to move on.",
        ],
      },
      {
        kind: "note",
        variant: "tip",
        title: "A note on tools",
        text: "You need a web browser to start. MotherDuck provides a hosted SQL editor, so you can follow the first chapters without installing anything. Later chapters add a terminal, a local DuckDB database, VS Code, and Git. Install each tool when the course reaches it.",
      },
    ],
    terms: [
      { term: "Query", definition: "A request written in SQL that reads or changes data in a database." },
      { term: "Database", definition: "An organized store of data that can be queried and changed through a database engine." },
      { term: "Data pipeline", definition: "A sequence of steps that moves and transforms data from a source to a destination." },
      { term: "Data warehouse", definition: "An analytical database that combines data from many sources for reporting and analysis." },
      { term: "Data mart", definition: "A smaller, focused set of tables built for one team, subject, or analytical use case." },
    ],
    takeaways: [
      "SQL is the shared language of data loading, transformation, validation, and analysis.",
      "The book moves from SQL foundations to a warehouse and pipeline build, not just from syntax list to syntax list.",
      "Read, run, and modify every example; then solve the practice problems without looking at the answer first.",
    ],
  },
  {
    id: '0.2',
    part: 'orientation',
    number: '0.2',
    title: 'What Is SQL?',
    subtitle: 'A declarative language for asking questions of data',
    minutes: 6,
    lead: "SQL is a language for describing the result you want, not the steps a computer must follow to produce it. That single idea explains why a five-line query can scan millions of rows and why clear thinking matters more than clever syntax.",
    objectives: [
      "Define SQL and explain what a relational database stores.",
      "Read a basic SELECT query and predict its result.",
      "Contrast declarative SQL with step-by-step programming.",
      "Identify the main families of SQL statements used by data engineers.",
    ],
    topics: [
      { title: "What is SQL?", length: "6 mins", kind: "video" },
    ],
    blocks: [
      {
        kind: "p",
        text: "**SQL** stands for *Structured Query Language*. It is the standard language for working with relational databases. A relational database stores data in **tables**: rows are records, columns are attributes, and each column has a defined data type. A table of job postings, for example, has one row per posting and columns for the title, location, salary, and posting date.",
      },
      {
        kind: "p",
        text: "SQL reads like a request in English. The query below asks for five rows from a table named `job_postings_fact`, showing only the posting identifier, title, location, and yearly salary.",
      },
      {
        kind: "code",
        lang: "sql",
        label: "First query",
        code: "SELECT\n    job_id,\n    job_title_short,\n    job_location,\n    salary_year_avg\nFROM job_postings_fact\nLIMIT 5;",
        caption: "SELECT chooses columns, FROM chooses the table, and LIMIT caps the number of returned rows.",
      },
      {
        kind: "p",
        text: "Notice what the query does **not** say. It does not say how to locate the table on disk, how to loop over its rows, or how to format each value. You describe the result. The database engine, in this book DuckDB, chooses an execution plan and carries it out. Because the database can see the whole table and its statistics, it can often find a much faster route than a person would script by hand.",
      },
      {
        kind: "table",
        headers: ["Clause", "Question it answers", "Example"],
        rows: [
          ["`SELECT`", "Which columns or expressions should appear in the result?", "`SELECT job_title_short, salary_year_avg`"],
          ["`FROM`", "Which table is the source?", "`FROM job_postings_fact`"],
          ["`WHERE`", "Which rows should be kept?", "`WHERE job_work_from_home = TRUE`"],
          ["`GROUP BY`", "Which rows should share one summary row?", "`GROUP BY job_title_short`"],
          ["`ORDER BY`", "How should the result be sorted?", "`ORDER BY salary_year_avg DESC`"],
          ["`LIMIT`", "How many rows should be returned?", "`LIMIT 10`"],
        ],
        caption: "The main clauses of a SELECT statement. You will meet the full set in Chapter 1.2.",
      },
      {
        kind: "h",
        text: "Declarative versus imperative",
      },
      {
        kind: "p",
        text: "Most general-purpose languages are **imperative**: the programmer writes a sequence of operations and controls the state at each step. A procedural solution to finding the highest salary would create a variable, loop over every row, compare each salary with the current maximum, and update the variable. SQL takes a different approach. It is **declarative**: the query states the condition that the answer must satisfy, and the engine enforces it.",
      },
      {
        kind: "code",
        lang: "sql",
        label: "A question, not a loop",
        code: "SELECT\n    job_title_short,\n    ROUND(MEDIAN(salary_year_avg), 0) AS median_salary\nFROM job_postings_fact\nWHERE job_title_short = 'Data Engineer'\n    AND job_work_from_home = TRUE\nGROUP BY job_title_short;",
        caption: "This query asks for one grouped summary. It does not specify a loop or a sorting algorithm.",
      },
      {
        kind: "p",
        text: "The engine reads that request and decides how to scan the table, when to filter, how to group values, and how to compute the median. If an index or a column statistic can speed up the work, the engine can use it. Your job shifts from writing instructions to asking an unambiguous question.",
      },
      {
        kind: "note",
        variant: "key",
        title: "Key idea",
        text: "A SQL query describes **what** the result should contain. The database engine decides **how** to compute it. This is why the same query can run on a laptop file and on a cloud warehouse without being rewritten.",
      },
      {
        kind: "h",
        text: "The SQL families a data engineer uses",
      },
      {
        kind: "p",
        text: "SELECT queries are only the beginning. SQL statements are commonly grouped into families by what they do:",
      },
      {
        kind: "list",
        items: [
          "**Queries (DQL).** The `SELECT` statement and its clauses read and summarize data.",
          "**Definition (DDL).** Statements such as `CREATE TABLE`, `ALTER TABLE`, and `DROP SCHEMA` define the shape and rules of the database.",
          "**Manipulation (DML).** Statements such as `INSERT`, `UPDATE`, `DELETE`, and `MERGE` change the rows inside tables.",
          "**Transaction control.** Statements such as `BEGIN`, `COMMIT`, and `ROLLBACK` group changes so they succeed or fail together.",
          "**Access control.** Statements such as `GRANT` and `REVOKE` decide who may read or change which objects.",
        ],
      },
      {
        kind: "p",
        text: "The first part of this book concentrates on queries, because good queries are how you understand data and test every later transformation. The second part adds definition and manipulation until you can build a complete pipeline in SQL.",
      },
      {
        kind: "h",
        text: "One language, several dialects",
      },
      {
        kind: "p",
        text: "SQL is standardized, but every database adds its own functions and minor syntax. PostgreSQL uses `TO_CHAR` for date formatting; SQL Server uses `TOP` instead of `LIMIT`; DuckDB supports `MEDIAN`, list types, and friendly shortcuts such as `FROM table SELECT ...`. Those differences matter in practice. This book teaches ANSI-style SQL with DuckDB syntax and points out the places where another engine would differ.",
      },
      {
        kind: "note",
        variant: "warn",
        title: "Dialects are not interchangeable",
        text: "Do not memorize a function without knowing its engine. When you move a query from DuckDB to PostgreSQL, Snowflake, or BigQuery, check the date, string, and null-handling functions first.",
      },
      {
        kind: "h",
        text: "Why this matters for data engineering",
      },
      {
        kind: "p",
        text: "A data engineer uses SQL at every stage of a pipeline. During ingestion, SQL reads raw files and converts types. During modeling, it builds tables with keys and relationships. During validation, it counts nulls, duplicates, and orphaned keys. During serving, it creates the views and marts that analysts query. The same declarative mindset applies throughout: state the correct result, let the engine plan the work, and verify the outcome.",
      },
    ],
    terms: [
      { term: "SQL", definition: "Structured Query Language, the standard declarative language for querying and managing relational databases." },
      { term: "Relation", definition: "A table of rows and columns in a relational database." },
      { term: "Declarative language", definition: "A language in which you describe the desired result instead of listing the steps to compute it." },
      { term: "Database engine", definition: "The software that parses, plans, optimizes, and executes SQL statements." },
      { term: "Dialect", definition: "A database-specific version of SQL with its own extensions and syntax details." },
    ],
    takeaways: [
      "A relational database stores data in tables, and SQL is the language used to query and change them.",
      "SQL is declarative: describe the result you want, and let the engine choose the execution plan.",
      "SELECT queries read data, while DDL, DML, transaction, and access statements define, change, protect, and control it.",
      "SQL is standardized but has dialects; this book uses DuckDB syntax with notes for other engines.",
    ],
  },
  {
    id: '0.3',
    part: 'orientation',
    number: '0.3',
    title: 'Data & Pipeline Intro',
    subtitle: 'How raw records become trustworthy analytical tables',
    minutes: 6,
    lead: "A data pipeline is the route data travels from the system that creates it to the person who needs it. Data engineers design that route so each stop makes the data cleaner, more consistent, and more useful. This chapter maps the route before you write your first real query.",
    objectives: [
      "Name the five main stages of a data pipeline and explain what each stage does.",
      "Distinguish batch processing from continuous processing.",
      "Describe the star schema used in the course dataset.",
      "Explain where SQL fits in each pipeline stage.",
    ],
    topics: [
      { title: "Data & Pipeline Intro", length: "6 mins", kind: "video" },
    ],
    blocks: [
      {
        kind: "p",
        text: "Imagine a hiring website that publishes a new job posting every second. Each posting is recorded by an application database so that the website can display it. An analyst later wants to know which skills are rising in demand and which pay the most. The website database can answer neither question well. It is built for fast single-record writes, not for scanning millions of records.",
      },
      {
        kind: "p",
        text: "A **data pipeline** closes that gap. It extracts data from source systems, moves it through storage and transformation steps, and publishes it in a form that analytical tools can query. Each stage has a purpose, and a failure at any stage can make every later answer wrong.",
      },
      {
        kind: "figure",
        figure: "pipeline",
        caption: "A typical analytical data pipeline. Data moves from source systems through ingestion and storage, is shaped in a warehouse, and is served through marts, reports, and applications.",
      },
      {
        kind: "h",
        text: "The five stages of a pipeline",
      },
      {
        kind: "table",
        headers: ["Stage", "Purpose", "Typical engineering question"],
        rows: [
          ["Sources", "Applications and services create raw records: orders, clicks, job postings, payments.", "Which system owns this fact, and how fresh is it?"],
          ["Ingestion", "Copy or stream data from sources into a place the company controls.", "Do we load full snapshots or only new changes?"],
          ["Storage", "Keep raw and modeled data in files, object storage, or a database.", "Can we replay a failed load from the original data?"],
          ["Transformation", "Clean, join, aggregate, and model data into trustworthy tables.", "What is the grain of this table, and which keys connect it?"],
          ["Serving", "Expose curated tables, marts, views, and APIs to analysts and applications.", "Who uses this output, and what question does it answer?"],
        ],
      },
      {
        kind: "p",
        text: "The boundaries between stages are not rigid. A transformation can happen during ingestion, and storage can hold both raw files and finished marts. What matters is that each stage has a clear job. Raw data stays available for debugging; transformed data has known rules; and consumers know which table is safe to use.",
      },
      {
        kind: "h",
        text: "Batch processing and stream processing",
      },
      {
        kind: "p",
        text: "Pipelines are often classified by how they move data. **Batch processing** collects a group of records and processes them together on a schedule: every hour, every night, or on demand. It is simple to reason about and fits reporting over historical data. **Stream processing** handles records continuously as they arrive, with latency measured in seconds or less. Streams fit alerts, live dashboards, and fraud checks.",
      },
      {
        kind: "p",
        text: "Most companies use both. A stream may update a live counter, while a nightly batch rebuilds the historical warehouse and marts from the full data set. Project II in this book is a batch pipeline. The same ELT ideas, such as idempotent loads and incremental merges, apply to streaming systems as well.",
      },
      {
        kind: "h",
        text: "ETL and ELT",
      },
      {
        kind: "p",
        text: "Two acronyms describe the order of transformation and loading. **ETL** means *Extract, Transform, Load*: data is cleaned before it reaches the warehouse. **ELT** means *Extract, Load, Transform*: raw data is loaded first, and the warehouse engine performs the transformations in SQL. DuckDB, MotherDuck, Snowflake, and BigQuery make ELT practical because they can scan and join large tables quickly.",
      },
      {
        kind: "note",
        variant: "key",
        title: "Why SQL is central",
        text: "In an ELT pipeline, transformations are SQL. Data engineers use SQL to define tables, load raw files, deduplicate rows, flatten nested values, build facts and dimensions, and run data-quality checks. The pipeline is a sequence of SQL scripts with dependencies between them.",
      },
      {
        kind: "h",
        text: "A star schema in one minute",
      },
      {
        kind: "p",
        text: "The course warehouse uses a **star schema**. One central **fact table** stores the events you want to measure, such as job postings. Smaller **dimension tables** describe the entities attached to each event, such as companies and skills. A **bridge table** resolves a many-to-many relationship: one job posting can require many skills, and one skill can appear in many job postings.",
      },
      {
        kind: "table",
        headers: ["Table", "Role", "Grain (what one row means)"],
        rows: [
          ["`job_postings_fact`", "Fact table", "One job posting"],
          ["`company_dim`", "Dimension table", "One company"],
          ["`skills_dim`", "Dimension table", "One skill"],
          ["`skills_job_dim`", "Bridge table", "One job-and-skill pair"],
        ],
        caption: "The four core tables in the data_jobs warehouse.",
      },
      {
        kind: "h",
        text: "The dataset you will use",
      },
      {
        kind: "p",
        text: "The course uses real-world data and analytics job postings from 2023 to mid-2025. It is hosted in MotherDuck, a cloud service built on DuckDB. After you create a free account and open the SQL editor, you attach the shared database with one command and switch to it with another.",
      },
      {
        kind: "code",
        lang: "sql",
        label: "Attach the course database",
        code: "ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93';\nUSE data_jobs;",
        caption: "Run this once in a MotherDuck session. ATTACH makes the database available; USE selects it as the default.",
      },
      {
        kind: "p",
        text: "You will spend Part I learning to query these tables. In Project I you will use them to study the job market. In Part II you will learn to change data safely. In Project II you will build the warehouse and marts yourself from a raw CSV file.",
      },
      {
        kind: "note",
        variant: "tip",
        title: "Follow the data",
        text: "Whenever a new table appears, ask three questions: What does one row represent? Which column uniquely identifies a row? Which column connects it to another table? Those three answers prevent most join mistakes.",
      },
    ],
    terms: [
      { term: "Ingestion", definition: "The process of copying or streaming data from source systems into a pipeline." },
      { term: "Batch processing", definition: "Processing a group of records together, usually on a schedule." },
      { term: "Stream processing", definition: "Processing records continuously as they arrive." },
      { term: "ETL / ELT", definition: "Two pipeline patterns that differ in whether data is transformed before or after it is loaded into the warehouse." },
      { term: "Star schema", definition: "A dimensional model with a central fact table connected to smaller dimension tables." },
      { term: "Grain", definition: "The real-world meaning of one row in a table." },
    ],
    takeaways: [
      "A pipeline moves data through sources, ingestion, storage, transformation, and serving.",
      "Batch processing works on grouped records; stream processing works on records continuously.",
      "SQL defines and executes transformations in an ELT warehouse, from raw loads to analytical marts.",
      "A star schema separates measurable events in fact tables from descriptive context in dimension tables.",
    ],
  },
];
