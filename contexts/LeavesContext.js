import React, { createContext, useState } from "react";

export const LeavesContext = createContext();

export function LeavesProvider({ children }) {
  const [leaves, setLeaves] = useState([]);

  const addLeave = (reason) => {
    const newLeave = {
      id: Date.now(),
      reason,
      date: new Date().toLocaleDateString(),
      status: "Pending",
    };
    setLeaves((prev) => [...prev, newLeave]); // save new leave
  };

  return (
    <LeavesContext.Provider value={{ leaves, addLeave }}>
      {children}
    </LeavesContext.Provider>
  );
}
