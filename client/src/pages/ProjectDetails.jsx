import React from "react";
import { Link, useParams } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { userName } from "../utils/display.js";
import { RecordDetails, Detail } from "../components/RecordDetails.jsx";
import { BugTable, TestCaseTable } from "../components/Tables.jsx";
import { PageTitle } from "../components/Common.jsx";

export default function ProjectDetails() {
  const { id } = useParams();
  const { projects, users, user, bugs, testCases } = useWorkspace();
  const project = projects.find((project) => project._id === id);
  if (!project) return <p>Project unavailable.</p>;
  const active = project.status === "Active";
  return (
    <>
      <PageTitle title={id} />
      <RecordDetails
        record={project}
        title={project.name}
        path="/projects"
        canEdit={user.role === "Admin"}
      >
        <Detail label="Project name">{project.name}</Detail>
        <Detail label="Description">{project.description}</Detail>
        <Detail label="Start date">{project.startDate}</Detail>
        <Detail label="End date">{project.endDate}</Detail>
        <Detail label="Status">{project.status}</Detail>
        <Detail label="Members">
          {project.members.map((id) => userName(users, id)).join(", ")}
        </Detail>
      </RecordDetails>
      <section className="card">
        <div className="heading">
          <h2>Bugs</h2>
          {active && <Link to={"/bugs/new?project=" + id}>+ Add</Link>}
        </div>
        <BugTable bugs={bugs.filter((bug) => bug.project === id)} />
      </section>
      <section className="card">
        <div className="heading">
          <h2>Test cases</h2>
          {active && user.role !== "Developer" && (
            <Link to={"/testcases/new?project=" + id}>+ Add</Link>
          )}
        </div>
        <TestCaseTable
          testCases={testCases.filter((test) => test.project === id)}
        />
      </section>
    </>
  );
}
