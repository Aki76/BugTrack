import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

// Add the signed-in user's token once for all requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = "Bearer " + token;
  return config;
});

export async function loadWorkspace() {
  // These requests are independent, so they can run at the same time.
  const [user, users, projects, bugs, testCases, activities] =
    await Promise.all([
      api.get("/auth/me"),
      api.get("/users"),
      api.get("/projects"),
      api.get("/bugs"),
      api.get("/testcases"),
      api.get("/activities"),
    ]);
  return {
    user: user.data,
    users: users.data,
    projects: projects.data,
    bugs: bugs.data,
    testCases: testCases.data,
    activities: activities.data,
  };
}
