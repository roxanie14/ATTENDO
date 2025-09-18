import React, { createContext, useState } from "react";

export const LeavesContext = createContext();

export function LeavesProvider({ children }) {
  const [leaves, setLeaves] = useState([]);
  return (
    <LeavesContext.Provider value={{ leaves, setLeaves }}>
      {children}
    </LeavesContext.Provider>
  );
}
