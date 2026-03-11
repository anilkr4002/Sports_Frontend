import React, { createContext, useContext, useState } from 'react';

const YearContext = createContext(null);

export function YearProvider({ children }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);

  return (
    <YearContext.Provider value={{ selectedYear, setSelectedYear, years }}>
      {children}
    </YearContext.Provider>
  );
}

export const useYear = () => useContext(YearContext);
