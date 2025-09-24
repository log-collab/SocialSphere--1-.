
import React, { createContext, useContext, useState } from 'react';

const PageContext = createContext<any>(null);

export const usePages = () => {
  return useContext(PageContext);
};

export const PageProvider: React.FC = ({ children }) => {
  const [pages, setPages] = useState([]);

  const value = {
    pages,
    setPages,
  };

  return (
    <PageContext.Provider value={value}>
      {children}
    </PageContext.Provider>
  );
};
