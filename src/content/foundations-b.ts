import type { Chapter } from './types';

export const foundationsBChapters: Chapter[] = [
  {
    id: '1.7',
    part: 'foundations',
    number: '1.7',
    title: 'Terminal Intro',
    subtitle: 'Navigate files and run programs from the command line',
    minutes: 33,
    lead:
      'A terminal gives you direct access to the files and programs on your computer. Data engineers use it to run database engines, execute scripts, and move a project from one machine to another. In this chapter you learn the small set of commands that covers most daily work.',
    objectives: [
      'Explain what a shell, a terminal, and a working directory are.',
      'Move between folders and inspect their contents with `pwd`, `ls`, and `cd`.',
      'Create, copy, rename, and delete files and folders safely.',
      'Use built-in help to discover flags and recover from mistakes.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Intro to the Terminal', length: '4 mins' },
      { title: 'Installing / Opening the Terminal', length: '7 mins' },
      { title: 'Basic Terminal Commands (pwd, ls, cd)', length: '4 mins' },
      { title: 'Working with Files & Folders (mkdir, touch, rm)', length: '15 mins' },
      { title: 'Getting Help', length: '2 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text:
          'A **terminal** is a window that sends text to a shell. A **shell** is the program that reads each command, runs another program, and prints the result. When you type `duckdb`, the shell starts the DuckDB program. When you type `ls`, it asks the operating system for a list of files.',
      },
      {
        kind: 'note',
        variant: 'history',
        title: 'Why learn the command line?',
        text:
          'Graphical tools are convenient, but they hide the exact command that ran. The terminal records that command as text. You can repeat it, put it in a script, commit it to Git, and run it on a server. That is why data pipelines are usually started from a shell.',
      },
      { kind: 'h', text: 'Where you are: paths and the working directory' },
      {
        kind: 'p',
        text:
          'Every shell session has a **working directory**: the folder where relative paths begin. `pwd` prints it. A **path** is the address of a file or folder. An absolute path starts at the root, such as `/Users/ada/sql_book`. A relative path starts from the working directory, such as `practice/queries.sql`. The tilde `~` is shorthand for your home folder.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Look around',
        code: `pwd                 # print the working directory
ls                  # list names in the current folder
ls -la              # include hidden files, with details
cd ~/sql_book       # move into a folder under your home directory
cd ..               # move one level up
cd -                # return to the previous directory`,
        caption: 'Open Terminal on macOS or Linux, or PowerShell with Git Bash on Windows.',
      },
      {
        kind: 'table',
        headers: ['Command', 'What it does', 'Example'],
        rows: [
          ['`pwd`', 'Prints the current working directory.', '`pwd`'],
          ['`ls`', 'Lists folder contents. `-l` adds details and `-a` includes hidden files.', '`ls -la`'],
          ['`cd`', 'Changes the working directory.', '`cd ~/sql_book`'],
          ['`mkdir`', 'Makes a new folder. `-p` creates missing parent folders too.', '`mkdir -p ~/sql_book/practice`'],
          ['`touch`', 'Creates an empty file, or updates its timestamp if it exists.', '`touch notes.txt`'],
          ['`cp`', 'Copies a file.', '`cp notes.txt notes_copy.txt`'],
          ['`mv`', 'Moves or renames a file or folder.', '`mv notes_copy.txt draft.txt`'],
          ['`rm`', 'Removes a file. Add `-r` for a folder and its contents.', '`rm draft.txt`'],
          ['`cat`', 'Prints the contents of a file.', '`cat notes.txt`'],
        ],
        caption: 'Core commands you will use in the rest of the course.',
      },
      { kind: 'h', text: 'Create a safe workspace' },
      {
        kind: 'p',
        text:
          'Make one folder for this book and stay inside it. Relative paths then stay short, and a mistaken `rm` touches only files you created for practice. The `-p` flag makes `mkdir` succeed without complaint when the folder already exists.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Set up ~/sql_book',
        code: `mkdir -p ~/sql_book/practice
cd ~/sql_book/practice
touch notes.txt
echo "First line" > notes.txt       # > replaces the file contents
echo "Second line" >> notes.txt     # >> appends to the file
cp notes.txt notes_backup.txt
mv notes_backup.txt archive_notes.txt
cat archive_notes.txt`,
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Overwrite versus append',
        text:
          'A single `>` erases the file before writing. A double `>>` adds to the end. Use `>` when you want a fresh file and `>>` when you want to keep what is already there. Before a destructive command, run `pwd` and `ls` so you know exactly where you are.',
      },
      { kind: 'h', text: 'Remove only what you intend to remove' },
      {
        kind: 'p',
        text:
          '`rm` does not move a file to the trash. It removes the name from the filesystem at once. For a folder, pass `-r` so the command removes the folder and everything inside it. Type an explicit path instead of a wildcard when you are learning, and read the command once before you press Enter.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Remove practice files',
        code: `rm ~/sql_book/practice/archive_notes.txt
rm -r ~/sql_book/practice/old_exports`,
        caption: 'The second command only works if old_exports exists; -r means recursive.',
      },
      { kind: 'h', text: 'Getting help' },
      {
        kind: 'p',
        text:
          'You do not need to memorize every flag. Most command-line programs print a short manual with `--help` or `-h`. On macOS and Linux, `man` opens the full manual page; press `q` to leave it. If a command is not found, check whether it is installed and on your `PATH` with `which` or `command -v`.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Ask the shell for help',
        code: `ls --help
man ls
which duckdb          # macOS / Linux
command -v duckdb     # macOS / Linux / Git Bash
duckdb --version`,
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Three habits that prevent most mistakes',
        text:
          'Press the Up arrow to recall the last command and edit it instead of retyping. Press Tab to complete file and folder names. Run `pwd` when a path does not work; most path errors come from being in a different folder than you expected.',
      },
    ],
    terms: [
      { term: 'Terminal', definition: 'A window that lets you type text commands and read their output.' },
      { term: 'Shell', definition: 'The program that interprets commands, such as Bash on macOS and Linux or PowerShell on Windows.' },
      { term: 'Working directory', definition: 'The folder where relative paths are resolved in the current shell session.' },
      { term: 'Path', definition: 'The address of a file or folder, either absolute from the root or relative to the working directory.' },
      { term: 'Flag', definition: 'An extra option that changes how a command behaves, such as `-l` for `ls`.' },
    ],
    takeaways: [
      '`pwd`, `ls`, and `cd` tell you where you are, what is there, and how to move.',
      '`mkdir -p`, `touch`, `cp`, `mv`, and `rm` cover most file and folder work.',
      '`>` replaces a file; `>>` appends to it. `rm` is permanent.',
      'Use `--help`, `man`, and Tab completion instead of guessing.',
    ],
    problems: [
      {
        id: '1.7.1',
        title: 'Explore Working Directory',
        level: 'easy',
        prompt: 'Print your current working directory, then list all files in it, including hidden files and file details.',
        hint: 'Chain the two commands with `&&`, and combine the two flags of `ls` into `-la`.',
        answer: 'pwd && ls -la',
        lang: 'bash',
        explain:
          '`pwd` prints the folder you are in. `ls -la` lists every entry in that folder in long format, including names that start with a dot, such as `.git`. `&&` runs the second command only if the first succeeds.',
      },
      {
        id: '1.7.2',
        title: 'Create New Folder',
        level: 'easy',
        prompt: 'Create a folder named `practice` inside `~/sql_book`. The command must succeed even if some parent folders do not exist yet.',
        hint: 'Use `mkdir` with the `-p` flag.',
        answer: 'mkdir -p ~/sql_book/practice',
        lang: 'bash',
        explain:
          '`-p` creates any missing parent folders and does not report an error if `practice` already exists. That makes the command safe to rerun.',
      },
      {
        id: '1.7.3',
        title: 'Change Directory and List Contents',
        level: 'easy',
        prompt: 'Move into `~/sql_book/practice` and list its contents in long format, including hidden files.',
        hint: 'Join `cd` and `ls -la` with `&&` so the listing happens only if the move works.',
        answer: 'cd ~/sql_book/practice && ls -la',
        lang: 'bash',
        explain:
          '`cd` changes the working directory for the rest of the session. `ls -la` then lists the new directory. `&&` keeps you from listing the old directory if `cd` fails.',
      },
      {
        id: '1.7.4',
        title: 'Create Text File',
        level: 'medium',
        prompt: 'Inside `~/sql_book/practice`, create an empty file named `queries.sql`. Use one command that does not depend on your current directory.',
        hint: '`touch` creates an empty file when the name does not exist. Give it the full path.',
        answer: 'touch ~/sql_book/practice/queries.sql',
        lang: 'bash',
        explain:
          'An absolute path with `~` reaches the file from any working directory. If `queries.sql` already exists, `touch` keeps its contents and only updates its modification time.',
      },
      {
        id: '1.7.5',
        title: 'Copy and Rename File',
        level: 'medium',
        prompt: 'Copy `~/sql_book/practice/queries.sql` to a new file named `queries_backup.sql` in the same folder. Keep the original unchanged.',
        hint: '`cp` takes the source first and the destination second.',
        answer: 'cp ~/sql_book/practice/queries.sql ~/sql_book/practice/queries_backup.sql',
        lang: 'bash',
        explain:
          '`cp` makes a second name for the same contents. The source remains in place, and the new file starts with an identical copy. `mv` would rename instead of copy.',
      },
      {
        id: '1.7.6',
        title: 'Overwrite and Append Text',
        level: 'medium',
        prompt:
          'Write `SELECT 1;` into `~/sql_book/practice/notes.txt`, replacing anything already there. Then add `SELECT 2;` on a new line without deleting the first line. Show the result.',
        hint: 'Use `echo` with `>` for the first write and `>>` for the second, then `cat`.',
        answer: `echo "SELECT 1;" > ~/sql_book/practice/notes.txt
echo "SELECT 2;" >> ~/sql_book/practice/notes.txt
cat ~/sql_book/practice/notes.txt`,
        lang: 'bash',
        explain:
          'The single arrow replaces the file, so old contents are lost. The double arrow opens the file for appending, so `SELECT 2;` lands on a new line after the first. `cat` prints the two-line result.',
      },
      {
        id: '1.7.7',
        title: 'Remove Files and Directory',
        level: 'hard',
        prompt:
          'Remove the file `~/sql_book/practice/queries_backup.sql` and the folder `~/sql_book/practice/archive`, which contains old files. Use explicit paths and no wildcards.',
        hint: 'Use `rm` for the file and `rm -r` for the non-empty folder.',
        answer: `rm ~/sql_book/practice/queries_backup.sql
rm -r ~/sql_book/practice/archive`,
        lang: 'bash',
        explain:
          '`rm` removes the file. A folder that is not empty needs `-r`, which deletes the folder and its contents recursively. Explicit paths limit the blast radius. Neither command asks for confirmation by default, so check the path before running it.',
      },
    ],
  },
  {
    id: '1.8',
    part: 'foundations',
    number: '1.8',
    title: 'Local DuckDB Intro',
    subtitle: 'Install DuckDB, query local files, and connect to MotherDuck',
    minutes: 38,
    lead:
      'MotherDuck runs DuckDB in the cloud, but the same engine can run on your own machine. A local DuckDB file is fast, private, and works without a network connection. This chapter installs the command-line client, opens a database file, launches the browser UI, and connects the local client to MotherDuck.',
    objectives: [
      'Install a DuckDB command-line client that supports MotherDuck.',
      'Open a persistent database file and run queries with dot commands and `-c`.',
      'Launch the DuckDB UI and inspect a table from the browser.',
      'Attach the shared course database from a local DuckDB session.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Local DuckDB Intro', length: '2 mins' },
      { title: 'Install DuckDB (Disclaimer)', length: '4 mins' },
      { title: 'Install DuckDB - Windows Users ("Easy" Option)', length: '4 mins' },
      { title: 'Install DuckDB - Windows Users (Pro Option)', length: '2 mins' },
      { title: 'Install DuckDB - Mac Users (Easy Option)', length: '6 mins' },
      { title: 'Install DuckDB - Mac Users (Pro Option)', length: '3 mins' },
      { title: 'Local DuckDB Terminal Intro', length: '2 mins' },
      { title: 'Local DuckDB Database', length: '6 mins' },
      { title: 'Local DuckDB UI', length: '4 mins' },
      { title: 'Local DuckDB Connect to MotherDuck', length: '4 mins' },
    ],
    blocks: [
      {
        kind: 'p',
        text:
          '**DuckDB** is an analytical database that runs inside a single process. It stores a database in one file, has no server to manage, and reads CSV and Parquet files directly. **MotherDuck** is a cloud service built on DuckDB. The same SQL works in both places, so you can develop locally and publish to the cloud.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Installer disclaimer',
        text:
          'An install command downloads and runs code from the internet. Use the official MotherDuck install page or install script only. Read the page before you run the command, and never pipe a script from a link you cannot verify. The commands below match the MotherDuck documentation at the time of writing; check that page if a command changes.',
      },
      { kind: 'h', text: 'Install the DuckDB client' },
      {
        kind: 'p',
        text:
          'The course uses the DuckDB build distributed with MotherDuck support. The quick install script fetches that build and puts the `duckdb` command on your path. Open a new terminal after installing so the updated path takes effect.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Easy option: official install script',
        code: `# macOS and Linux
curl https://install.motherduck.com | sh

# Windows (PowerShell)
powershell -c "irm https://install.motherduck.com | iex"

# Check the installation and version
duckdb --version`,
        caption: 'The MotherDuck install script installs DuckDB with the MotherDuck extension and also sets up the MotherDuck CLI.',
      },
      {
        kind: 'table',
        headers: ['Platform', 'Easy option', 'Pro option'],
        rows: [
          ['macOS', 'Run the MotherDuck install script above. It is the route the course follows.', 'Use Homebrew (`brew install duckdb`) and make sure the MotherDuck extension is available (`INSTALL motherduck; LOAD motherduck;`), or use the DuckDB build you manage yourself.'],
          ['Windows', 'Run the PowerShell install command above. Reopen the terminal afterward.', 'Download the DuckDB CLI binary for Windows from the official DuckDB releases page, unzip it, add its folder to `PATH`, then test `duckdb --version`.'],
          ['Both', 'Best when you want the course setup with the fewest steps.', 'Best when you already manage tools with Homebrew or prefer to control the binary yourself.'],
        ],
        caption: 'The two options reach the same place: a `duckdb` command that can open local files.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Do not use a stale download',
        text:
          'MotherDuck supports a limited range of DuckDB client versions. If `ATTACH` to MotherDuck fails with a version or extension error, update DuckDB from the official MotherDuck page first. Run `duckdb --version` when you report a problem.',
      },
      { kind: 'h', text: 'Open a local database' },
      {
        kind: 'p',
        text:
          'Run `duckdb` with no file name to open a temporary in-memory database. Run it with a `.duckdb` file name to open a **persistent database**: tables you create stay in that file when you exit. For this course, keep a file named `course.duckdb` inside `~/sql_book`.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Start a session with a database file',
        code: `cd ~/sql_book
duckdb course.duckdb`,
        caption: 'If course.duckdb does not exist, DuckDB creates it.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Inside the DuckDB prompt',
        code: `-- Create a small local table and inspect it
CREATE OR REPLACE TABLE jobs_demo AS
SELECT job_id, job_title_short, job_country, salary_year_avg
FROM 'https://storage.googleapis.com/sql_de/job_postings_flat.csv'
LIMIT 100;

.tables
.schema jobs_demo
SELECT job_title_short, COUNT(*) AS postings
FROM jobs_demo
GROUP BY job_title_short
ORDER BY postings DESC;`,
        caption: 'Lines that start with a dot are DuckDB CLI commands, not SQL.',
      },
      {
        kind: 'p',
        text:
          'The shared course database has a full table called `job_postings_fact`. To make a local copy of the United States postings for the practice problems, attach the share from inside your local session and create a table from it. After that, `jobs_us` lives in your `course.duckdb` file and does not need a network connection.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Create the local jobs_us table',
        code: `ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93' AS md_data;

CREATE OR REPLACE TABLE jobs_us AS
SELECT *
FROM md_data.job_postings_fact
WHERE job_country = 'United States';

SELECT COUNT(*) AS us_postings FROM jobs_us;`,
        caption: 'The first MotherDuck connection opens a browser sign-in or asks for a token.',
      },
      {
        kind: 'table',
        headers: ['Dot command', 'Purpose'],
        rows: [
          ['`.help`', 'List CLI commands and shortcuts.'],
          ['`.tables`', 'List tables in the current database and schema.'],
          ['`.schema table_name`', 'Show the `CREATE TABLE` statement for one table.'],
          ['`.mode`', 'Change the output format, such as `box`, `csv`, or `json`.'],
          ['`.maxrows 20`', 'Limit how many rows are displayed. The data is not changed.'],
          ['`.quit`', 'Exit the DuckDB prompt and return to the shell.'],
        ],
        caption: 'Useful DuckDB CLI commands for interactive sessions.',
      },
      { kind: 'h', text: 'One-line queries from the shell' },
      {
        kind: 'p',
        text:
          'Pass a SQL statement with `-c` to run it and exit. This is handy for quick checks and for scripts. Quote the SQL so your shell passes it as one argument. Add `-readonly` when you only need to read and want extra protection against accidental writes.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Run SQL without entering the prompt',
        code: `duckdb -readonly ~/sql_book/course.duckdb -c "SELECT COUNT(*) AS postings FROM jobs_us;"

duckdb -readonly ~/sql_book/course.duckdb -c "SELECT job_title_short, COUNT(*) AS n FROM jobs_us GROUP BY job_title_short ORDER BY n DESC LIMIT 5;"`,
      },
      { kind: 'h', text: 'Launch the DuckDB UI' },
      {
        kind: 'p',
        text:
          'DuckDB includes a local browser interface for exploring tables, writing queries, and seeing results without leaving your machine. Start it with the `-ui` flag and the database file. The first launch may install the UI extension. Keep the terminal open while you use the UI, and return to the terminal and press `Ctrl+C` when you are done.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Open the local browser UI',
        code: `duckdb ~/sql_book/course.duckdb -ui`,
        caption: 'Inside the UI, run: SELECT * FROM jobs_us LIMIT 10;',
      },
      { kind: 'h', text: 'Connect the local client to MotherDuck' },
      {
        kind: 'p',
        text:
          'You can use a local DuckDB session and a MotherDuck database together. The course share is read-only and is the same database you used in the browser. Attaching it does not copy the data to your machine; queries against `md_data` run on MotherDuck. Queries against `jobs_us` run on your local file.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Local and cloud in one session',
        code: `-- Open: duckdb ~/sql_book/course.duckdb
ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93' AS md_data;
USE md_data;

SHOW TABLES;

SELECT COUNT(*) AS total_postings
FROM job_postings_fact;`,
        caption: 'Use the three-part name md_data.main.job_postings_fact when you want to be explicit.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Local versus cloud',
        text:
          'A table created without a schema prefix or database alias is stored in the database you are currently using. If `USE md_data` is active, a bare `CREATE TABLE` targets MotherDuck, not your local file. Before creating anything, run `SELECT current_database(), current_schema();` or qualify the name as `course.main.my_table`.',
      },
    ],
    terms: [
      { term: 'DuckDB', definition: 'An in-process analytical database that can run from the command line or inside an application.' },
      { term: 'Persistent database', definition: 'A DuckDB database stored in a file on disk so its tables survive after the session ends.' },
      { term: 'CLI', definition: 'A command-line interface: a program you operate by typing commands and reading text output.' },
      { term: 'Dot command', definition: 'A DuckDB shell instruction that starts with a dot, such as `.tables`, rather than ending with a semicolon.' },
      { term: 'Attach', definition: 'To make another database available inside the current DuckDB session, identified by a database alias.' },
    ],
    takeaways: [
      'Use the official MotherDuck install script for the course build, then confirm with `duckdb --version`.',
      '`duckdb file.duckdb` opens a persistent database; `duckdb -c "SQL"` runs one statement and exits.',
      'Dot commands such as `.tables` and `.schema` inspect a session without SQL.',
      'An attached MotherDuck database and a local table can be queried in the same session.',
    ],
    problems: [
      {
        id: '1.8.1',
        title: 'Verify Local DuckDB Database',
        level: 'easy',
        prompt:
          'From your shell, confirm that `~/sql_book/course.duckdb` opens and that the local `jobs_us` table has rows. Print the DuckDB version and the row count in one non-interactive command.',
        hint: 'Pass two SQL statements to `-c`, separated by a semicolon.',
        answer: 'duckdb ~/sql_book/course.duckdb -c "SELECT version(); SELECT COUNT(*) AS us_postings FROM jobs_us;"',
        lang: 'bash',
        explain:
          'The `-c` flag runs the statements and exits. `version()` reports the engine version, and the count proves the file contains the expected table. If the file path is wrong, DuckDB would create a new empty file instead, so check the path carefully.',
      },
      {
        id: '1.8.2',
        title: 'Run One-Line Query on Local DB',
        level: 'medium',
        prompt:
          'Using a single shell command, return the five short job titles with the most postings in the local `jobs_us` table. Show the title and the posting count, highest count first.',
        hint: 'Use `GROUP BY`, `COUNT(*)`, `ORDER BY`, and `LIMIT` inside one `-c` string.',
        answer: `duckdb -readonly ~/sql_book/course.duckdb -c "SELECT job_title_short, COUNT(*) AS postings FROM jobs_us GROUP BY job_title_short ORDER BY postings DESC LIMIT 5;"`,
        lang: 'bash',
        explain:
          'The query groups the local rows by short title, counts each group, sorts by the count in descending order, and keeps five rows. `-readonly` makes the session refuse writes, which is a useful habit for reporting commands.',
      },
      {
        id: '1.8.3',
        title: 'Verify Tables in DuckDB Session',
        level: 'medium',
        prompt:
          'Start an interactive DuckDB session on `~/sql_book/course.duckdb`, list its tables, and count the rows in `jobs_us`. Exit cleanly afterward.',
        hint: 'Use a here-document to feed `.tables` and the query to `duckdb`, followed by `.quit`.',
        answer: `duckdb ~/sql_book/course.duckdb <<'SQL'
.tables
SELECT COUNT(*) AS us_postings FROM jobs_us;
.quit
SQL`,
        lang: 'bash',
        explain:
          'A here-document sends each line to the DuckDB prompt as if you had typed it. `.tables` is a CLI command, so it has no semicolon. The SQL statement ends with a semicolon. `.quit` leaves the session and returns control to the shell.',
      },
      {
        id: '1.8.4',
        title: 'Launch UI and Inspect Data',
        level: 'medium',
        prompt:
          'Launch the local DuckDB browser UI for `~/sql_book/course.duckdb`. In the UI, preview the first ten rows of `jobs_us` with columns for job title, location, and yearly salary, showing only rows with a known salary.',
        hint: 'Start with `duckdb ... -ui`, then run a `SELECT ... WHERE salary_year_avg IS NOT NULL LIMIT 10` query in the UI.',
        answer: `# 1. Launch the UI from the shell (keep the terminal open)
duckdb ~/sql_book/course.duckdb -ui

# 2. Run this SQL in the UI query editor
SELECT job_title_short, job_location, salary_year_avg
FROM jobs_us
WHERE salary_year_avg IS NOT NULL
LIMIT 10;`,
        lang: 'bash',
        explain:
          'The `-ui` flag starts a local web interface attached to the open database file. The query filters out postings without a yearly salary before limiting the preview, so every returned row has a usable salary value.',
      },
      {
        id: '1.8.5',
        title: 'Explore and Filter jobs_us Table',
        level: 'medium',
        prompt:
          'Return the 15 highest-paying United States Data Engineer postings that have a known yearly salary above $100,000. Show `job_id`, `job_title_short`, `job_location`, and `salary_year_avg`, sorted from highest salary to lowest.',
        hint: 'Combine `job_title_short`, `salary_year_avg IS NOT NULL`, and the salary threshold in `WHERE`.',
        answer: `SELECT job_id, job_title_short, job_location, salary_year_avg
FROM jobs_us
WHERE job_title_short = 'Data Engineer'
  AND job_country = 'United States'
  AND salary_year_avg IS NOT NULL
  AND salary_year_avg > 100000
ORDER BY salary_year_avg DESC
LIMIT 15;`,
        lang: 'sql',
        explain:
          '`jobs_us` already contains only United States rows, but repeating `job_country` makes the query safe if the table is later replaced with all countries. The `IS NOT NULL` test is logically redundant with `> 100000`, because a NULL comparison is never true, but it states the intent clearly. Sorting before the limit selects the true top 15.',
      },
      {
        id: '1.8.6',
        title: 'Query jobs_us with Terminal One-Liners',
        level: 'medium',
        prompt:
          'With one DuckDB one-liner, report two numbers for Data Engineer postings in `jobs_us`: how many are remote, and the highest yearly salary. Name the columns `remote_postings` and `top_salary`.',
        hint: 'Use `COUNT(*) FILTER (WHERE ...)` and `MAX(...)` with a filter on the short title.',
        answer: `duckdb -readonly ~/sql_book/course.duckdb -c "SELECT COUNT(*) FILTER (WHERE job_work_from_home) AS remote_postings, MAX(salary_year_avg) AS top_salary FROM jobs_us WHERE job_title_short = 'Data Engineer';"`,
        lang: 'bash',
        explain:
          '`FILTER (WHERE ...)` restricts a single aggregate without changing the other aggregates in the same row. `MAX` ignores NULL salaries. The outer `WHERE` limits both measures to Data Engineer postings.',
      },
      {
        id: '1.8.7',
        title: 'MotherDuck Connection and Table Review',
        level: 'medium',
        prompt:
          'Open `~/sql_book/course.duckdb`, attach the shared course database as `md_data`, switch to it, list its tables, and count all rows in `job_postings_fact`. Write the session commands as one here-document.',
        hint: 'Attach the share `md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93`, then use `USE md_data` and `SHOW TABLES`.',
        answer: `duckdb ~/sql_book/course.duckdb <<'SQL'
ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93' AS md_data;
USE md_data;
SHOW TABLES;
SELECT COUNT(*) AS total_postings FROM job_postings_fact;
.quit
SQL`,
        lang: 'bash',
        explain:
          '`ATTACH` adds the cloud database under the alias `md_data` without changing the current database. `USE md_data` switches the default catalog so unqualified table names resolve there. `SHOW TABLES` lists the four course tables, and the count confirms the share is readable.',
      },
    ],
  },
  {
    id: '1.9',
    part: 'foundations',
    number: '1.9',
    title: 'VS Code Intro',
    subtitle: 'Set up an editor for SQL files, DuckDB, and MotherDuck',
    minutes: 23,
    lead:
      'A grown-up SQL file needs an editor that understands SQL and a way to run it without retyping commands. Visual Studio Code is a free editor with extensions for SQL and DuckDB. This chapter sets up the editor so every later script can be written, run, and versioned from one place.',
    objectives: [
      'Open a project folder in VS Code and use the integrated terminal.',
      'Install a SQL extension and open a `.sql` file with syntax highlighting.',
      'Configure a connection to a local DuckDB database and to MotherDuck.',
      'Use an AI coding assistant as a helper while checking its answers yourself.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Why VS Code?', length: '3 mins' },
      { title: 'VS Code Install & Intro', length: '4 mins' },
      { title: 'VS Code SQL Setup', length: '5 mins' },
      { title: 'Setting up DuckDB & MotherDuck', length: '8 mins' },
      { title: 'Getting Help w/ GitHub Copilot', length: '3 mins' },
    ],
    practiceNote:
      'This is a setup lesson with no practice problems. Install the tools, open `~/sql_book` in VS Code, and run one query against DuckDB end to end before moving on.',
    blocks: [
      {
        kind: 'p',
        text:
          'You could write every query directly in the DuckDB prompt, but the prompt does not save your work or highlight mistakes. **Visual Studio Code (VS Code)** is a text editor designed for code. It gives you a file explorer, tabs, syntax highlighting, an integrated terminal, and an extension marketplace in one window.',
      },
      { kind: 'h', text: 'Why use an editor instead of a notebook cell?' },
      {
        kind: 'list',
        items: [
          '**Files are the unit of work.** Each query can live in a named `.sql` file, which Git can track and a script can run.',
          '**The integrated terminal is one click away.** Open it with ``Ctrl+` `` on Windows or Linux, or ``Cmd+` `` on macOS, and run `duckdb` on the same folder.',
          '**Extensions teach the editor about SQL.** They add highlighting, formatting, autocomplete, and a result grid.',
          '**One workspace can hold SQL, Markdown, and shell scripts.** A data project needs all three.',
        ],
      },
      { kind: 'h', text: 'Install and open the course workspace' },
      {
        kind: 'p',
        text:
          'Download VS Code from `code.visualstudio.com` and install it with the defaults. Then open your `~/sql_book` folder: choose **File > Open Folder** and select it. Opening a folder instead of a single file matters because the explorer, integrated terminal, and extension settings all start from that folder.',
      },
      {
        kind: 'code',
        lang: 'bash',
        label: 'Create a SQL file from the integrated terminal',
        code: `mkdir -p ~/sql_book/sql
cd ~/sql_book
touch sql/hello_duckdb.sql`,
        caption: 'In VS Code, open the file from the Explorer panel and save it in the workspace.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'sql/hello_duckdb.sql',
        code: `-- First query from a saved file
SELECT 42 AS answer, current_date AS today;`,
      },
      { kind: 'h', text: 'Add SQL support' },
      {
        kind: 'p',
        text:
          'Open the Extensions view with `Ctrl+Shift+X` or `Cmd+Shift+X` and search for a DuckDB or SQL extension. The course demonstrates a SQLTools setup with a DuckDB driver; other DuckDB extensions also exist. Pick one that is actively maintained and that lets you open a local database and run the current statement. After installing a SQLTools driver, open the SQLTools sidebar, choose **Add New Connection**, select DuckDB, and point it at `~/sql_book/course.duckdb`.',
      },
      {
        kind: 'table',
        headers: ['Editor feature', 'Where to find it', 'Why it helps'],
        rows: [
          ['Explorer', 'Left sidebar', 'See every file in `~/sql_book` and create new SQL scripts.'],
          ['Integrated terminal', 'Terminal > New Terminal', 'Run `duckdb` and scripts without leaving the editor.'],
          ['Command Palette', '`Ctrl+Shift+P` / `Cmd+Shift+P`', 'Find any command, extension setting, or action by name.'],
          ['Extensions', '`Ctrl+Shift+X` / `Cmd+Shift+X`', 'Install SQL and DuckDB language support.'],
          ['Problems panel', '`Ctrl+Shift+M` / `Cmd+Shift+M`', 'See syntax errors reported by extensions or linters.'],
        ],
      },
      { kind: 'h', text: 'Connect DuckDB and MotherDuck' },
      {
        kind: 'p',
        text:
          'Keep the local connection simple. Point the extension at `course.duckdb`, open a new SQL editor, choose that connection, and run `SELECT * FROM jobs_us LIMIT 10;`. If your extension returns a grid with rows, the local setup is complete. Always commit the `.sql` file, not the database file or your access token.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Test the local connection',
        code: `SELECT current_database() AS db, current_schema() AS schema;

SELECT job_title_short, COUNT(*) AS postings
FROM jobs_us
GROUP BY job_title_short
ORDER BY postings DESC
LIMIT 5;`,
        caption: 'Run one statement at a time and read both the result and any error message.',
      },
      {
        kind: 'p',
        text:
          'For MotherDuck, add a second connection in the extension that uses a MotherDuck service token. You can create and revoke tokens in the MotherDuck settings, or let the DuckDB CLI sign you in when you attach the shared database. Do not paste a token into a SQL file, a screenshot, or a Git commit. If the extension cannot attach the share, use the DuckDB CLI from the integrated terminal as a reliable fallback.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Attach the course share in the SQL editor',
        code: `ATTACH 'md:_share/data_jobs/87603155-cdc7-4c80-85ad-3a6b0d760d93' AS md_data;
USE md_data;
SELECT COUNT(*) AS postings FROM job_postings_fact;`,
        caption: 'MotherDuck authentication may need the CLI or a service token, depending on the extension.',
      },
      { kind: 'h', text: 'Use an AI assistant as a tutor, not an oracle' },
      {
        kind: 'p',
        text:
          'VS Code can integrate GitHub Copilot and other assistants. They are useful for explaining an error, suggesting a query skeleton, or generating repetitive column lists. They can also invent columns that do not exist. Run every suggestion against the real table, read the result, and ask the assistant to explain the part you do not understand.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'A safe AI workflow',
        text:
          'Give the assistant the real table and column names from `.schema`. Ask for one small change at a time. Test the query, then explain the query back in your own words. If you cannot explain a clause, do not commit it yet.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Your setup checklist',
        text:
          'You are ready for the next chapter when: (1) `~/sql_book` is open in VS Code, (2) the integrated terminal runs `duckdb --version`, (3) a saved `.sql` file runs against `course.duckdb`, and (4) you can preview `jobs_us` in a result grid.',
      },
    ],
    terms: [
      { term: 'VS Code', definition: 'A free source-code editor with a file explorer, terminal, and extension marketplace.' },
      { term: 'Workspace', definition: 'The folder you open in VS Code; it is the root for the file explorer and relative paths.' },
      { term: 'Extension', definition: 'An add-on that teaches the editor a new language or connects it to another tool.' },
      { term: 'Integrated terminal', definition: 'A terminal panel inside the editor that opens in the workspace folder.' },
      { term: 'Service token', definition: 'A secret credential that lets a tool connect to a cloud account; it must never be committed to Git.' },
    ],
    takeaways: [
      'Open the `~/sql_book` folder so the file explorer, terminal, and SQL files share one root.',
      'A SQL extension adds highlighting, connections, and a result grid on top of the editor.',
      'Test a local DuckDB connection before adding MotherDuck; the CLI is a reliable fallback.',
      'AI suggestions are drafts: check schema names, run the query, and explain the logic before keeping it.',
    ],
  },
  {
    id: '1.10',
    part: 'foundations',
    number: '1.10',
    title: 'Data Modeling, Part 1',
    subtitle: 'Databases, keys, relationships, and the metadata that describes them',
    minutes: 20,
    lead:
      'Before you can join tables correctly, you need to know how they relate. A data model is a map of the entities in a database and the rules that connect them. This chapter reads that map from the course schema, first as an entity relationship diagram and then as live metadata from `information_schema`.',
    objectives: [
      'Distinguish databases, schemas, and tables, and address a table by its full name.',
      'Read an entity relationship diagram, including primary keys, foreign keys, and cardinality.',
      'Explain how a bridge table resolves a many-to-many relationship.',
      'Query `information_schema` and `duckdb_constraints()` to inspect tables, columns, and keys.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Databases, Schemas, & Tables', length: '6 mins' },
      { title: 'Entity Relationship Diagram (ERD)', length: '7 mins' },
      { title: 'Database Metadata (information_schema)', length: '7 mins' },
      { title: 'Data Modeling - Pt. 1 Quiz', kind: 'quiz' },
      { title: 'Lesson Problem Notes', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text:
          'A **data model** describes what a database stores and how the parts fit together. The course database is a small star schema: one central fact table, two dimension tables, and one bridge table. Once you can see those pieces and their keys, most join questions answer themselves.',
      },
      { kind: 'h', text: 'Databases, schemas, and tables' },
      {
        kind: 'p',
        text:
          'A **database** is a collection of schemas and their objects. A **schema** is a namespace inside a database, used to group related tables. A **table** is a grid of rows and columns with a fixed set of columns. A fully qualified name moves from largest to smallest: `catalog.schema.table`.',
      },
      {
        kind: 'table',
        headers: ['Level', 'What it is', 'Example in this course'],
        rows: [
          ['Database (catalog)', 'A named collection of schemas.', '`data_jobs`'],
          ['Schema', 'A namespace inside a database.', '`main` in the course database; `flat_mart` later in Project #2'],
          ['Table', 'Rows and columns stored under a schema.', '`data_jobs.main.job_postings_fact`'],
          ['Column', 'One named attribute with one data type.', '`salary_year_avg DOUBLE`'],
          ['Row', 'One record, also called a tuple.', 'One job posting'],
        ],
        caption: 'The three-part name is useful when more than one database is attached to the same session.',
      },
      {
        kind: 'figure',
        figure: 'erd',
        caption: 'The course database as an entity relationship diagram. The bridge table sits between jobs and skills.',
      },
      { kind: 'h', text: 'Keys make relationships reliable' },
      {
        kind: 'p',
        text:
          'A **primary key** is a column, or a set of columns, whose values uniquely identify each row and can never be NULL. A **foreign key** is a column in one table that references a primary key in another table. It enforces **referential integrity**: a job cannot point to a company that does not exist. A key made from two or more columns is called a **composite key**.',
      },
      {
        kind: 'table',
        headers: ['Table', 'Role', 'Primary key', 'Foreign keys'],
        rows: [
          ['`job_postings_fact`', 'Fact: one row per job posting', '`job_id`', '`company_id` → `company_dim`'],
          ['`company_dim`', 'Dimension: one row per company', '`company_id`', 'None'],
          ['`skills_dim`', 'Dimension: one row per skill', '`skill_id`', 'None'],
          ['`skills_job_dim`', 'Bridge: one row per job-skill pair', '(`skill_id`, `job_id`)', '`skill_id` → `skills_dim`; `job_id` → `job_postings_fact`'],
        ],
        caption: 'The course star schema. A fact table holds events or measurements; a dimension holds descriptive attributes.',
      },
      {
        kind: 'p',
        text:
          'The cardinality of a relationship says how many rows on one side can match rows on the other. One company can have many postings, so `company_dim` to `job_postings_fact` is **one-to-many**. One posting can require many skills, and one skill can appear in many postings, so jobs and skills are **many-to-many**. A bridge table turns that many-to-many relationship into two one-to-many relationships.',
      },
      { kind: 'h', text: 'Ask the database about itself' },
      {
        kind: 'p',
        text:
          '**Metadata** is data about the database: table names, column types, keys, and constraints. Most relational databases expose it through the `information_schema` views. Reading metadata is faster and safer than guessing a column name or opening a table in a GUI.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'List tables and columns',
        code: `-- Tables in the course database
SELECT table_schema, table_name, table_type
FROM information_schema.tables
WHERE table_catalog = 'data_jobs'
  AND table_schema = 'main'
ORDER BY table_name;

-- Columns of the fact table, in their stored order
SELECT ordinal_position, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'main'
  AND table_name = 'job_postings_fact'
ORDER BY ordinal_position;`,
        caption: 'information_schema views work in DuckDB and in most other SQL databases.',
      },
      {
        kind: 'p',
        text:
          'Foreign keys usually describe constraints. In DuckDB, `table_constraints` lists the primary, unique, and foreign key constraints, while the table function `duckdb_constraints()` also shows which columns belong to each constraint. That extra detail matters for composite keys, where one constraint covers two columns.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Inspect constraints and their columns',
        code: `SELECT table_name, constraint_type, constraint_column_names
FROM duckdb_constraints()
WHERE schema_name = 'main'
ORDER BY table_name, constraint_type;`,
        caption: 'constraint_column_names is a list, so the primary key of skills_job_dim appears as [skill_id, job_id].',
      },
      {
        kind: 'note',
        variant: 'note',
        title: 'Lesson problem notes',
        text:
          'The practice set for this lesson asks you to read the catalog rather than query the data itself. Use the database name `data_jobs` and the schema `main`. For constraint questions, prefer `duckdb_constraints()` because it shows the column list for composite keys.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'A model is a promise',
        text:
          'When a column is marked as a foreign key, you may assume its non-NULL values match a row in the referenced table. When a table has a composite primary key, you may assume each pair of key values appears at most once. These guarantees are what make joins and aggregations trustworthy.',
      },
    ],
    terms: [
      { term: 'Database', definition: 'A named collection of schemas and database objects; also called a catalog.' },
      { term: 'Schema', definition: 'A namespace inside a database that groups tables and other objects.' },
      { term: 'Primary key', definition: 'A column or set of columns that uniquely identifies each row and cannot contain NULL.' },
      { term: 'Foreign key', definition: 'A column or set of columns that references a primary key in another table.' },
      { term: 'Cardinality', definition: 'The number of rows in one table that may relate to a row in another table, such as one-to-many.' },
      { term: 'Metadata', definition: 'Structured information about the database objects, such as names, data types, and constraints.' },
    ],
    takeaways: [
      'Address objects by database, schema, and table when more than one catalog is attached.',
      'The fact table stores one row per posting, dimensions store descriptive attributes, and the bridge table stores job-skill pairs.',
      'A composite primary key makes the pair of values unique, not each column separately.',
      '`information_schema` and `duckdb_constraints()` let you check the model instead of guessing.',
    ],
    quiz: [
      {
        id: '1.10.q1',
        question: 'Which object is a namespace inside a database that groups related tables?',
        options: ['A column', 'A schema', 'A primary key', 'A constraint'],
        correct: 1,
        explain: 'A schema is the namespace between the database and its tables. `main` is the default schema in DuckDB.',
      },
      {
        id: '1.10.q2',
        question: 'What does a primary key guarantee about a table?',
        options: [
          'Every row has a unique, non-NULL key value.',
          'Every column has the same data type.',
          'Every row must have at least one foreign key.',
          'The table is sorted by the key after every insert.',
        ],
        correct: 0,
        explain: 'A primary key uniquely identifies each row, and its columns are NOT NULL. Rows are not stored in key order by that fact alone.',
      },
      {
        id: '1.10.q3',
        question: 'Why does the course schema need `skills_job_dim` between jobs and skills?',
        options: [
          'To store salary values for each skill.',
          'To replace the primary keys of both tables.',
          'To resolve a many-to-many relationship as two one-to-many relationships.',
          'To copy company names so joins are not needed.',
        ],
        correct: 2,
        explain: 'One job has many skills and one skill appears in many jobs. The bridge table stores one row per pair, so each side becomes a one-to-many relationship to the bridge.',
      },
      {
        id: '1.10.q4',
        question: 'Which `information_schema` view tells you the data type and nullability of each column?',
        options: ['`information_schema.tables`', '`information_schema.schemata`', '`information_schema.columns`', '`information_schema.views`'],
        correct: 2,
        explain: '`information_schema.columns` contains one row per column with `data_type`, `is_nullable`, `ordinal_position`, and more.',
      },
      {
        id: '1.10.q5',
        question: 'What does the composite primary key `(skill_id, job_id)` on `skills_job_dim` enforce?',
        options: [
          'Each `skill_id` may appear only once in the whole table.',
          'Each `job_id` may appear only once in the whole table.',
          'Each pair of `skill_id` and `job_id` may appear at most once.',
          'Both columns must have the same value in every row.',
        ],
        correct: 2,
        explain: 'The uniqueness rule applies to the combination. A skill can link to many jobs and a job can link to many skills, but the same pair cannot be stored twice.',
      },
    ],
    problems: [
      {
        id: '1.10.1',
        title: 'Identify Dimension Tables by Name',
        level: 'easy',
        prompt:
          'Using `information_schema.tables`, list every table in the `data_jobs.main` schema whose name ends in `_dim`. For each table, state whether it is a true dimension or a bridge table.',
        hint: 'Filter `table_schema = \'main\'` and use `table_name LIKE \'%_dim\'`; then inspect the names and keys.',
        answer: `SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_catalog = 'data_jobs'
  AND table_schema = 'main'
  AND table_name LIKE '%_dim'
ORDER BY table_name;`,
        explain:
          'The query returns `company_dim`, `skills_dim`, and `skills_job_dim`. The first two are dimensions: one row per company and one row per skill. `skills_job_dim` ends with `_dim` by naming convention, but its composite key and two foreign keys show that it is a bridge table. Naming conventions help you search; keys tell you the actual role.',
      },
      {
        id: '1.10.2',
        title: 'Identifying Composite Key Constraints',
        level: 'medium',
        prompt:
          'Use DuckDB metadata to show the primary key constraint on `skills_job_dim`, including both columns that make up the key. Return the table name, constraint type, and the column list.',
        hint: 'Query `duckdb_constraints()` and filter on `constraint_type = \'PRIMARY KEY\'`.',
        answer: `SELECT table_name, constraint_type, constraint_column_names
FROM duckdb_constraints()
WHERE schema_name = 'main'
  AND table_name = 'skills_job_dim'
  AND constraint_type = 'PRIMARY KEY';`,
        explain:
          '`constraint_column_names` returns a list with two entries, `[skill_id, job_id]`, which proves the key is composite. A composite key must be tested as a pair: `COUNT(*)` groups by both columns. Checking a single column would not tell you whether the constraint holds.',
      },
      {
        id: '1.10.3',
        title: 'Viewing Wide Metadata Tables',
        level: 'medium',
        prompt:
          'Return the full column metadata for `job_postings_fact`: position, column name, data type, and whether NULL is allowed. Sort by position. Then write a second query that returns only columns whose name contains `salary`.',
        hint: 'Use `SELECT *` first to see the wide `information_schema.columns` row, then narrow the projection and add `LIKE \'%salary%\'.',
        answer: `-- All column metadata for the fact table
SELECT *
FROM information_schema.columns
WHERE table_catalog = 'data_jobs'
  AND table_schema = 'main'
  AND table_name = 'job_postings_fact'
ORDER BY ordinal_position;

-- Narrow view: salary-related columns only
SELECT ordinal_position, column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_catalog = 'data_jobs'
  AND table_schema = 'main'
  AND table_name = 'job_postings_fact'
  AND column_name LIKE '%salary%'
ORDER BY ordinal_position;`,
        explain:
          'The first query shows every metadata column that `information_schema.columns` exposes, which is useful when you are learning what the view contains. The second query projects only the four fields a reader needs and filters to the salary columns: `salary_rate`, `salary_year_avg`, and `salary_hour_avg`. Wide metadata results are normal; narrow them before sharing a report.',
      },
    ],
  },
  {
    id: '1.11',
    part: 'foundations',
    number: '1.11',
    title: 'JOINs',
    subtitle: 'Combine tables through keys without losing or duplicating rows',
    minutes: 22,
    lead:
      'The course data is split across four tables. A question such as "Which skills are most in demand for Data Engineers?" needs a job table, a skills table, and the bridge table between them. A join is how SQL puts related rows back together. This chapter compares the four main join types and the mistakes that silently change row counts.',
    objectives: [
      'Choose between `INNER`, `LEFT`, `RIGHT`, and `FULL OUTER` joins for a given question.',
      'Join the fact table to dimensions and to the bridge table using the correct keys.',
      'Predict row multiplication when a one-to-many relationship is joined.',
      'Use `COUNT(DISTINCT ...)` and unmatched-row checks to validate a join.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'What are JOINs?', length: '1 min' },
      { title: 'LEFT JOIN', length: '8 mins' },
      { title: 'RIGHT JOIN', length: '2 mins' },
      { title: 'INNER JOIN', length: '2 mins' },
      { title: 'FULL OUTER JOIN', length: '2 mins' },
      { title: 'Final Example', length: '7 mins' },
      { title: 'Lesson Problem Notes', kind: 'note' },
    ],
    blocks: [
      {
        kind: 'p',
        text:
          'A **join** compares rows from two tables on a condition and returns one combined row for each match. The condition is usually an equality between a foreign key and a primary key, called the **join key**. SQL does not guess the key for you: if you omit the condition, you get a cross product of every row in one table with every row in the other.',
      },
      {
        kind: 'figure',
        figure: 'star-schema',
        caption: 'The course star schema. Follow the foreign keys from the fact table to join dimensions.',
      },
      { kind: 'h', text: 'Four joins, one idea' },
      {
        kind: 'p',
        text:
          'Every join type answers a different question about rows that do not match. Think of the left table as the one listed first and the right table as the one listed second in `A JOIN B ON ...`.',
      },
      {
        kind: 'table',
        headers: ['Join', 'Keeps from left table', 'Keeps from right table', 'Typical use'],
        rows: [
          ['`INNER JOIN`', 'Only rows with a match', 'Only rows with a match', 'Keep only related pairs, such as jobs that have a listed skill.'],
          ['`LEFT JOIN`', 'Every row, matched or not', 'Only matching rows; missing values become NULL', 'Keep every job even when its company or skill is missing.'],
          ['`RIGHT JOIN`', 'Only matching rows; missing left values become NULL', 'Every row, matched or not', 'Rare in practice; equivalent to a `LEFT JOIN` with the tables swapped.'],
          ['`FULL OUTER JOIN`', 'Every row, matched or not', 'Every row, matched or not', 'Reconcile two lists where unmatched rows on either side matter.'],
        ],
        caption: 'INNER JOIN is the default when you write just JOIN.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Add company names to postings with a LEFT JOIN',
        code: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd
    ON jpf.company_id = cd.company_id
ORDER BY jpf.job_id
LIMIT 10;`,
        caption: 'Always qualify columns that exist in both tables, or select only the columns you need.',
      },
      {
        kind: 'p',
        text:
          'Table aliases keep joins readable. `jpf` and `cd` are short names declared after `AS`; once declared, use them for every column reference. A `USING (company_id)` clause is a shorthand when the key column has the same name on both sides. It returns the key once, which avoids duplicate `company_id` columns when you use `SELECT *`.',
      },
      { kind: 'h', text: 'Following the bridge table' },
      {
        kind: 'p',
        text:
          'Skills do not live in `job_postings_fact`, and the fact table does not store a list of skills. The bridge table `skills_job_dim` stores one row for each job-skill pair. To reach skill names from a job, join job to bridge on `job_id`, then bridge to skills on `skill_id`. This three-table path is the core pattern for all skill analysis in the course.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'A three-table join for skill demand',
        code: `SELECT
    sd.skills,
    COUNT(DISTINCT jpf.job_id) AS posting_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
GROUP BY sd.skills
ORDER BY posting_count DESC, sd.skills
LIMIT 5;`,
        caption: 'COUNT(DISTINCT jpf.job_id) counts jobs, not job-skill pairs.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'Fan-out: one job becomes many rows',
        text:
          'After the join to `skills_job_dim`, a single job appears once for each skill it lists. That is correct when you group by skill, but `COUNT(*)` then counts job-skill pairs. Use `COUNT(DISTINCT jpf.job_id)` when the question asks for the number of jobs. This row multiplication is called **fan-out**, and it is the most common source of wrong totals after a join.',
      },
      { kind: 'h', text: 'Filters and NULLs: watch the right table' },
      {
        kind: 'p',
        text:
          'A NULL in a column means "no value" or "not matched", depending on context. After a `LEFT JOIN`, columns from the right table are NULL when a left row had no match. You can use that fact to find unmatched rows: join, then filter `WHERE right.key IS NULL`.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Find postings with no matching company row',
        code: `SELECT jpf.job_id, jpf.company_id
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd
    ON jpf.company_id = cd.company_id
WHERE cd.company_id IS NULL
ORDER BY jpf.job_id
LIMIT 20;`,
        caption: 'This anti-join pattern returns only the rows that failed to match.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'The ON clause is not a WHERE clause',
        text:
          'In a `LEFT JOIN`, a condition on the right table placed in `WHERE` discards the unmatched rows, so the join behaves like an inner join. Put that condition in the `ON` clause if you want to keep every left row. For example, `LEFT JOIN sjd ON jpf.job_id = sjd.job_id AND sjd.skill_id = 1` keeps all jobs; moving `sjd.skill_id = 1` to `WHERE` keeps only jobs that have skill 1.',
      },
      { kind: 'h', text: 'A final example: top-paying skills' },
      {
        kind: 'p',
        text:
          'The project later asks for the highest-paying skills for remote Data Engineer roles. The query joins all three tables, filters on the job table before grouping, drops rows without a yearly salary, and keeps only skills with at least 100 postings so a single unusual job cannot top the list.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Median salary by skill for remote Data Engineer roles',
        code: `SELECT
    sd.skills,
    ROUND(MEDIAN(jpf.salary_year_avg), 0) AS median_salary,
    COUNT(DISTINCT jpf.job_id) AS posting_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.job_work_from_home = TRUE
  AND jpf.salary_year_avg IS NOT NULL
GROUP BY sd.skills
HAVING COUNT(DISTINCT jpf.job_id) >= 100
ORDER BY median_salary DESC
LIMIT 10;`,
        caption: 'DuckDB has a native MEDIAN aggregate that ignores NULL inputs.',
      },
      {
        kind: 'note',
        variant: 'tip',
        title: 'Lesson problem notes',
        text:
          'Qualify every column when more than one table is in the query. Use `LEFT JOIN` when the prompt says "include all jobs" or "even when there is no skill". Use `COUNT(DISTINCT job_id)` whenever the bridge table is joined and the question counts postings.',
      },
    ],
    terms: [
      { term: 'Join', definition: 'An operation that combines rows from two or more tables according to a matching condition.' },
      { term: 'Join key', definition: 'The column or columns compared by a join, usually a foreign key and a primary key.' },
      { term: 'Inner join', definition: 'A join that returns only rows with a match on both sides.' },
      { term: 'Left join', definition: 'A join that returns every row from the left table and NULLs for right-side columns when there is no match.' },
      { term: 'Fan-out', definition: 'The multiplication of rows caused by joining a table to a child table that has several matching rows.' },
      { term: 'Anti-join', definition: 'A pattern that finds unmatched left rows by left joining and then filtering for NULL in a right-side key.' },
    ],
    takeaways: [
      'Pick the join type from the unmatched rows you want to keep, not from habit.',
      'Join jobs to skills through `skills_job_dim` on `job_id`, then to `skills_dim` on `skill_id`.',
      'The bridge table multiplies rows; use `COUNT(DISTINCT job_id)` for posting counts.',
      'A right-table filter in `WHERE` cancels a `LEFT JOIN`; put it in `ON` when unmatched rows must stay.',
    ],
    problems: [
      {
        id: '1.11.1',
        title: 'Data Engineering Companies',
        level: 'easy',
        prompt:
          'List every distinct company that has at least one posting with the short title `Data Engineer`. Return one column named `company_name`, sorted alphabetically, and do not repeat a company.',
        hint: 'Join `job_postings_fact` to `company_dim` on `company_id`, filter by short title, and use `DISTINCT`.',
        answer: `SELECT DISTINCT cd.name AS company_name
FROM job_postings_fact AS jpf
INNER JOIN company_dim AS cd
    ON jpf.company_id = cd.company_id
WHERE jpf.job_title_short = 'Data Engineer'
ORDER BY cd.name;`,
        explain:
          'An inner join keeps only postings whose company id has a matching row in `company_dim`. A company with many postings would appear many times, so `DISTINCT` collapses the result to one row per name. The join is on the foreign key `company_id`, not on the company name text.',
      },
      {
        id: '1.11.2',
        title: 'Data Engineer Skills in US',
        level: 'medium',
        prompt:
          'For Data Engineer postings located in the United States, return the 20 most requested skills with the number of distinct postings that request each skill. Use columns `skills` and `posting_count`, highest count first, then skill name.',
        hint: 'Join all three tables, filter on `job_title_short` and `job_country`, and use `COUNT(DISTINCT jpf.job_id)`.',
        answer: `SELECT
    sd.skills,
    COUNT(DISTINCT jpf.job_id) AS posting_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE jpf.job_title_short = 'Data Engineer'
  AND jpf.job_country = 'United States'
GROUP BY sd.skills
ORDER BY posting_count DESC, sd.skills
LIMIT 20;`,
        explain:
          'The path from jobs to skill names goes through the bridge table. Counting distinct job ids avoids counting a job twice if the bridge somehow stores a duplicate pair. The `WHERE` filter runs before grouping, so only United States Data Engineer pairs enter the count.',
      },
      {
        id: '1.11.3',
        title: 'Jobs vs. Skills',
        level: 'medium',
        prompt:
          'Preview the first 25 postings by `job_id`. For each posting show `job_id`, `job_title_short`, the company name, and each requested skill. Keep postings that have no company or no listed skill. Sort by `job_id`, then by skill name with NULL skills last.',
        hint: 'Start from `job_postings_fact` and use `LEFT JOIN` for the company and both skill tables.',
        answer: `SELECT
    jpf.job_id,
    jpf.job_title_short,
    cd.name AS company_name,
    sd.skills
FROM job_postings_fact AS jpf
LEFT JOIN company_dim AS cd
    ON jpf.company_id = cd.company_id
LEFT JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
LEFT JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
ORDER BY jpf.job_id, sd.skills NULLS LAST
LIMIT 25;`,
        explain:
          'Every join after the fact table is a `LEFT JOIN`, so a posting survives even when it has no company match or no skill rows. A posting with three skills appears three times, which is why the prompt says preview rows rather than count postings. `LIMIT 25` applies to the joined result, not to 25 distinct jobs.',
      },
      {
        id: '1.11.4',
        title: '"Data" Jobs Skill Count',
        level: 'hard',
        prompt:
          'For postings whose short title starts with `Data` (for example, Data Engineer, Data Analyst, and Data Scientist), return the 15 skills with the most distinct postings. Show `skills` and `posting_count`, highest count first, then skill name.',
        hint: 'Use `job_title_short LIKE \'Data%\'` and the three-table join through `skills_job_dim`.',
        answer: `SELECT
    sd.skills,
    COUNT(DISTINCT jpf.job_id) AS posting_count
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE jpf.job_title_short LIKE 'Data%'
GROUP BY sd.skills
ORDER BY posting_count DESC, sd.skills
LIMIT 15;`,
        explain:
          '`LIKE \'Data%\'` matches short titles that begin with Data. Counting distinct job ids combines demand across those roles without double-counting a job that lists the same skill once. An inner join is appropriate because a posting with no skill rows cannot contribute to a skill count.',
      },
      {
        id: '1.11.5',
        title: 'In Demand Skills for >$100K Jobs',
        level: 'hard',
        prompt:
          'Among postings with a known yearly salary above $100,000, return the 10 skills that appear in the most distinct postings. Use columns `skills` and `high_salary_postings`, highest count first, then skill name.',
        hint: 'Filter `salary_year_avg > 100000` in `WHERE`, then join across the bridge to `skills_dim`.',
        answer: `SELECT
    sd.skills,
    COUNT(DISTINCT jpf.job_id) AS high_salary_postings
FROM job_postings_fact AS jpf
INNER JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
INNER JOIN skills_dim AS sd
    ON sjd.skill_id = sd.skill_id
WHERE jpf.salary_year_avg > 100000
GROUP BY sd.skills
ORDER BY high_salary_postings DESC, sd.skills
LIMIT 10;`,
        explain:
          'A NULL salary fails the `> 100000` comparison, so rows without a yearly salary are excluded automatically. The filter is on the job row, so it applies to the whole posting before the skill rows are counted. The result is demand among high-salary postings, not a salary per skill.',
      },
      {
        id: '1.11.6',
        title: 'Skill Count for "Data" Roles',
        level: 'hard',
        prompt:
          'For every short title that starts with `Data`, report the number of distinct postings and the number of distinct skills attached to those postings. Include a role with zero attached skills. Return `job_title_short`, `posting_count`, and `distinct_skills`, ordered by posting count from highest to lowest.',
        hint: 'Start from `job_postings_fact` and `LEFT JOIN` the bridge table so roles without skill rows remain.',
        answer: `SELECT
    jpf.job_title_short,
    COUNT(DISTINCT jpf.job_id) AS posting_count,
    COUNT(DISTINCT sjd.skill_id) AS distinct_skills
FROM job_postings_fact AS jpf
LEFT JOIN skills_job_dim AS sjd
    ON jpf.job_id = sjd.job_id
WHERE jpf.job_title_short LIKE 'Data%'
GROUP BY jpf.job_title_short
ORDER BY posting_count DESC, jpf.job_title_short;`,
        explain:
          'A `LEFT JOIN` keeps every posting, including those without a bridge row. `COUNT(DISTINCT jpf.job_id)` still counts each posting once, even if the posting has several skills. `COUNT(DISTINCT sjd.skill_id)` ignores NULL bridge rows, so a role with no skills reports zero skills instead of being dropped. No join to `skills_dim` is needed because the skill id is already stored in the bridge table.',
      },
    ],
  },
  {
    id: '1.12',
    part: 'foundations',
    number: '1.12',
    title: 'Order of Execution',
    subtitle: 'How SQL reads a query and how the engine runs it',
    minutes: 19,
    lead:
      'A SQL query is written in one order and evaluated in another. Knowing the logical order explains why aliases behave strangely, why `WHERE` and `HAVING` are not interchangeable, and why a filter belongs in one clause rather than another. `EXPLAIN` then shows how DuckDB turns the query into a physical plan.',
    objectives: [
      'List the logical evaluation order of SQL clauses.',
      'Predict when a column alias is available and why `WHERE` and `HAVING` differ.',
      'Explain why the optimizer may reorder operations without changing the result.',
      'Read the main operators in a DuckDB `EXPLAIN` plan.',
    ],
    topics: [
      { title: 'Lesson Intro', length: '<1 min' },
      { title: 'Query Processing 101', length: '2 mins' },
      { title: 'SQL Clause Order', length: '1 min' },
      { title: 'Order of Execution', length: '2 mins' },
      { title: 'Final Example Pt.1 - Query Order Execution', length: '7 mins' },
      { title: 'Final Example Pt.2 - Execution w/ EXPLAIN', length: '8 mins' },
      { title: 'Order of Execution Quiz', kind: 'quiz' },
    ],
    practiceNote:
      'This lesson ends with a quiz instead of numbered practice problems. Use the quiz to check your understanding before starting Project #1.',
    blocks: [
      {
        kind: 'p',
        text:
          'You write a query starting with `SELECT`. The database does not evaluate it that way. SQL defines a **logical order** that explains what each clause can see. The query optimizer then builds a **physical plan** that produces the same result with fewer operations.',
      },
      {
        kind: 'figure',
        figure: 'query-order',
        caption: 'Written order versus logical evaluation order for a typical analytical query.',
      },
      { kind: 'h', text: 'The logical order of a SELECT statement' },
      {
        kind: 'p',
        text:
          'Read the table from top to bottom. Each step receives the result of the step above it. The order is logical: the optimizer is free to reorganize the work as long as the final rows are the same.',
      },
      {
        kind: 'table',
        headers: ['Step', 'Clause', 'What happens', 'Can it use a SELECT alias?'],
        rows: [
          ['1', '`FROM` / `JOIN`', 'Choose the source tables and combine related rows.', 'No'],
          ['2', '`WHERE`', 'Discard rows before grouping and before computing new columns.', 'No in standard SQL'],
          ['3', '`GROUP BY`', 'Collapse rows into one group per key combination.', 'No in standard SQL'],
          ['4', '`HAVING`', 'Discard entire groups using aggregate results.', 'No in standard SQL'],
          ['5', '`WINDOW`', 'Evaluate window functions over the remaining rows.', 'Limited'],
          ['6', '`QUALIFY`', 'Filter rows using window results (DuckDB and some other engines).', 'Yes in DuckDB'],
          ['7', '`SELECT`', 'Compute the final output columns and assign aliases.', 'Aliases are created here'],
          ['8', '`DISTINCT`', 'Remove duplicate output rows.', 'Yes'],
          ['9', '`ORDER BY`', 'Sort the final rows.', 'Yes'],
          ['10', '`LIMIT` / `OFFSET`', 'Keep only the requested number of rows.', 'Yes'],
        ],
        caption: 'Standard logical order. DuckDB adds friendly alias support in some clauses, but the conceptual order is still the key to reasoning about a query.',
      },
      {
        kind: 'note',
        variant: 'key',
        title: 'Why the order matters',
        text:
          '`WHERE` sees original table columns. `HAVING` sees groups and aggregates. `SELECT` computes new columns and names; `ORDER BY` sees those names. Most "column does not exist" or "aggregate not allowed here" errors come from asking a clause to use something that has not been created yet.',
      },
      { kind: 'h', text: 'Aliases and expressions' },
      {
        kind: 'p',
        text:
          'An alias is a new name for an output column. Because the name is created during `SELECT`, standard SQL cannot use it in `WHERE` or `GROUP BY`; the expression must be repeated there. DuckDB is deliberately friendly and can resolve many aliases in those clauses, but writing the expression in `WHERE` keeps a query portable and makes its order explicit.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Filter an expression before SELECT names it',
        code: `SELECT
    job_title_short,
    salary_year_avg,
    salary_year_avg * 1.10 AS raised_salary
FROM job_postings_fact
WHERE salary_year_avg * 1.10 > 100000
  AND salary_year_avg IS NOT NULL
ORDER BY raised_salary DESC
LIMIT 10;`,
        caption: 'ORDER BY runs after SELECT, so it can use the alias raised_salary.',
      },
      { kind: 'h', text: 'WHERE versus HAVING' },
      {
        kind: 'p',
        text:
          'A row filter belongs in `WHERE`; a group filter belongs in `HAVING`. Filtering out NULL salaries before grouping is cheaper and clearer than checking them after aggregation. `HAVING` is for conditions that depend on more than one row, such as a minimum posting count.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Row filter first, group filter second',
        code: `SELECT
    job_title_short,
    COUNT(*) AS postings,
    ROUND(AVG(salary_year_avg), 0) AS avg_salary
FROM job_postings_fact
WHERE salary_year_avg IS NOT NULL
  AND job_work_from_home = TRUE
GROUP BY job_title_short
HAVING COUNT(*) >= 1000
ORDER BY avg_salary DESC
LIMIT 5;`,
        caption: 'WHERE removes non-remote and NULL-salary rows before grouping; HAVING removes small groups afterward.',
      },
      { kind: 'h', text: 'A final query, step by step' },
      {
        kind: 'p',
        text:
          'Consider the query below. It asks for the five short titles with the most United States postings that advertise a yearly salary and have at least 500 such postings.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Trace me',
        code: `SELECT job_title_short, COUNT(*) AS postings
FROM job_postings_fact
WHERE job_country = 'United States'
  AND salary_year_avg IS NOT NULL
GROUP BY job_title_short
HAVING COUNT(*) >= 500
ORDER BY postings DESC
LIMIT 5;`,
      },
      {
        kind: 'list',
        items: [
          '`FROM job_postings_fact` reads the full posting table.',
          '`WHERE` keeps only United States rows with a non-NULL yearly salary.',
          '`GROUP BY job_title_short` puts the surviving rows into one group per short title.',
          '`HAVING COUNT(*) >= 500` drops groups that have fewer than 500 rows.',
          '`SELECT` creates two output columns: the title and the count, and names the count `postings`.',
          '`ORDER BY postings DESC` sorts the groups by the alias created in SELECT.',
          '`LIMIT 5` returns the first five rows of the sorted output.',
        ],
        ordered: true,
      },
      { kind: 'h', text: 'From logical order to a physical plan' },
      {
        kind: 'p',
        text:
          'The logical order describes meaning; the physical plan describes work. The optimizer can push a filter below a join, choose a hash join instead of nested loops, or use `TOP_N` instead of sorting every row for `ORDER BY ... LIMIT`. `EXPLAIN` shows the plan without running the query. `EXPLAIN ANALYZE` runs it and adds actual timings and row counts.',
      },
      {
        kind: 'code',
        lang: 'sql',
        label: 'Inspect the plan',
        code: `EXPLAIN
SELECT job_title_short, COUNT(*) AS postings
FROM job_postings_fact
WHERE job_country = 'United States'
  AND salary_year_avg IS NOT NULL
GROUP BY job_title_short
ORDER BY postings DESC
LIMIT 5;`,
        caption: 'Read plans from the innermost operators at the bottom or left toward the final operator at the top.',
      },
      {
        kind: 'p',
        text:
          'The exact tree depends on the DuckDB version, statistics, and data. Typical operators you will see include `TABLE_SCAN` (read the table), `FILTER` (apply a predicate), `HASH_GROUP_BY` or `PERFECT_HASH_GROUP_BY` (aggregate), `PROJECTION` (compute output columns), `TOP_N` (sort and limit together), and `ORDER_BY`. If a filter appears close to the scan instead of above a join, predicate pushdown has moved it earlier, which is allowed because it does not change the result.',
      },
      {
        kind: 'note',
        variant: 'warn',
        title: 'A plan is not a guarantee',
        text:
          'Operator names and timings differ by version, hardware, and table statistics. Use `EXPLAIN` to understand which operations happen and in what order, not to memorize one printed tree. To compare two query versions, run `EXPLAIN ANALYZE` on each with the same database and look at actual row counts and elapsed time.',
      },
      {
        kind: 'quote',
        text:
          'Declare what you want with SQL clauses; let the optimizer choose how to get it. Your job is to remove ambiguity and give it the fewest rows to carry.',
        source: 'A practical rule for reading query plans',
      },
    ],
    terms: [
      { term: 'Logical order', definition: 'The conceptual sequence in which SQL clauses are evaluated, starting with FROM and ending with LIMIT.' },
      { term: 'Physical plan', definition: 'The tree of operations the database engine will run to produce a query result.' },
      { term: 'Query optimizer', definition: 'The component that rewrites a logical query into an efficient physical plan.' },
      { term: 'Predicate pushdown', definition: 'An optimization that applies a filter as early as possible, often directly during a table scan.' },
      { term: 'EXPLAIN', definition: 'A statement that displays the physical plan for a query; EXPLAIN ANALYZE also runs it and reports actual measurements.' },
    ],
    takeaways: [
      'FROM and JOIN come first; WHERE filters rows; GROUP BY builds groups; HAVING filters groups; SELECT names the output.',
      'ORDER BY can use SELECT aliases because it runs after SELECT. Standard WHERE cannot, even though DuckDB is lenient.',
      'The optimizer may reorder physical work as long as the logical result stays the same.',
      'Use EXPLAIN to see operators and EXPLAIN ANALYZE to compare actual row counts and timing.',
    ],
    quiz: [
      {
        id: '1.12.q1',
        question: 'Which clause logically runs first?',
        options: ['`SELECT`', '`FROM` / `JOIN`', '`WHERE`', '`ORDER BY`'],
        correct: 1,
        explain: 'The source rows must exist before anything can filter or compute them, so FROM and JOIN come first.',
      },
      {
        id: '1.12.q2',
        question: 'You want to keep only groups that have at least 50 postings. Which clause should hold that condition?',
        options: ['`WHERE COUNT(*) >= 50`', '`HAVING COUNT(*) >= 50`', '`SELECT` with an alias only', '`LIMIT 50`'],
        correct: 1,
        explain: 'The condition depends on a group aggregate, so it belongs in HAVING. WHERE filters individual rows before groups exist.',
      },
      {
        id: '1.12.q3',
        question: 'In standard SQL, why can a SELECT alias usually not be used in WHERE?',
        options: [
          'Aliases are only allowed in subqueries.',
          'WHERE runs before SELECT creates the output column and its alias.',
          'WHERE can only reference numeric columns.',
          'Aliases must always be enclosed in quotes.',
        ],
        correct: 1,
        explain: 'WHERE is evaluated before SELECT computes and names the output columns. DuckDB allows many alias references as a friendly extension, but the logical reason still explains portable SQL.',
      },
      {
        id: '1.12.q4',
        question: 'What is the difference between `EXPLAIN` and `EXPLAIN ANALYZE` in DuckDB?',
        options: [
          '`EXPLAIN` runs the query and returns rows; `EXPLAIN ANALYZE` only shows the plan.',
          '`EXPLAIN` shows the plan without running the query; `EXPLAIN ANALYZE` runs it and adds actual timings and row counts.',
          'They are identical.',
          '`EXPLAIN ANALYZE` changes the logical result of the query.',
        ],
        correct: 1,
        explain: 'EXPLAIN is a plan-only view. EXPLAIN ANALYZE executes the query and annotates the plan with measured information.',
      },
      {
        id: '1.12.q5',
        question: 'A query has `WHERE job_country = \'United States\'`, but the EXPLAIN plan shows a filter directly on the table scan before any join. What does this mean?',
        options: [
          'The query is wrong because WHERE must run after all joins.',
          'The optimizer pushed the filter earlier because doing so cannot change the result.',
          'The filter was ignored.',
          'The table has no job_country column.',
        ],
        correct: 1,
        explain: 'Predicate pushdown is a legal optimization. Filtering rows from one table before joining gives the same final rows and usually less work.',
      },
    ],
  },
];
