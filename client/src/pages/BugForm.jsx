import React, { useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { severityLevels, priorities } from "../../../shared/constants.js";
import { PageTitle, NamedOptions, Options } from "../components/Common.jsx";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { projectDevelopers } from "../utils/display.js";
import { readScreenshot } from "../utils/screenshot.js";
import { api } from "../services/api.js";

export default function BugForm() {
  const { user, users, projects, bugs, run, refresh, busy } = useWorkspace();
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const bug = bugs.find((bug) => bug._id === id);
  const activeProjects = projects.filter(
    (project) => project.status === "Active",
  );
  const [projectId, setProjectId] = useState(
    bug?.project || params.get("project") || activeProjects[0]?._id,
  );
  const project = activeProjects.find((project) => project._id === projectId);
  const developers = projectDevelopers(users, project);

  if (id && !bug) return <p>Bug unavailable.</p>;
  if (bug && user.role !== "Admin" && bug.user !== user._id)
    return <p>Only the reporter or an admin can edit this bug.</p>;
  if (!project)
    return (
      <p>
        Choose an active project from <Link to="/projects">Projects</Link> to
        report or edit a bug.
      </p>
    );

  function handleSubmit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      if (fields.screenshot.size) {
        fields.screenshot = await readScreenshot(fields.screenshot);
      } else {
        // Leaving this field out preserves the existing screenshot on edit.
        delete fields.screenshot;
      }
      let response;
      if (id) {
        response = await api.patch("/bugs/" + id, fields);
      } else {
        response = await api.post("/bugs", fields);
      }
      await refresh();
      navigate("/bugs/" + response.data._id);
    });
  }

  return (
    <>
      <PageTitle title={id ? "Edit " + id : "Report bug"} />
      <form className="card editor" onSubmit={handleSubmit}>
        <label>
          Project *
          <select
            name="project"
            required
            disabled={!!id}
            value={projectId}
            onChange={(event) => setProjectId(event.target.value)}
          >
            <NamedOptions items={activeProjects} />
          </select>
        </label>
        <label>
          Title *<input name="title" required defaultValue={bug?.title} />
        </label>
        <label className="wide">
          Description *
          <textarea
            name="description"
            required
            defaultValue={bug?.description}
          />
        </label>
        <label>
          Module *<input name="module" required defaultValue={bug?.module} />
        </label>
        <label className="wide">
          Steps to reproduce *
          <textarea name="steps" required defaultValue={bug?.steps} />
        </label>
        <label className="wide">
          Expected result *
          <textarea name="expected" required defaultValue={bug?.expected} />
        </label>
        <label className="wide">
          Actual result *
          <textarea name="actual" required defaultValue={bug?.actual} />
        </label>
        <label>
          Environment *
          <input name="environment" required defaultValue={bug?.environment} />
        </label>
        <label>
          Severity *
          <select name="severity" defaultValue={bug?.severity || "Medium"}>
            <Options values={severityLevels} />
          </select>
        </label>
        <label>
          Priority *
          <select name="priority" defaultValue={bug?.priority || "P3"}>
            <Options values={priorities} />
          </select>
        </label>
        {!id && user.role !== "Developer" && (
          <label>
            Assigned developer
            <select name="assigned" key={projectId}>
              <option value="">None</option>
              <NamedOptions items={developers} />
            </select>
          </label>
        )}
        <label>
          Screenshot
          <input
            name="screenshot"
            type="file"
            accept="image/png,image/jpeg,image/webp"
          />
        </label>
        <div className="wide flex gap-2">
          <button className="primary" disabled={busy}>
            Save
          </button>
          <Link className="btn" to={id ? "/bugs/" + id : "/bugs"}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
