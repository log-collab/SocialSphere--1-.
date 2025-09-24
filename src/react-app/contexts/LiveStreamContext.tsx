
import React, { createContext, useContext, useState } from 'react';

const LiveStreamContext = createContext<any>(null);

export const useLiveStream = () => {
  return useContext(LiveStreamContext);
};

export const LiveStreamProvider: React.FC = ({ children }) => {
  const [liveStreams, setLiveStreams] = useState([]);

  const value = {
    liveStreams,
    setLiveStreams,
  };

  return (
    <LiveStreamContext.Provider value={value}>
      {children}
    </LiveStreamContext.Provider>
  );
};
