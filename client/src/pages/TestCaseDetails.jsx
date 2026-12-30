import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { testResults } from "../../../shared/constants.js";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { projectName } from "../utils/display.js";
import { RecordDetails, Detail } from "../components/RecordDetails.jsx";
import { PageTitle, Options } from "../components/Common.jsx";
import ActivityFeed from "../components/ActivityFeed.jsx";
import { api } from "../services/api.js";

export default function TestCaseDetails() {
  const { id } = useParams();
  const { user, projects, bugs, testCases, run, busy, refresh } =
    useWorkspace();
  const testCase = testCases.find((test) => test._id === id);
  const [executions, setExecutions] = useState([]);
  const [error, setError] = useState("");
  const path = "/testcases/" + id + "/executions";
  const canManage = user.role !== "Developer";

  useEffect(() => {
    let cancelled = false;
    if (testCase)
      api
        .get(path)
        .then((response) => {
          if (!cancelled) {
            setExecutions(response.data);
            setError("");
          }
        })
        .catch(() => {
          if (!cancelled)
            setError("Could not load test runs. Refresh to try again.");
        });
    return () => {
      cancelled = true;
    };
  }, [path, testCase]);

  if (!testCase) return <p>Test case unavailable.</p>;
  const projectBugs = bugs.filter((bug) => bug.project === testCase.project);

  function execute(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = Object.fromEntries(new FormData(form));
    run(async () => {
      await api.post(path, result);
      form.reset();
      await refresh();
    });
  }

  return (
    <>
      <PageTitle title={id} />
      <RecordDetails
        record={testCase}
        title={testCase.scenario}
        path="/testcases"
        canEdit={canManage}
        canDelete={canManage}
      >
        <Detail label="Project">
          {projectName(projects, testCase.project)}
        </Detail>
        <Detail label="Module">{testCase.module}</Detail>
        <Detail label="Test scenario">{testCase.scenario}</Detail>
        <Detail label="Preconditions">{testCase.preconditions}</Detail>
        <Detail label="Steps">{testCase.steps}</Detail>
        <Detail label="Test data">{testCase.data}</Detail>
        <Detail label="Expected result">{testCase.expected}</Detail>
      </RecordDetails>
      {canManage && (
        <form className="card editor" onSubmit={execute}>
          <label>
            Status *
            <select name="status">
              <Options values={testResults} />
            </select>
          </label>
          <label className="wide">
            Actual result *<textarea required name="actual" />
          </label>
          <label>
            Linked bug
            <select name="linkedBug">
              <option value="">None</option>
              {projectBugs.map((bug) => (
                <option key={bug._id} value={bug._id}>
                  {bug._id} {bug.title}
                </option>
              ))}
            </select>
          </label>
          <div className="wide">
            <button className="primary" disabled={busy}>
              Record execution
            </button>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      <ActivityFeed entries={executions} title="Execution history" />
    </>
  );
}
