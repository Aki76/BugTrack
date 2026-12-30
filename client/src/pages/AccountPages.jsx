import React from "react";
import { PageTitle } from "../components/Common.jsx";
import ActivityFeed from "../components/ActivityFeed.jsx";
import { useWorkspace } from "../context/WorkspaceContext.js";

export function Profile() {
  const { user } = useWorkspace();
  return (
    <>
      <PageTitle title="Profile" />
      <section className="card p-6">
        <h2>{user.name}</h2>
        {user.email} · {user.role}
      </section>
    </>
  );
}

export function ActivityPage() {
  const { activities } = useWorkspace();
  return (
    <>
      <PageTitle title="Activity" />
      <ActivityFeed entries={activities} title="Project activity" />
    </>
  );
}
