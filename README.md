# TrackMyJobs

**A job application tracker that tells you who to follow up with today.**

![Home page: a feed of the companies that need a follow-up](docs/home.jpg)

## The problem

Applying is easy to track in a spreadsheet. Silence is not. After thirty applications, nobody remembers which company has said nothing for nine days, or that a second follow-up is overdue. Most trackers show you where each application *is*. TrackMyJobs starts with what to *do next*.

## Run it

You need Node.js 22.12 or newer. You do **not** need to install MongoDB or create a `.env` file.

```bash
git clone https://github.com/Organic42/trackmyjobs.git
cd trackmyjobs
npm run install:all
npm run dev
```

Open http://localhost:5173, create an account, and choose **Explore with sample data**.

> The install takes a few minutes the first time, because it downloads a MongoDB binary (about 900 MB on Windows) for local development and tests. To use your own MongoDB or Atlas database for the app, copy `server/.env.example` to `server/.env` and set `MONGO_URI`.

| Command | What it does |
|---|---|
| `npm run dev` | API on port 5000, web app on port 5173 |
| `npm test` | API, business-rule and game-rule tests |
| `npm run lint` | ESLint |
| `npm run build` | Production build of the web app |
| `npm start` | With `NODE_ENV=production`, serves the API and the built app together |

## Features

- **Home feed.** Applications that have been quiet for 7 days, most overdue first, with one click to log a follow-up. What is coming up next is listed below.
- **Quiet meter.** 21 marks, one per day, in three groups: follow up, follow up again, let it go.
- **Board.** Drag cards between stages, or press Shift + ← → on a selected card. On a phone, change the status in the details panel.
- **Timeline.** Every status change and follow-up is recorded automatically.
- **Stipend.** Record the monthly stipend for a role, or leave it empty if it is unknown.
- **Insights.** Reply rate, typical days to a reply, and how many applications reached an interview or offer.
- **Search.** Type in the top bar on any page, and matches appear on the board.
- **Take a break.** A small Snake game for the wait, linked at the bottom of the home page. After every 3 replies, a follow-up token appears that shortens the snake and gives bonus points.
- **Accounts.** Each person sees only their own applications.

| Board | Details and timeline | On a phone |
|---|---|---|
| ![Board](docs/board.jpg) | ![Details panel](docs/details.jpg) | <img src="docs/mobile.jpg" alt="Mobile layout" width="300"> |

### The follow-up rule

The clock starts at the last contact: applying, a follow-up, or a status change. After 7 quiet days, a follow-up is due. After two unanswered follow-ups and 7 more quiet days, the app suggests closing the application. Without delays, that is day 7, 14 and 21.

These intervals come from common career advice, not hard data, so they are two constants in [`followUp.js`](server/src/domain/followUp.js).

## Technology

**React 19**, React Router and Vite · **Express 5** on **Node.js** · **MongoDB** with Mongoose · zod · JWT and bcrypt · Vitest and Supertest

## Architecture

```mermaid
flowchart LR
  UI[React app] -->|/api + JWT| R[Routes]
  R --> M[Middleware<br/>auth, validation]
  M --> C[Controllers]
  C --> Mo[Mongoose models]
  Mo --> DB[(MongoDB)]
  Mo & C --> D[Domain rules<br/>follow-ups, insights]
  C -.errors.-> E[Error handler]
```

```
server/src
├── domain/        Business rules as plain functions: no Express, no database
├── models/        Mongoose schemas, and the methods that change an application
├── controllers/   Turn a request into a model call and a response
├── middleware/    Auth, validation, rate limiting, error handling
├── validators/    zod schemas for every request body
├── routes/        URL → middleware → controller
└── config/        Environment and database connection

client/src
├── api/           The only code that calls fetch
├── context/       Who is logged in
├── hooks/         useApplications (board data), useFieldErrors (API errors → form fields)
├── components/    Top bar, feed post, board, quiet meter, details panel, insights
├── game/          Snake rules as plain functions, with their tests: no React
└── pages/         Workspace (shared layout and data), Home, BoardPage, Break (the game), log in, sign up
```

### API

Everything under `/api/applications` needs an `Authorization: Bearer <token>` header. Errors always look like `{ "error": { "message", "details?" } }`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Returns `{ user, token }` |
| GET | `/api/auth/me` | Current user |
| GET, POST | `/api/applications` | List, create |
| GET, PATCH, DELETE | `/api/applications/:id` | Read (with timeline), update, delete |
| POST | `/api/applications/:id/follow-ups` | Log a follow-up |
| GET | `/api/applications/insights` | Reply rate and totals |
| POST | `/api/applications/sample` | Fill an empty board with sample data |
| GET | `/api/health` | Health check |

## Decisions and trade-offs

- **The follow-up rule runs on the server, as a pure function.** There is one source of truth, and tests can pass in any date instead of faking the clock.
- **The timeline is embedded in each application.** Events are few and only read with their application, and one save keeps both consistent. A very long history would need its own collection.
- **Status changes go through one model method.** It records the event, restarts the clock and notes the first reply, so no route can forget one of those steps.
- **Insights use the median.** One company replying after 90 days should not change the typical wait.
- **The board loads all of a user's applications and searches in the browser.** This is instant for hundreds of applications. Thousands would need paging and server-side search.
- **Native drag and drop and `<dialog>` instead of libraries.** Less code to ship, and the browser handles focus and Escape. Native dragging does not work on most touch screens, hence the status field.
- **Another user's application returns 404, not 403**, so the API never confirms that an id exists.

## Testing

`npm test` runs 38 server tests against the real Express app and a real, temporary MongoDB, then 13 tests of the game rules. The server tests focus on what would hurt most if it broke:

- One user cannot read, change, follow up or delete another user's applications
- The follow-up rule at its boundaries (day 6.99 and day 7), and insights with no data
- Script links, impossible dates and attempts to set internal fields are rejected or ignored
- Timeline events, and the clock restarting after a follow-up
- Stipend values: numbers and form text are accepted, empty means no value, 0 stays 0, and invalid amounts get a clear message

The pages and components have no automated tests. Sign-up, form errors, add, edit, delete, drag and drop, keyboard moves, search, the game and the mobile layout were checked in a browser.

**Bugs found while testing**

- The local database lost recent changes when the process was killed. Writes now wait until they are on disk (`journal=true`).
- A `javascript:` link was accepted as a job URL and could have run code when clicked. Only http and https links are allowed now.
- Applied dates showed a day early west of UTC. They are now displayed in UTC.

## Known limitations

- The login token is kept in `localStorage`, which a cross-site scripting bug could read. An httpOnly cookie would be safer.
- There is no password reset, email verification or reminder email.
- On Windows with Node 24.15.0, a test run occasionally stops with "Worker exited unexpectedly". No test has failed in those runs, and running `npm test` again works. The cause is not confirmed. The GitHub checks use Node 22 on Linux and have not shown it.
- Moving a card by mistake and back again stays in the timeline and restarts its follow-up clock.

## AI development experience

I used the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) for five activities: understanding code, adding a feature, writing tests, fixing a bug, and designing and building a small game. For every code change, Code0 wrote a plan first and I approved it before it edited any files.

The checks below combine the test suite, trying the app in a browser, and AI-assisted code review.

**Setup:** the first chat failed because Code0 needs the GitHub Copilot CLI, which is a separate install. Running `npm install -g @github/copilot` and restarting VS Code fixed it.

### 1. Understanding: tracing the login flow

- **Goal:** follow a login from the React form to the saved token, across the client and the server.
- **How Code0 helped:** it listed the files and functions in the right order in 47 seconds, without changing any code.
- **What was checked:** each step was compared with the code. The path was correct, with one unclear step and three gaps:
  - It said `AuthForm` reads the credentials and `login` from `useAuth()`. Only `login` comes from there. The email and password are the form's own state.
  - It left out the Vite proxy that forwards `/api` to the Express server in development.
  - It left out that `User.toJSON` removes the password hash before the user is sent back.
  - It named the rate limiter but not its rule: 20 failed attempts per 15 minutes.
- **Outcome:** a usable map of the login code.

### 2. Feature: adding a stipend field

- **Goal:** an optional monthly stipend in whole rupees, where empty means "no value" and not 0.
- **How Code0 helped:** it planned and made the change in the model, the validation and the form.
- **What was checked:** the first plan did not say that a form sends numbers as text, so `"25000"` would have been refused. The plan was corrected before any code was written. In the app, 25000 was saved, 0 stayed 0, and clearing the field removed the value.
- **Outcome:** the field works for adding and editing. Moving a card to another stage keeps the stipend.

### 3. Testing: covering the stipend field

- **Goal:** API tests for a valid, an empty, a cleared and a negative stipend.
- **How Code0 helped:** it wrote four tests in the style of the existing ones.
- **What was checked:** the tests were run before the field existed, and three of the four failed, as they should. Code0's own test command found no files, because npm already runs inside `server/`. Code0 reported this instead of claiming success.
- **Outcome:** tests that caught a real bug in the next step.

### 4. Debugging: fixing the stipend validation

- **Goal:** make the two tests that still failed pass.
- **The bug:** the new validation accepted only text. The form worked, but the API refused the number `25000`. Invalid values also showed "Invalid input" instead of a useful message. Code0 had missed this because it built the field and the tests on separate branches, and had not run them together.
- **How Code0 helped:** it rewrote the rule to accept both forms and added tests for zero, text, decimals and negative text.
- **What was checked:** all 38 tests pass. In the app, -5 and 2.5 now show "Enter a whole number, 0 or more".
- **Outcome:** the bug was fixed before the feature reached `main`.

### 5. Design and build: a "Take a break" game

- **Goal:** a small Snake game that fits the app instead of a plain copy, with rules that can be tested without a browser.
- **How Code0 helped:** it suggested three twists. I chose the follow-up token. Code0 then built the rules, the page and the tests on its own branch. It also noticed that an account with no applications would have seen the welcome screen instead of the game.
- **What was checked:**
  - Before approval, the plan was given exact token rules and a rule for two quick key presses, which could otherwise turn the snake back into itself.
  - Code0 stopped and reported that one of its own tests failed. The test was wrong, not the game: its board was too small, so the snake hit the wall.
  - Another test passed without checking anything. It was meant to prove that a second token never appears, but it never collected enough replies for one. Removing the rule from a copy of the code did not make that test fail.
  - After the fixes, 15 deliberate mistakes were made in copies of the rules, and the tests caught 13. The other two are rare cases that the code handles but no test covers.
- **Outcome:** a working game with 13 rule tests, and no new packages or server changes.

### Lessons

Code0 was fast and kept to the approved files. Reading a plan before approving it matters: that is where the missing conversion was caught. "All tests passed" only covers the tests on the current branch, so check which ones ran. A passing test can also prove nothing, so break the code on purpose and see if the test notices.
