# Three changes you can make yourself

Use a practice copy or a Git branch. Run `npm test` before changing anything. Then work through one exercise at a time. The examples below are optional changes to the supplied project.

## 1. Change the default priority

**Goal**  New bug forms should start at P2. Editing a saved P4 report should still show P4.

1. Open [BugForm.jsx](../client/src/pages/BugForm.jsx). Find the select with `name="priority"`.
2. Change only the fallback in `defaultValue={bug?.priority || "P3"}` to `"P2"`.
3. Open a new report. Confirm P2 is selected. Save it as P4, click Edit and confirm P4 is still selected.

**Explain it.** The form reads the saved value first. The fallback only applies when there is no existing priority. The backend still accepts the same four allowed priorities.

## 2. Search by environment

**Goal**  Searching for “firefox” should find a bug whose environment is Firefox even when the title never mentions it.

First, add this test at the end of [filterBugs.test.js](../client/tests/filterBugs.test.js).

```js
test("search includes the environment", () => {
  const report = { ...bugs[0], environment: "Firefox on Linux" };
  const results = filterBugs([report], { query: "firefox" });
  assert.deepEqual(results, [report]);
});
```

Run `node --test client/tests/filterBugs.test.js`. The new test should fail. Inspect the line in [filterBugs.js](../client/src/utils/filterBugs.js) that builds the searchable text. Add the missing field.

```js
const text = [bug._id, bug.title, bug.module, bug.environment]
  .join(" ")
  .toLowerCase();
```

Run the same test again. Check that the date and sorting tests still pass. Explain why the change needs no database migration. The report already stores its environment.

## 3. Add a build version to a bug

**Goal**  A tester should be able to save a build version such as 2.4.1, change it later and still open older reports that have no version.

Use the same property name, `buildVersion`, in all four files.

**A. [Bug.js](../server/models/Bug.js)**

Add this line inside the Mongoose schema beside environment.

```js
buildVersion: { type: String, default: "" },
```

**B. [bugFields.js](../server/utils/bugFields.js)**

Add `optionalText` to the existing import from validation.js. Add the following property inside the object returned by readBugFields.

```js
buildVersion: optionalText(input.buildVersion, "build version"),
```

This function runs for both create and edit. Without the new property, the server would leave the incoming value out of the saved fields.

**C. [BugForm.jsx](../client/src/pages/BugForm.jsx)**

Place the following label beside the Environment label. FormData automatically reads named inputs.

```jsx
<label>
  Build version
  <input name="buildVersion" defaultValue={bug?.buildVersion} />
</label>
```

**D. [BugDetails.jsx](../client/src/pages/BugDetails.jsx)**

Insert this line inside RecordDetails beside the Environment detail.

```jsx
<Detail label="Build version">{bug.buildVersion}</Detail>
```

**Verify the change.** Add this test at the end of [api.test.js](../server/tests/api.test.js).

```js
test("a build version survives an unrelated edit", async () => {
  const bug = await request(tester, "POST", "/bugs", {
    ...report,
    buildVersion: "2.4.1",
  });
  assert.equal(bug.buildVersion, "2.4.1");
  const path = "/bugs/" + bug._id;
  await request(tester, "PATCH", path, { priority: "P2" });
  const saved = await request(tester, "GET", path);
  assert.equal(saved.buildVersion, "2.4.1");
});
```

Run `npm test` and `npm run build`. Open one older bug, create a new bug with a version, edit its priority and refresh the page. If the field disappears, use the Network tab to check the outgoing payload and the server response separately.

## A habit for your next change

Write down the expected behavior, add a small test, make the smallest edit that passes it and review the diff. Explain the original problem, the code you changed and the evidence that it works. If you are using Git, keep unrelated changes in separate commits.
