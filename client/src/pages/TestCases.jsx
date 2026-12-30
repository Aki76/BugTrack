import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { testResults } from "../../../shared/constants.js";
import { useWorkspace } from "../context/WorkspaceContext.js";
import {
  PageTitle,
  AddLink,
  Options,
  NamedOptions,
} from "../components/Common.jsx";
import { TestCaseTable } from "../components/Tables.jsx";

export default function TestCases() {
  const { testCases, user, projects } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [project, setProject] = useState(params.get("project") || "");
  const [status, setStatus] = useState("");
  const matches = testCases.filter((test) => {
    if (project && test.project !== project) return false;
    if (status && test.status !== status) return false;
    const text = [test._id, test.module, test.scenario].join(" ");
    return text.toLowerCase().includes(query.toLowerCase());
  });
  function clearFilters() {
    setQuery("");
    setProject("");
    setStatus("");
    setParams({});
  }

  return (
    <>
      <PageTitle title="Test cases">
        {user.role !== "Developer" && (
          <AddLink to={"/testcases/new?project=" + project}>
            New test case
          </AddLink>
        )}
      </PageTitle>
      <section className="card">
        <div className="controls">
          <input
            placeholder="Search records"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            aria-label="Project"
            value={project}
            onChange={(event) => setProject(event.target.value)}
          >
            <option value="">Project</option>
            <NamedOptions items={projects} />
          </select>
          <select
            aria-label="Status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="">Status</option>
            <Options values={testResults} />
          </select>
          <button onClick={clearFilters}>Clear</button>
        </div>
        <TestCaseTable testCases={matches} />
      </section>
    </>
  );
}
