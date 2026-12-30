export function calculateStats(bugs, projects, testCases) {
  const openStatuses = ["New", "Open", "Assigned", "In Progress", "Reopened"];
  const passed = testCases.filter((test) => test.status === "Pass").length;
  // Each test case counts once, using its most recent result.
  const passRate =
    testCases.length === 0 ? 0 : Math.round((passed * 100) / testCases.length);

  return {
    projects: projects.length,
    bugs: bugs.length,
    open: bugs.filter((bug) => openStatuses.includes(bug.status)).length,
    inProgress: bugs.filter((bug) => bug.status === "In Progress").length,
    fixed: bugs.filter((bug) => bug.status === "Fixed").length,
    closed: bugs.filter((bug) => bug.status === "Closed").length,
    critical: bugs.filter((bug) => bug.severity === "Critical").length,
    tests: testCases.length,
    passRate,
  };
}
