import React from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { PageTitle, NamedOptions } from "../components/Common.jsx";
import { useWorkspace } from "../context/WorkspaceContext.js";
import { api } from "../services/api.js";

export default function TestCaseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user, projects, testCases, run, busy, refresh } = useWorkspace();
  const testCase = testCases.find((test) => test._id === id);
  const active = projects.filter((project) => project.status === "Active");
  const projectId =
    testCase?.project || params.get("project") || active[0]?._id;
  if (user.role === "Developer")
    return <p>Only testers and admins can edit test cases.</p>;
  if (id && !testCase) return <p>Test case unavailable.</p>;
  if (!active.some((project) => project._id === projectId))
    return <p>Select an active project first.</p>;

  function save(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    run(async () => {
      const response = id
        ? await api.patch("/testcases/" + id, fields)
        : await api.post("/testcases", fields);
      await refresh();
      navigate("/testcases/" + response.data._id);
    });
  }

  return (
    <>
      <PageTitle title={id ? "Edit " + id : "New test case"} />
      <form className="card editor" onSubmit={save}>
        <label>
          Project *
          <select
            name="project"
            disabled={!!id}
            required
            defaultValue={projectId}
          >
            <NamedOptions items={active} />
          </select>
        </label>
        <label>
          Module *
          <input name="module" required defaultValue={testCase?.module} />
        </label>
        <label>
          Test scenario *
          <input name="scenario" required defaultValue={testCase?.scenario} />
        </label>
        <label>
          Preconditions
          <input name="preconditions" defaultValue={testCase?.preconditions} />
        </label>
        <label className="wide">
          Steps *
          <textarea name="steps" required defaultValue={testCase?.steps} />
        </label>
        <label>
          Test data
          <input name="data" defaultValue={testCase?.data} />
        </label>
        <label className="wide">
          Expected result *
          <textarea
            name="expected"
            required
            defaultValue={testCase?.expected}
          />
        </label>
        <div className="wide flex gap-2">
          <button className="primary" disabled={busy}>
            Save
          </button>
          <Link className="btn" to={id ? "/testcases/" + id : "/testcases"}>
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
