
import React, { createContext, useContext, useState } from 'react';

const AudioRoomContext = createContext<any>(null);

export const useAudioRoom = () => {
  return useContext(AudioRoomContext);
};

export const AudioRoomProvider: React.FC = ({ children }) => {
  const [audioRooms, setAudioRooms] = useState([]);

  const value = {
    audioRooms,
    setAudioRooms,
  };

  return (
    <AudioRoomContext.Provider value={value}>
      {children}
    </AudioRoomContext.Provider>
  );
};
