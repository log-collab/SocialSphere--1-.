
import React, { createContext, useContext, useState } from 'react';

const ModerationContext = createContext<any>(null);

export const useModeration = () => {
  return useContext(ModerationContext);
};

export const ModerationProvider: React.FC = ({ children }) => {
  const value = {};

  return (
    <ModerationContext.Provider value={value}>
      {children}
    </ModerationContext.Provider>
  );
};
