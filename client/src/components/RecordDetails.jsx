import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "./Common.jsx";
import { userName, timestamp } from "../utils/display.js";
import { api } from "../services/api.js";
import { useWorkspace } from "../context/WorkspaceContext.js";

export function Detail({ label, children }) {
  return (
    <div>
      <small>{label}</small>
      <p>{children || "—"}</p>
    </div>
  );
}

export function RecordDetails({
  record,
  title,
  path,
  canEdit,
  canDelete,
  children,
  actions,
}) {
  const { users, busy, run, refresh } = useWorkspace();
  const navigate = useNavigate();
  const url = path + "/" + record._id;

  function remove() {
    if (!window.confirm("Delete " + record._id + "?")) return;
    run(async () => {
      await api.delete(url);
      await refresh();
      navigate(path);
    });
  }

  return (
    <section className="card p-6">
      <div className="flex flex-wrap gap-3 items-center">
        <h2>{title}</h2>
        <Badge value={record.status} />
        {canEdit && (
          <Link className="btn" to={url + "/edit"}>
            Edit
          </Link>
        )}
        {canDelete && (
          <button disabled={busy} onClick={remove}>
            Delete
          </button>
        )}
      </div>
      <div className="editor">
        {children}
        <Detail label="Created by">{userName(users, record.user)}</Detail>
        <Detail label="Created at">{timestamp(record.createdAt)}</Detail>
        <Detail label="Updated at">{timestamp(record.updatedAt)}</Detail>
      </div>
      {actions}
    </section>
  );
}
