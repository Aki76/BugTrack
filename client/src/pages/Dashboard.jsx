import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Bug,
  CircleDot,
  Timer,
  CheckCircle2,
  ArrowRight,
  TriangleAlert,
  ClipboardCheck,
  Activity,
} from "lucide-react";
import { calculateStats } from "../../../shared/statistics.js";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { PageTitle, NamedOptions, AddLink } from "../components/Common.jsx";
import { BugTable } from "../components/Tables.jsx";
import ActivityFeed from "../components/ActivityFeed.jsx";
import {
  TrendChart,
  SeverityChart,
  StatusChart,
} from "../components/Charts.jsx";

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <section className="card metric">
      <div className="flex items-center gap-3">
        <span style={{ "--icon": color }}>
          <Icon size={19} />
        </span>
        {label}
      </div>
      <strong>{value}</strong>
    </section>
  );
}

export default function Dashboard({ reportsOnly = false }) {
  const { user, projects, bugs, testCases, activities } = useWorkspace();
  const [projectId, setProjectId] = useState("");
  const [assignedOnly, setAssignedOnly] = useState(false);

  function inProject(item) {
    return !projectId || item.project === projectId;
  }

  const projectBugs = bugs.filter(inProject);
  const selectedProjects = projects.filter(
    (project) => !projectId || project._id === projectId,
  );
  const stats = calculateStats(
    projectBugs,
    selectedProjects,
    testCases.filter(inProject),
  );
  const recent = projectBugs.filter(
    (bug) => !assignedOnly || bug.assigned === user._id,
  );
  const allBugsLink =
    "/bugs?project=" +
    projectId +
    (assignedOnly ? "&assigned=" + user._id : "");

  return (
    <>
      <PageTitle title={reportsOnly ? "Reports" : "Dashboard"}>
        <select
          aria-label="Project"
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
        >
          <option value="">All projects</option>
          <NamedOptions items={projects} />
        </select>
        {!reportsOnly && (
          <AddLink to={"/bugs/new?project=" + projectId}>Report bug</AddLink>
        )}
      </PageTitle>
      <div className="metrics">
        <StatCard
          label="Total bugs"
          value={stats.bugs}
          icon={Bug}
          color="#6755e9"
        />
        <StatCard
          label="Open bugs"
          value={stats.open}
          icon={CircleDot}
          color="#ed7140"
        />
        <StatCard
          label="In progress"
          value={stats.inProgress}
          icon={Timer}
          color="#3784eb"
        />
        <StatCard
          label="Closed bugs"
          value={stats.closed}
          icon={CheckCircle2}
          color="#10a478"
        />
      </div>
      <div className="charts">
        <TrendChart bugs={projectBugs} />
        <SeverityChart bugs={projectBugs} />
      </div>
      {!reportsOnly && (
        <section className="card">
          <div className="heading">
            <h2>{assignedOnly ? "Assigned to me" : "Recent bugs"}</h2>
            <button
              className="link"
              onClick={() => setAssignedOnly(!assignedOnly)}
            >
              {assignedOnly ? "Recent bugs" : "Assigned to me"}
            </button>
            <Link className="link" to={allBugsLink}>
              View all <ArrowRight size={15} />
            </Link>
          </div>
          <BugTable bugs={recent.slice(0, 5)} />
        </section>
      )}
      <div className="metrics">
        <StatCard
          label="Critical bugs"
          value={stats.critical}
          icon={TriangleAlert}
          color="#e44560"
        />
        <StatCard
          label="Fixed bugs"
          value={stats.fixed}
          icon={CheckCircle2}
          color="#10a478"
        />
        <StatCard
          label="Test cases"
          value={stats.tests}
          icon={ClipboardCheck}
          color="#6755e9"
        />
        <StatCard
          label="Test pass rate"
          value={stats.passRate + "%"}
          icon={Activity}
          color="#3784eb"
        />
      </div>
      <StatusChart bugs={projectBugs} projectCount={stats.projects} />
      <ActivityFeed
        entries={activities.filter(inProject).slice(0, 5)}
        title="Recent activity"
      />
    </>
  );
}
