
import React, { createContext, useContext, useState } from 'react';

const AIContext = createContext<any>(null);

export const useAI = () => {
  return useContext(AIContext);
};

export const AIProvider: React.FC = ({ children }) => {
  const value = {};

  return (
    <AIContext.Provider value={value}>
      {children}
    </AIContext.Provider>
  );
};
