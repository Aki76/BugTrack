# BugTrack

**[Live BugTrack demo](https://bugtrack-student-updated.onrender.com/)** (Free hosting may take a minute to wake up. Use sample data only.)

BugTrack lets a software team report defects, assign fixes and record the test results that support closing or reopening a bug. This MERN project uses one npm setup for the React client and Express server.

**[Start with the code walkthrough](docs/WALKTHROUGH.md)** · [Practice for a viva or interview](docs/INTERVIEW.md) · [Try three changes](docs/EXERCISES.md)

![BugTrack dashboard](docs/dashboard.png)

## Update an existing Student Edition

Stop the running app with Ctrl+C. Extract this ZIP into a separate folder. If you are using the previous Student Edition, copy the updated client folder into your existing project beside package.json and merge it with the existing client folder. Back up any custom edits first. Keep your existing .data and .env in place. No dependencies or database settings have changed. Run `npm run demo` from your existing project to rebuild and restart.

## Run the demo

Install Node.js 24 with npm. Extract the ZIP, open the folder containing this README and package.json in VS Code, then open its terminal.

```sh
npm ci
npm run demo
```

Open [localhost:5000](http://localhost:5000) once the terminal prints “BugTrack running”. The first run needs internet access to download dependencies and MongoDB 8.0.12. A separate Atlas account and a local MongoDB installation are optional. The demo automatically opens the admin dashboard at the root URL. It starts with four projects, 132 sample bugs and 24 test cases.

Use the sign-out icon at the bottom of the sidebar to switch accounts. All three demo accounts use the password **BugTrackDemo**. Use only sample data and keep the demo private.

| Role | Email | Try this |
|---|---|---|
| Admin | alex@demo.test | Create a project, select members and manage accounts |
| Tester | maya@demo.test | Report a bug, assign it to Noah and record a test result |
| Developer | noah@demo.test | Find the assigned bug, start work, comment and mark it fixed |

Stop the app with Ctrl+C. MongoDB stores local records in `.data/`. Running the demo again keeps your changes. Seed data is added only if there are no users. The demo generates a temporary signing key unless you supply JWT_SECRET, so you may need to sign in again after a restart.

## Roles and themes

**Registration.** New accounts start as Testers. To make an account a Developer, sign in as Alex in the demo. In Users, find the correct email and select Developer in that row. This saves immediately and signs that user out. Under Projects, open a project, choose Edit, add the user to Members and save. Keep the existing members selected with Ctrl on Windows or Command on macOS. The developer can now sign in and be assigned bugs in that project.

**Account access.** In [Users](docs/users-light.png), check the status beside the name before selecting Activate or Deactivate. During a save, only that person's controls are disabled. Updating another person while the first request is pending is supported. Deactivation ends the selected user's sessions. Reactivation lets them sign in again. The current administrator cannot edit their own access.

**Appearance.** Choose Light, Dark or System in the header or on the sign-in screen. System follows the device's color scheme. Each account remembers its choice in that browser. A first-time sign-in inherits the sign-in screen's preference. [Dark dashboard](docs/dashboard-dark.png) · [Dark users screen](docs/users-dark.png)

## Find the code

| Question | Start here |
|---|---|
| Which page opens at a URL? | [React routes](client/src/WorkspaceRoutes.jsx) |
| How does each account update independently? | [UserRow](client/src/pages/Users.jsx) and [replaceMember](client/src/App.jsx) |
| Where is the theme stored? | [ThemePicker](client/src/components/ThemePicker.jsx) and [CSS colors](client/src/index.css) |
| What happens when I click Save? | [Bug form](client/src/pages/BugForm.jsx) and [Axios setup](client/src/services/api.js) |
| How does a request reach the server? | [Express app](server/app.js) and [bug routes](server/routes/bugRoutes.js) |
| Who can do what? | [Authentication](server/middleware/auth.js), [project access](server/middleware/projects.js) and [workflow rules](shared/workflow.js) |
| Where is data saved? | [Bug controller](server/controllers/bugController.js) and [Mongoose schemas](server/models/) |
| How are charts calculated? | [Dashboard](client/src/pages/Dashboard.jsx) and [statistics](shared/statistics.js) |
| How do I verify a change? | [Test summary](docs/QA.md), [API tests](server/tests/api.test.js) and [Postman collection](docs/BugTrack.postman_collection.json) |

## Develop and test

Run all commands from the project root. The folders `client/` and `server/` share one package.json and lockfile.

| Command | Purpose |
|---|---|
| `npm test` | Run unit and API tests. A separate temporary MongoDB database keeps your demo records untouched. |
| `npm run build` | Compile the React frontend into dist/ |
| `npm run demo` | Build the UI and serve both UI and API on port 5000 |
| `npm run api` | Start the demo API and restart it on backend edits |
| `npm run dev` | Run Vite with live frontend updates and forward /api to port 5000 |

For editing, stop the combined demo. Run `npm run api` in one terminal and `npm run dev` in another. Open the Vite URL, usually [localhost:5173](http://localhost:5173). Only one API process should use the local database at a time.

**Setup tips.** The message “.env not found. Continuing without it.” is expected in the demo. If the MongoDB download is unavailable, copy [.env.example](.env.example) to .env and point MONGOMS_SYSTEM_BINARY at an installed mongod executable. If port 5000 is busy, stop the other server or change PORT and the proxy in [vite.config.mjs](vite.config.mjs) together.

## API and deployment notes

[Original brief and endpoint directory](specification.md#7-rest-api-architecture) · [Report form](docs/report.png) · [Mobile view](docs/mobile.png)

The API accepts JSON under `/api`. In Postman, import the collection and run Login first. It saves the JWT to the collection's token variable. Choose IDs from the list requests before running any update or delete. Registration takes name, email, password and confirmPassword. Assignment takes assigned. A status change takes status. Member additions take userId. Account settings use role and active. Screenshots are PNG, JPEG or WebP data URLs up to 2 MB of image data.

To use your own database, provide MONGO_URI and a long random JWT_SECRET through environment variables. Set ADMIN_EMAIL and ADMIN_INVITE for the first administrator. Register with that email and invitation, then remove ADMIN_INVITE. Other registrations default to Tester. Keep secrets out of Git and the browser.

For a single hosted service, use a clean database, NODE_ENV=production, `npm ci && npm run build` and `npm start`. Demo sign-in is disabled with a custom database or production mode. For separate frontend hosting, serve dist/, proxy /api requests to the backend and rewrite client routes to /index.html.

This version is for learning and demonstrations. Before public use, review token storage, add login throttling, verify email ownership, paginate large lists, back up the database and test the hosting environment.
