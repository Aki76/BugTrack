import React from "react";
import {
  assignableStatuses,
  canSetStatus,
  nextStatuses,
} from "../../../shared/workflow.js";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { api } from "../services/api.js";
import { projectDevelopers } from "../utils/display.js";
import { NamedOptions, Options } from "./Common.jsx";

export default function BugActions({ bug }) {
  const { user, users, projects, run, refresh, busy } = useWorkspace();
  const project = projects.find((project) => project._id === bug.project);
  const developers = projectDevelopers(users, project);
  const canAssign =
    user.role !== "Developer" && assignableStatuses.includes(bug.status);
  const choices = nextStatuses[bug.status].filter((status) =>
    canSetStatus(user, bug, status),
  );

  function update(action, fields) {
    run(async () => {
      await api.patch("/bugs/" + bug._id + "/" + action, fields);
      await refresh();
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {canAssign && (
        <select
          aria-label="Assign"
          disabled={busy}
          value=""
          onChange={(event) =>
            update("assign", { assigned: event.target.value })
          }
        >
          <option value="" disabled>
            Assign developer
          </option>
          <NamedOptions items={developers} />
        </select>
      )}
      {choices.length > 0 && (
        <select
          aria-label="Status"
          disabled={busy}
          value=""
          onChange={(event) => update("status", { status: event.target.value })}
        >
          <option value="" disabled>
            Change status
          </option>
          <Options values={choices} />
        </select>
      )}
    </div>
  );
}
