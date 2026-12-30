import React, { useState } from "react";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { PageTitle, AddLink } from "../components/Common.jsx";
import { ProjectTable } from "../components/Tables.jsx";

export default function Projects() {
  const { projects, user } = useWorkspace();
  const [query, setQuery] = useState("");
  const matches = projects.filter((project) =>
    (project._id + " " + project.name)
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <>
      <PageTitle title="Projects">
        {user.role === "Admin" && (
          <AddLink to="/projects/new">New project</AddLink>
        )}
      </PageTitle>
      <section className="card">
        <div className="controls">
          <input
            placeholder="Search records"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button onClick={() => setQuery("")}>Clear</button>
        </div>
        <ProjectTable projects={matches} />
      </section>
    </>
  );
}
