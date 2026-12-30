import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { projectStatuses } from "../../../shared/constants.js";
import { PageTitle, Options, NamedOptions } from "../components/Common.jsx";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { api } from "../services/api.js";

export default function ProjectForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, users, projects, run, busy, refresh } = useWorkspace();
  const project = projects.find((project) => project._id === id);
  if (user.role !== "Admin") return <p>Only admins can manage projects.</p>;
  if (id && !project) return <p>Project unavailable.</p>;

  function save(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fields = Object.fromEntries(form);
    fields.members = form.getAll("members");
    run(async () => {
      const response = id
        ? await api.patch("/projects/" + id, fields)
        : await api.post("/projects", fields);
      await refresh();
      navigate("/projects/" + response.data._id);
    });
  }

  return (
    <>
      <PageTitle title={id ? "Edit " + id : "New project"} />
      <form className="card editor" onSubmit={save}>
        <label>
          Project name *
          <input required name="name" defaultValue={project?.name} />
        </label>
        <label className="wide">
          Description *
          <textarea
            required
            name="description"
            defaultValue={project?.description}
          />
        </label>
        <label>
          Start date *
          <input
            required
            type="date"
            name="startDate"
            defaultValue={project?.startDate}
          />
        </label>
        <label>
          End date *
          <input
            required
            type="date"
            name="endDate"
            defaultValue={project?.endDate}
          />
        </label>
        <label>
          Status *
          <select name="status" defaultValue={project?.status}>
            <Options values={projectStatuses} />
          </select>
        </label>
        <label>
          Members
          <select multiple name="members" defaultValue={project?.members || []}>
            <NamedOptions items={users} />
          </select>
          <small>Hold Ctrl or Command to select multiple members.</small>
        </label>
        <div className="wide flex gap-2">
          <button className="primary" disabled={busy}>
            Save
          </button>
          <Link className="btn" to={id ? "/projects/" + id : "/projects"}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
