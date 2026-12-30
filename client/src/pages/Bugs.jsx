import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { severityLevels, priorities } from "../../../shared/constants.js";
import { bugStatuses } from "../../../shared/workflow.js";
import {
  PageTitle,
  AddLink,
  Options,
  NamedOptions,
} from "../components/Common.jsx";
import { BugTable } from "../components/Tables.jsx";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { filterBugs } from "../utils/filterBugs.js";

export default function Bugs() {
  const { bugs, users, projects } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({
    query: params.get("q") || "",
    project: params.get("project") || "",
    assigned: params.get("assigned") || "",
  });
  const developers = users.filter((user) => user.role === "Developer");
  const matches = filterBugs(bugs, filters);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters({ ...filters, [name]: value });
  }

  function clearFilters() {
    setFilters({ query: "" });
    setParams({});
  }

  return (
    <>
      <PageTitle title="Bugs">
        <AddLink to={"/bugs/new?project=" + (filters.project || "")}>
          Report bug
        </AddLink>
      </PageTitle>
      <section className="card">
        <div className="controls">
          <input
            placeholder="Search records"
            name="query"
            value={filters.query}
            onChange={changeFilter}
          />
          <select
            aria-label="Project"
            name="project"
            value={filters.project || ""}
            onChange={changeFilter}
          >
            <option value="">Project</option>
            <NamedOptions items={projects} />
          </select>
          <select
            aria-label="Severity"
            name="severity"
            value={filters.severity || ""}
            onChange={changeFilter}
          >
            <option value="">Severity</option>
            <Options values={severityLevels} />
          </select>
          <select
            aria-label="Priority"
            name="priority"
            value={filters.priority || ""}
            onChange={changeFilter}
          >
            <option value="">Priority</option>
            <Options values={priorities} />
          </select>
          <select
            aria-label="Status"
            name="status"
            value={filters.status || ""}
            onChange={changeFilter}
          >
            <option value="">Status</option>
            <Options values={bugStatuses} />
          </select>
          <select
            aria-label="Assigned developer"
            name="assigned"
            value={filters.assigned || ""}
            onChange={changeFilter}
          >
            <option value="">Assigned developer</option>
            <NamedOptions items={developers} />
          </select>
          <select
            aria-label="Reported by"
            name="user"
            value={filters.user || ""}
            onChange={changeFilter}
          >
            <option value="">Reported by</option>
            <NamedOptions items={users} />
          </select>
          <select
            aria-label="Sort"
            name="sort"
            value={filters.sort || ""}
            onChange={changeFilter}
          >
            <option value="">Sort</option>
            <Options values={["Newest", "Oldest", "Severity", "Priority"]} />
          </select>
          <label>
            From{" "}
            <input
              name="from"
              type="date"
              value={filters.from || ""}
              onChange={changeFilter}
            />
          </label>
          <label>
            To{" "}
            <input
              name="to"
              type="date"
              value={filters.to || ""}
              onChange={changeFilter}
            />
          </label>
          <button onClick={clearFilters}>Clear</button>
        </div>
        <BugTable bugs={matches} />
      </section>
    </>
  );
}
