import React, { useState } from "react";
import { UserRoundCheck, UserRoundMinus } from "lucide-react";
import { roles } from "../../../shared/constants.js";
import { Avatar, Badge, PageTitle, Options } from "../components/Common.jsx";
import { api } from "../services/api.js";
import { useWorkspace } from "../context/WorkspaceContext.js";

function UserRow({ member }) {
  const { user, replaceMember, clearSession } = useWorkspace();
  // Each row owns its pending request. Other accounts remain usable.
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const isSelf = member._id === user._id;
  const action = member.active ? "Deactivate" : "Activate";
  const ActionIcon = member.active ? UserRoundMinus : UserRoundCheck;

  async function save(actionPath, changes) {
    if (saving || isSelf) return;
    setSaving(true);
    setError("");
    try {
      const response = await api.patch(
        "/users/" + member._id + "/" + actionPath,
        changes,
      );
      replaceMember(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession();
        return;
      }
      setError(error.response?.data?.message || "Could not save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="member-row" aria-label={member.name} aria-busy={saving}>
      <div className="member-identity">
        <Avatar name={member.name} />
        <div>
          <b>{member.name}</b>
          {isSelf && <small> You</small>}
          <p>{member.email}</p>
        </div>
      </div>
      <select
        aria-label={"Role for " + member.name}
        disabled={isSelf || saving}
        value={member.role}
        onChange={(event) => save("role", { role: event.target.value })}
      >
        <Options values={roles} />
      </select>
      <div className="member-status" aria-live="polite">
        <Badge value={member.active ? "Active" : "Inactive"} />
      </div>
      {isSelf ? (
        <span className="self-note">Your account</span>
      ) : (
        <button
          aria-label={action + " " + member.name}
          className={member.active ? "deactivate" : "activate"}
          disabled={saving}
          onClick={() => save("status", { active: !member.active })}
        >
          <ActionIcon size={16} aria-hidden="true" />
          {saving ? "Saving…" : action}
        </button>
      )}
      {error && (
        <p className="member-error" role="alert">
          {error}
        </p>
      )}
    </li>
  );
}

export default function Users() {
  const { user, users } = useWorkspace();
  if (user.role !== "Admin") return <p>Only admins can manage users.</p>;

  return (
    <>
      <PageTitle title="Users" />
      <section className="card members">
        <div className="member-row member-header" aria-hidden="true">
          <span>Member</span>
          <span>Role</span>
          <span>Status</span>
          <span>Account access</span>
        </div>
        <ul aria-label="Team members">
          {users.map((member) => (
            <UserRow key={member._id} member={member} />
          ))}
        </ul>
      </section>
      <p className="help-text">
        Changing a role or deactivating an account signs that person out. You
        can manage project membership under Projects.
      </p>
    </>
  );
}
