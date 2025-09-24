
import React, { createContext, useContext, useState } from 'react';

const MarketplaceContext = createContext<any>(null);

export const useMarketplace = () => {
  return useContext(MarketplaceContext);
};

export const MarketplaceProvider: React.FC = ({ children }) => {
  const [items, setItems] = useState([]);

  const value = {
    items,
    setItems,
  };

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
    </MarketplaceContext.Provider>
  );
};
