import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { api, loadWorkspace } from "./services/api.js";
import { WorkspaceContext } from "./context/WorkspaceContext.js";
import AuthPage from "./pages/AuthPage.jsx";
import WorkspaceRoutes from "./WorkspaceRoutes.jsx";

const demoAccount = { email: "alex@demo.test", password: "BugTrackDemo" };

export default function App() {
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function refresh() {
    setWorkspace(await loadWorkspace());
  }

  // An admin can save two different rows while both requests are in flight.
  // Apply each response to the latest list without reloading the workspace.
  function replaceMember(savedMember) {
    setWorkspace((current) => {
      if (current?.user._id !== workspace.user._id) return current;
      const users = current.users.map((member) =>
        member._id === savedMember._id ? savedMember : member,
      );
      return { ...current, users };
    });
  }

  async function signIn(credentials, register = false) {
    const path = register ? "/auth/register" : "/auth/login";
    const response = await api.post(path, credentials);
    localStorage.setItem("token", response.data.token);
    await refresh();
    navigate("/dashboard");
  }

  function clearSession() {
    localStorage.removeItem("token");
    setWorkspace(null);
    navigate("/login", { replace: true });
  }

  async function signOut() {
    await api.post("/auth/logout");
    clearSession();
  }

  // Forms share one place for pending state, API errors and expired sessions.
  async function run(action) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (error) {
      if (error.response?.status === 401) clearSession();
      setError(error.response?.data?.message || error.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    async function start() {
      const response = await api.get("/demo");
      setDemo(response.data.demo);
      if (localStorage.getItem("token")) {
        await refresh();
      } else if (response.data.demo && window.location.pathname === "/") {
        await signIn(demoAccount);
      } else if (window.location.pathname !== "/register") {
        navigate("/login", { replace: true });
      }
    }
    run(start).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="p-6">Loading BugTrack…</p>;

  return (
    <>
      {error && (
        <button className="error" role="alert" onClick={() => setError("")}>
          {error} ×
        </button>
      )}
      {workspace ? (
        <WorkspaceContext.Provider
          value={{
            ...workspace,
            refresh,
            run,
            busy,
            signOut,
            replaceMember,
            clearSession,
          }}
        >
          <WorkspaceRoutes />
        </WorkspaceContext.Provider>
      ) : (
        <AuthPage
          busy={busy}
          demo={demo}
          onDemo={() => run(() => signIn(demoAccount))}
          onSubmit={(fields, register) => run(() => signIn(fields, register))}
        />
      )}
    </>
  );
}
