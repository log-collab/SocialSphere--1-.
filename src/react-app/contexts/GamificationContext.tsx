
import React, { createContext, useContext, useState } from 'react';

const GamificationContext = createContext<any>(null);

export const useGamification = () => {
  return useContext(GamificationContext);
};

export const GamificationProvider: React.FC = ({ children }) => {
  const [badges, setBadges] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);

  const value = {
    badges,
    leaderboard,
  };

  return (
    <GamificationContext.Provider value={value}>
      {children}
    </GamificationContext.Provider>
  );
};
