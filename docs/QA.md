# Verification summary

Tested with Node 24, MongoDB 8.0.12, Linux and headless Chromium. A clean dependency install, automatic MongoDB download, production build and local start passed. The refactored app also opened the existing database with four projects, 132 reports and 24 test cases. Firefox, Edge and hosted environments remain unverified.

## Automated tests

Run `npm test` from the project root. The suite starts its own API on a free port, seeds a temporary database and removes it after testing. It does not require a running demo. All **12 tests passed**.

| File | Tests | Checks |
|---|---:|---|
| [Client filters](../client/tests/filterBugs.test.js) | 2 | Module search, dates, severity order and preserving the original list |
| [Shared rules](../server/tests/workflow.test.js) | 3 | Assignment permissions, retesting, closure, open bug count and pass rate |
| [API integration](../server/tests/api.test.js) | 7 | Account isolation, registration and access, project membership, bug lifecycle, screenshots, executions, role and session changes |

The [practice exercises](EXERCISES.md) were checked in a separate copy. The new search test failed before the change. After applying all three exercises, that copy passed the tests and the frontend build.

## Browser and API walkthrough

| Reproduction | Expected result | Outcome |
|---|---|---|
| Open the dashboard, choose Storefront and change the chart period | The scoped count becomes 33 on fresh sample data | Passed |
| As Maya create an unassigned report with a screenshot, edit priority and open it | The screenshot is still present and the status changes to Open | Passed |
| Assign Noah and add a comment | Noah can find the report under Assigned to me | Passed |
| As Noah start work and mark the report Fixed | Maya can begin retesting | Passed |
| As Maya record a passing execution with the bug linked | The history link returns to the bug, which can be closed | Passed |
| As admin create a project, select members and archive it | The detail page shows the members and updated status | Passed |
| Use the navigation at a 390 px viewport | The dashboard fits the viewport, with horizontal scrolling confined to tables | Passed |
| Request a New to Closed change | The server responds with HTTP 400 | Passed via API |
| As a developer try to assign a bug | The server responds with HTTP 403 | Passed via API |
| Sign out and reuse the same token | The server responds with HTTP 401 | Passed via API |

## Users and theme checks in Chromium

| Reproduction | Expected result | Outcome |
|---|---|---|
| Delay Maya's status request in the browser | Only her row is busy. Noah and Lina can still be edited. | Passed |
| Update Noah while Maya's save is pending, complete Maya's request last and reload | Both changes persist and Lina remains active. | Passed |
| Return a permission error on a role change | The affected row shows the error and retains its original role. | Passed |
| Deactivate and reactivate Maya | Other accounts and their sessions stay unchanged. | Passed via API |
| Create an account, change it to Developer as an admin and sign in again | The account starts as Tester and then displays Developer. | Passed |
| Choose different themes for Alex and Maya in the same browser | Each account keeps its selection after switching users. | Passed |
| Choose System, change the device scheme and check the Users page from 320 to 1380 px | The colors follow the system and the page stays within the viewport. | Passed |

## Defects found during development

**QA-01 · High · Fixed.** A tester could request Closed on a New bug because the role check alone permitted closure. The shared transition map now rejects that request. The regression test expects HTTP 400 before opening the report.

**QA-02 · Medium · Fixed.** The original bug list query included screenshot data for every issue, increasing the dashboard response size with each attachment. The list projection now excludes screenshots. The detail screen requests the selected record separately. Large attachment performance has not been benchmarked.

**QA-03 · Medium · Fixed.** A clean first run could fail when the user's home cache directory was unavailable. MongoDB now downloads its executable into a cache under node_modules. The automatic download and tests succeeded without an .env file.

**QA-04 · Medium · Fixed.** Every user's controls temporarily appeared disabled when an admin changed one account. The Users page was reading a single pending flag for the whole workspace. Each UserRow now manages its own pending state. When the server responds, replaceMember matches the returned user ID and updates just that entry in the latest list.
