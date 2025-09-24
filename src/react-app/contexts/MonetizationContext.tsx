
import React, { createContext, useContext, useState } from 'react';

const MonetizationContext = createContext<any>(null);

export const useMonetization = () => {
  return useContext(MonetizationContext);
};

export const MonetizationProvider: React.FC = ({ children }) => {
  const value = {};

  return (
    <MonetizationContext.Provider value={value}>
      {children}
    </MonetizationContext.Provider>
  );
};
