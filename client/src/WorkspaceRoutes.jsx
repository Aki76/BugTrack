import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";

import Projects from "./pages/Projects.jsx";
import ProjectDetails from "./pages/ProjectDetails.jsx";
import ProjectForm from "./pages/ProjectForm.jsx";
import Bugs from "./pages/Bugs.jsx";
import BugForm from "./pages/BugForm.jsx";
import BugDetails from "./pages/BugDetails.jsx";
import TestCases from "./pages/TestCases.jsx";
import TestCaseForm from "./pages/TestCaseForm.jsx";
import TestCaseDetails from "./pages/TestCaseDetails.jsx";
import Users from "./pages/Users.jsx";
import { ActivityPage, Profile } from "./pages/AccountPages.jsx";

// Only the dashboard and reports need the chart library.
const Dashboard = React.lazy(() => import("./pages/Dashboard.jsx"));

export default function WorkspaceRoutes() {
  return (
    <Layout>
      <React.Suspense fallback={<p>Loading page…</p>}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/reports" element={<Dashboard reportsOnly />} />

          <Route path="/bugs" element={<Bugs />} />
          <Route path="/bugs/new" element={<BugForm />} />
          <Route path="/bugs/:id" element={<BugDetails />} />
          <Route path="/bugs/:id/edit" element={<BugForm />} />

          <Route path="/projects" element={<Projects />} />
          <Route path="/projects/new" element={<ProjectForm />} />
          <Route path="/projects/:id" element={<ProjectDetails />} />
          <Route path="/projects/:id/edit" element={<ProjectForm />} />

          <Route path="/testcases" element={<TestCases />} />
          <Route path="/testcases/new" element={<TestCaseForm />} />
          <Route path="/testcases/:id" element={<TestCaseDetails />} />
          <Route path="/testcases/:id/edit" element={<TestCaseForm />} />

          <Route path="/users" element={<Users />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </React.Suspense>
    </Layout>
  );
}
