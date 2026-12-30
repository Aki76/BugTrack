import React from "react";
import { Link } from "react-router-dom";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { userName, timestamp } from "../utils/display.js";

export default function ActivityFeed({ entries, title }) {
  const { users } = useWorkspace();
  return (
    <section className="card p-6">
      <h2>{title}</h2>
      {entries.map((entry) => (
        <div className="entry" key={entry._id}>
          <b>{userName(users, entry.user)}</b> · {timestamp(entry.createdAt)}
          <p>
            {entry.parent} ·{" "}
            {entry.message || entry.status + " — " + entry.actual}{" "}
            {entry.linkedBug && (
              <Link to={"/bugs/" + entry.linkedBug}>{entry.linkedBug}</Link>
            )}
          </p>
        </div>
      ))}
      {!entries.length && <p>No entries yet</p>}
    </section>
  );
}
