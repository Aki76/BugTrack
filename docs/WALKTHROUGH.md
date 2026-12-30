# Follow one bug from the screen to MongoDB

Start the [demo](../README.md#run-the-demo). Sign out of the admin account and sign in as Maya. Keep your editor beside the browser. Your first goal is to answer one question.

**When I click Save, who decides the bug ID, reporter and initial status?**

## 1. Make a report you can trace

Choose **Report bug**. Use the following sample and leave the developer unassigned.

| Field | Example |
|---|---|
| Project | Storefront |
| Title | Cart count stays at zero |
| Description | Adding an item updates the cart page but leaves the header count unchanged. |
| Module | Cart |
| Steps | Open a product. Click Add to cart. Read the header count. |
| Expected result | The count increases from 0 to 1. |
| Actual result | The count stays at 0. |
| Environment | Chrome on Windows |
| Severity and priority | Medium and P3 |

Before saving, open the browser's developer tools, choose **Network**, and select **Fetch/XHR**. Click **Save** once. Find the **POST** request ending in `/api/bugs`. Compare the **Payload** and **Response** tabs. You should see a new `_id`, `user`, `status` and timestamps in the response. Keep the ID for the next steps. Avoid sharing the Authorization header or screenshots that expose it.

## 2. Read these files in order

```text
Browser                                  Server                            Database
BugForm.handleSubmit  ── POST /api/bugs → authenticate → loadProjects
                                          ↓
                                         createBug → Bug.create ─────────→ bugs
                                          ↓
                                         logActivity ────────────────────→ activities
BugDetails            ←── JSON response ─ res.json(bug)
```

| Step | Open this file | What to look for |
|---|---|---|
| 1 | [BugForm.jsx](../client/src/pages/BugForm.jsx) | Find `handleSubmit`. The browser gathers input names and values with FormData. A new report uses POST. Editing uses PATCH with the existing ID. |
| 2 | [api.js](../client/src/services/api.js) | Axios adds the base path /api and attaches the saved token to the request. |
| 3 | [app.js](../server/app.js) | Express parses JSON. `authenticate` identifies Maya. `loadProjects` prepares the list of projects she can access. Express sends requests starting with /api/bugs to bugRoutes. |
| 4 | [bugRoutes.js](../server/routes/bugRoutes.js) | `router.post("/", createBug)` maps the HTTP method and remaining path to a named function. The prefix was already matched by app.js. |
| 5 | [bugController.js](../server/controllers/bugController.js) | Find `createBug`. It checks the active project, validates fields and optionally verifies an assigned developer. |
| 6 | [Bug.js](../server/models/Bug.js) | Mongoose defines what MongoDB will store and which fields are required. `timestamps: true` supplies createdAt and updatedAt. |
| 7 | [App.jsx](../client/src/App.jsx) | After the server responds, the form calls `refresh()` to reload the workspace and `navigate()` to open the saved bug. [BugDetails.jsx](../client/src/pages/BugDetails.jsx) loads its screenshot, comments and history. |

**Answer.** Express supplies the values in `createBug`. The [counter](../server/models/Counter.js) increments the BUG sequence. The authenticated account supplies `req.user.id`. An unassigned report starts as New. A valid developer selected during creation starts it as Assigned. The form cannot set a different reporter by adding a hidden input.

## 3. Read the JavaScript in plain English

The following is the central part of [createBug](../server/controllers/bugController.js).

```js
const bug = await Bug.create({
  ...fields,
  _id: await nextId("BUG"),
  project,
  user: req.user.id,
  assigned: developer?.id || "",
  status: developer ? "Assigned" : "New",
});
```

- `await` lets the function wait for an asynchronous operation to finish while Node can handle other requests.
- `...fields` copies the properties returned by [readBugFields](../server/utils/bugFields.js). That function lists the accepted report fields explicitly.
- `project` is shorthand for `project: project`.
- `developer?.id` safely reads the developer ID if one exists. The fallback `|| ""` stores an empty string when there is no assignee.
- `condition ? a : b` chooses between two values. Here the presence of a developer determines the initial status.

## 4. Change the same bug's status

1. As Maya, choose **Open** and assign Noah Williams. The assignment writes both the developer ID and the status Assigned.
2. Sign out and sign in as Noah. Click **Assigned to me**, or search for the saved ID. Select **In Progress**, add a comment about the fix and select **Fixed**.
3. Sign in as Maya and select **Retesting**. Create a test case under Storefront, enter the cart steps and record an execution linked to the bug.
4. Return to the bug using the link in execution history. Choose **Closed** for a successful retest or **Reopened** for a failed one. Reassign reopened bugs to start another cycle.

Recording an execution and closing a bug are separate actions. That allows a tester to record more than one check before making a decision.

**Read the rule twice.** [BugActions.jsx](../client/src/components/BugActions.jsx) decides which actions to show. [changeBugStatus](../server/controllers/bugController.js) enforces the decision on the server. Both use [workflow.js](../shared/workflow.js). A user can send a request outside the UI, so the server must check it independently.

## 5. Understand the rest of the project

| Concept | Where to see it in BugTrack |
|---|---|
| State | [Dashboard.jsx](../client/src/pages/Dashboard.jsx) uses useState to remember the selected project. Changing it recalculates the displayed counts. |
| Props | Dashboard passes a list of bugs to BugTable. The table receives the list as a function argument. |
| Context | [WorkspaceContext.js](../client/src/context/WorkspaceContext.js) lets signed-in pages read the same user, projects and refresh function. |
| Effect | [BugDetails.jsx](../client/src/pages/BugDetails.jsx) uses useEffect to fetch related data after rendering. Its cleanup prevents a late response from updating the wrong page. |
| Middleware | [auth.js](../server/middleware/auth.js) checks the token, adds req.user and calls next() to continue the request. |
| Controller | [testCaseController.js](../server/controllers/testCaseController.js) checks a linked bug's project, writes an execution and updates the latest test status. |
| Model | [TestCase.js](../server/models/TestCase.js) stores the reusable scenario. [Execution.js](../server/models/Execution.js) stores an individual attempt. |

### How the records connect

- A project contains user IDs in `members`. A user can belong to several projects.
- A bug and a test case each store a `project` ID. A bug's `user` is its reporter and `assigned` is its developer.
- A comment's `parent` is a bug ID. An execution's `parent` is a test case ID. A run can optionally store a `linkedBug` from the same project.
- An activity stores the actor, project, affected record ID, message and time. It explains who changed what.

## 6. Prove your understanding

Run `npm test`. Find the lifecycle test in [api.test.js](../server/tests/api.test.js). Before reading each assertion, predict what would happen if a tester tried to close a New report or a developer tried to assign it. The first returns 400 because the transition is invalid. The second returns 403 because the developer lacks that permission.

Next, [make a small change yourself](EXERCISES.md) or [rehearse a short demo](INTERVIEW.md).
