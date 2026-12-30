import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { api } from "../services/api.js";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { projectName, userName } from "../utils/display.js";
import { PageTitle } from "../components/Common.jsx";
import { RecordDetails, Detail } from "../components/RecordDetails.jsx";
import ActivityFeed from "../components/ActivityFeed.jsx";
import BugActions from "../components/BugActions.jsx";

export default function BugDetails() {
  const { id } = useParams();
  const { bugs, user, users, projects, run, refresh, busy } = useWorkspace();
  const bug = bugs.find((bug) => bug._id === id);
  const [screenshot, setScreenshot] = useState("");
  const [comments, setComments] = useState([]);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const path = "/bugs/" + id;

  // The list already has the main fields. Fetch the larger details on demand.
  useEffect(() => {
    let cancelled = false;
    async function loadDetails() {
      const [report, comments, history] = await Promise.all([
        api.get(path),
        api.get(path + "/comments"),
        api.get(path + "/history"),
      ]);
      if (cancelled) return;
      setScreenshot(report.data.screenshot);
      setComments(comments.data);
      setHistory(history.data);
      setError("");
    }
    if (bug)
      loadDetails().catch(() => {
        if (!cancelled)
          setError("Could not load bug details. Refresh to try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [path, bug]);

  if (!bug) return <p>Bug unavailable.</p>;

  function addComment(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const message = form.elements.message.value;
    run(async () => {
      await api.post(path + "/comments", { message });
      form.reset();
      await refresh();
    });
  }

  return (
    <>
      <PageTitle title={id} />
      {error && <p role="alert">{error}</p>}
      <RecordDetails
        record={bug}
        title={bug.title}
        path="/bugs"
        canEdit={user.role === "Admin" || user._id === bug.user}
        canDelete={user.role === "Admin"}
        actions={<BugActions bug={bug} />}
      >
        <Detail label="Project">{projectName(projects, bug.project)}</Detail>
        <Detail label="Title">{bug.title}</Detail>
        <Detail label="Description">{bug.description}</Detail>
        <Detail label="Module">{bug.module}</Detail>
        <Detail label="Steps to reproduce">{bug.steps}</Detail>
        <Detail label="Expected result">{bug.expected}</Detail>
        <Detail label="Actual result">{bug.actual}</Detail>
        <Detail label="Environment">{bug.environment}</Detail>
        <Detail label="Severity">{bug.severity}</Detail>
        <Detail label="Priority">{bug.priority}</Detail>
        <Detail label="Assigned developer">
          {userName(users, bug.assigned)}
        </Detail>
        <Detail label="Screenshot">
          {screenshot && <img alt="Bug screenshot" src={screenshot} />}
        </Detail>
      </RecordDetails>
      <form className="card editor" onSubmit={addComment}>
        <label className="wide">
          Message *<textarea name="message" required />
        </label>
        <div className="wide">
          <button className="primary" disabled={busy}>
            Add comment
          </button>
        </div>
      </form>
      <ActivityFeed entries={comments} title="Comments" />
      <ActivityFeed entries={history} title="History" />
    </>
  );
}
