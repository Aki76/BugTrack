# BugTrack interview and viva guide

## A 30-second explanation

> BugTrack helps a QA team follow a defect from discovery to verification. A tester records the steps and expected result, a developer fixes the issue, and the tester links a new test run before closing or reopening the report. React handles the forms and dashboard. Express verifies the user, project access and workflow rules. Mongoose stores the records in MongoDB. One design choice I can demonstrate is how the API prevents a user from skipping retesting.

Use your own words. Pick one change you personally made and be ready to show the code and test for it.

## A five-minute demonstration

| Time | Show | Explain |
|---|---|---|
| 0–1 min | Filter the dashboard to Storefront | Open bugs include work in progress and reopened reports. A bug can count in more than one card. |
| 1–2 min | As Maya, submit an unassigned bug, open it and assign Noah | The API generates its ID. Assignment checks the developer belongs to this project. |
| 2–3 min | As Noah, open Assigned to me, start work, comment and mark it Fixed | A developer can update an assigned report only at the allowed stages. |
| 3–4 min | As Maya, retest, link a passing execution, then close the bug | The execution describes what happened during a particular run. The history shows who changed the bug. |
| 4–5 min | Open [workflow.js](../shared/workflow.js) and the lifecycle test in [api.test.js](../server/tests/api.test.js) | Explain why a New report cannot jump to Closed. Show the expected 400 response and a successful path. |

For practice, use three separate browser profiles or sign out between roles. Tabs in one profile share the login token.

## Questions you can answer from the code

**1. What are the three layers?**

React handles presentation. Node runs Express, which handles requests and business rules. MongoDB stores the data. Mongoose defines schemas and provides database operations.

**2. What is the difference between a route, middleware and a controller?**

A route matches an HTTP method and path. Middleware performs shared checks before the action. The controller performs that action and sends a response. In [bugRoutes.js](../server/routes/bugRoutes.js), a DELETE request goes through findBug and adminOnly before reaching deleteBug.

**3. How does authentication work?**

Registration hashes the password with bcrypt. Login compares the submitted password with that hash. Express signs a JWT containing a user ID and session identifier with a 12-hour expiry. Axios sends it in the Authorization header. The server checks the signature, expiry, active account and stored session. Logout clears that session, revoking the account's existing tokens.

**4. How does authorization work?**

[Project middleware](../server/middleware/projects.js) finds the projects the user may access. Bug queries include those project IDs. Role checks restrict operations such as deletion. The status endpoint also checks assignment and the allowed next status. Hiding a button alone would leave the endpoint exposed.

**5. Why have separate endpoints for editing, assigning and changing status?**

The reporter may correct a description. A tester can assign a developer. The assigned developer may mark the work fixed. Each operation needs different validation and a different history entry. [readBugFields](../server/utils/bugFields.js) limits what an ordinary edit can update.

**6. How do you avoid duplicate IDs?**

[Counter.js](../server/models/Counter.js) uses MongoDB's atomic $inc for each prefix. Two requests get separate numbers. Counting documents and adding one could reuse an ID after deletion. A failed save can leave a gap, which is acceptable because uniqueness matters more than consecutive numbers.

**7. What is the difference between severity and priority?**

Severity describes the impact of a defect. Priority describes how urgently the team should fix it. A typo on a launch page might have low technical impact but a high priority just before a campaign.

**8. Why are test cases and executions separate?**

The test case stores a reusable scenario and expected result. Each execution stores one actual result, tester, time and optional linked bug. The latest result also lives on the test case for the dashboard. A failed run followed by a pass leaves both executions in history.

**9. How is the pass rate calculated?**

[statistics.js](../shared/statistics.js) divides the number of test cases whose latest status is Pass by all test cases in scope. Two passes, one failure and one unexecuted case give 50%. With zero cases the dashboard displays 0%.

**10. How did you verify the permissions?**

The [API tests](../server/tests/api.test.js) start Express on a temporary port and use an isolated MongoDB database. They send real HTTP requests, including forbidden actions. For example, a developer's attempt to assign a bug returns 403. A signed-out token returns 401. Requesting another team's bug returns 404.

**11. What was one bug and how was it fixed?**

An earlier version allowed some out-of-order status updates. The fix checks the requested status against the allowed next steps. A regression test tries New to Closed and expects rejection. Explain the exact line in changeBugStatus before discussing this example.

**12. What would you change for a larger team?**

The current client reloads complete lists after a successful write. This keeps the code easy to trace but costs more as lists grow. A first improvement would be server-side pagination and filters. Other priorities include login throttling, safer browser token handling, separate screenshot storage and transactions for related writes such as saving a test run and updating the summary.

## Practice without notes

Draw the request path. Point out where the reporter comes from, where project access is checked, and how the result reaches the detail page. Then choose one [exercise](EXERCISES.md) and explain the smallest change that would satisfy it.
