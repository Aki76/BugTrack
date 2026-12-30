import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { userName, projectName, shortDate } from "../utils/display.js";
import { Avatar, Badge } from "./Common.jsx";

function Table({ headings, children }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr>
            {headings.map((heading) => (
              <th key={heading}>{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
      {children.length === 0 && <p className="p-6">No matching records</p>}
    </div>
  );
}

export function BugTable({ bugs }) {
  const { users } = useWorkspace();
  const navigate = useNavigate();
  return (
    <Table
      headings={[
        "ID",
        "Bug title",
        "Severity",
        "Status",
        "Assignee",
        "Reported",
      ]}
    >
      {bugs.map((bug) => {
        const path = "/bugs/" + bug._id;
        const assignee = userName(users, bug.assigned);
        return (
          <tr key={bug._id} onClick={() => navigate(path)}>
            <td>{bug._id}</td>
            <td>
              <Link to={path} onClick={(event) => event.stopPropagation()}>
                {bug.title}
              </Link>
            </td>
            <td>
              <Badge value={bug.severity} />
            </td>
            <td>
              <Badge value={bug.status} />
            </td>
            <td>
              <div className="flex gap-2 items-center">
                <Avatar name={assignee} />
                {assignee}
              </div>
            </td>
            <td>{shortDate(bug.createdAt)}</td>
          </tr>
        );
      })}
    </Table>
  );
}

export function ProjectTable({ projects }) {
  const navigate = useNavigate();
  return (
    <Table headings={["ID", "Project", "Status", "Members", "End date"]}>
      {projects.map((project) => {
        const path = "/projects/" + project._id;
        return (
          <tr key={project._id} onClick={() => navigate(path)}>
            <td>{project._id}</td>
            <td>
              <Link to={path} onClick={(event) => event.stopPropagation()}>
                {project.name}
              </Link>
            </td>
            <td>{project.status}</td>
            <td>{project.members.length}</td>
            <td>{project.endDate}</td>
          </tr>
        );
      })}
    </Table>
  );
}

export function TestCaseTable({ testCases }) {
  const { projects } = useWorkspace();
  const navigate = useNavigate();
  return (
    <Table headings={["ID", "Test scenario", "Project", "Status"]}>
      {testCases.map((testCase) => {
        const path = "/testcases/" + testCase._id;
        return (
          <tr key={testCase._id} onClick={() => navigate(path)}>
            <td>{testCase._id}</td>
            <td>
              <Link to={path} onClick={(event) => event.stopPropagation()}>
                {testCase.scenario}
              </Link>
            </td>
            <td>{projectName(projects, testCase.project)}</td>
            <td>
              <Badge value={testCase.status} />
            </td>
          </tr>
        );
      })}
    </Table>
  );
}
