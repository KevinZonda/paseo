import { createContext, useContext } from "react";

// Only the compact Android settings shell supplies this. Shared card rows are also
// used in sheets and plugin surfaces where the page's spacing would be inappropriate.
export const CompactSettingsTitle = createContext<string | null>(null);

export function useCompactSettings() {
  return useContext(CompactSettingsTitle) !== null;
}
