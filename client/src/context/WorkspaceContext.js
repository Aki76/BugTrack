import { createContext, useContext } from "react";

// App provides the current user's data to every signed-in page.
export const WorkspaceContext = createContext(null);
export function useWorkspace() {
  return useContext(WorkspaceContext);
}
