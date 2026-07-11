import React, { createContext, useContext } from 'react';
import { useDatabase } from '../db/store';

// Re-export the return type from useDatabase
type DatabaseContextType = ReturnType<typeof useDatabase>;

const DatabaseContext = createContext<DatabaseContextType | null>(null);

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const db = useDatabase();
  return (
    <DatabaseContext.Provider value={db}>
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDb = (): DatabaseContextType => {
  const ctx = useContext(DatabaseContext);
  if (!ctx) throw new Error('useDb must be used within DatabaseProvider');
  return ctx;
};
