# Codenger Hub (MERN stack)

A learning platform for the Codenger's YouTube channel (https://www.youtube.com/@Codengersfamily):
video lessons, articles, a topic-wise problem sheet, an online compiler, a study plan generator,
a mock test and a developer community.

Stack: MongoDB, Express, React (Vite), Node.js. JWT login, bcrypt passwords.
Languages: C, C++, Java, JavaScript, Python.

## Run it in VS Code

    npm run install:all
    npm run dev

Open http://localhost:3010

## Company coding tracks

Open /practice?company=all to filter by company, level and progress. Amazon, Google,
Microsoft, TCS, Infosys, Accenture, Adobe, Flipkart and Uber each have an original easy, medium and hard
challenge. These are unofficial practice scenarios. Each includes a sample and seven
additional tests. Sign in to save accepted submissions. The fixtures and reference
checks are in the repository, so use these for practice and informal events.

Visit /placement for 48 interview questions or /cup for the daily five-minute quiz.
The Cup uses the same practice pool and ranks by correct answers then completion time.

## Vercel

The production API is api/index.mjs. Set a random JWT_SECRET of at least 32 characters.
Connect an Atlas database using MONGODB_URI or MONGO_URI and redeploy. Without a URI,
the app supports anonymous coding practice, quizzes and shareable daily challenges at
/duel. Guest challenge receipts are for informal play with retries. They contain
scores and elapsed time only, and expire at midnight UTC. /api/health reports the mode.

The Vercel build enables JavaScript via QuickJS WebAssembly with a 32 MiB heap per test.
The provided stdin shim and console.log work without access to the host filesystem.
Python, Java, C and C++ use a fresh Vercel Sandbox per submission or custom run.
Set COMPILER_SNAPSHOT on the production project and redeploy. The VM has outbound
networking disabled. The trusted driver runs compilers and user programs as UID
65534 with a three-second execution limit per test. No expected answers enter the VM.
The Sandbox SDK uses the deployment's Vercel identity. Sandbox creation and compute
quotas apply. JavaScript runs independently if that quota is exhausted.

To refresh the compiler image, create a clean python3.13 sandbox in the linked
project. Run sudo dnf install -y gcc gcc-c++ java-21-amazon-corretto-devel inside
it, verify the toolchains and snapshot it with no expiry. Update COMPILER_SNAPSHOT
and redeploy. Check with node tools/check-languages.mjs https://codenger-hub.vercel.app
and set CHECK_STDIN=1 to also exercise custom input. Use only clean build sandboxes
for snapshots. Never expose the local development runner.
On Vercel set request and spending limits before inviting a large group.

## Daily Sprint

The arena at / rotates three practice problems at midnight UTC. Log in and submit
from the arena for 100, 200 or 300 points. Only the first correct submission
per task counts. Ties use the server receipt time of the last scoring solution.
Standings refresh every 15 seconds. Keep the problem pool stable during a round.
The original learning homepage is at /hub.

Run npm test for an isolated database and HTTP check, and npm run build for the client.

## Features

- Dashboard: solved count, day streak, best mock test, per-topic progress, activity strip, problem of the day
- Videos: paste a YouTube link (admin) and the lesson plays on the site
- Articles: admin publishes notes with an optional PDF, Drive or GitHub link
- Problem sheet: 159 judged problems including 27 company challenges, with progress bars, search, level filter and a revise list
- Question bank: all 550 questions from the "500+ DSA Practice Questions" PDF in 27 topics. Tick them off as you go. 129 of them link to a problem you can solve and auto-check on the site; solving one ticks it for you
- Problem page: hints that unlock one by one, constraints, sample plus hidden tests, similar problems, personal notes
- Online compiler: run code in 5 languages with custom input
- Study plan: pick a goal, hours per week and weeks, get a week-by-week plan and save it
- Mock test: timed 5 minute core CS quiz with explanations
- Community: updates, interview experiences and doubts, likes and a leaderboard

## Database

You do not need to install MongoDB. If none is running, a built-in database starts automatically
and saves data in `server/.data`. To use your own, copy `server/.env.example` to `server/.env`
and set `MONGO_URI`.

## Admin (Satyam)

Copy `server/.env.example` to `server/.env`, set `ADMIN_EMAIL` to your email, restart, then register
with that email. Admins add videos and articles.

## Languages

The server uses the tools installed on your computer: python, node, gcc, g++, javac and java.
Check with `python --version`, `gcc --version`, `g++ --version`, `javac -version`.

## Adding problems, quiz questions

- Quick way: add a problem to `tools/build_problems.py` (first batch) or `tools/batch2.py` (second batch, linked to bank numbers) with a reference solution, then run
  `python tools/build_problems.py`. It writes `server/problems.json` with correct expected outputs.
- Restart the server. Only problems whose title is new are added, so users keep their progress.
- Each test is an input text and the exact expected output. The first test is the sample, the rest are hidden.
- Quiz questions live in `server/seed.js`.

The classic problems (LeetCode, GeeksforGeeks and CodeChef style) are written in our own words
with our own test data. Each problem page has a link to find the original on that site.

## Before going online

Local development executes code on your computer. Only run trusted code and never expose the dev servers.

Build the client, then start npm start --prefix server with NODE_ENV=production,
MONGO_URI, CLIENT_URL and a unique random JWT_SECRET of at least 32 characters.
Express serves client/dist. Production registration creates ordinary users only.
Assign admin roles manually to verified accounts in MongoDB.

As an alternative to Vercel Sandbox, set JUDGE_URL to an isolated Judge0 service supporting synchronous submissions
and base64 encoding. Set JUDGE_TOKEN if required. Verify the five language IDs in
server/runner.js against your instance. With neither JUDGE_URL nor COMPILER_SNAPSHOT, only sandboxed JavaScript runs in production.
Before public launch, test the judge, configure HTTPS and request limits at your proxy,
and verify database backups. These rounds reuse practice tasks and are intended for informal competition.

## Question bank

`server/bank.json` holds the 550 question titles taken from the PDF. `server/links.json` says which judged problem
covers which question number. Design-style questions (like "Design Twitter") and some very large ones are tick-only
because they cannot be checked with plain input and output. To make another bank question solvable, add a problem
in `tools/batch2.py`, add its title and question number to the `BANK` table at the bottom of that file, and run
`python tools/build_problems.py`.
