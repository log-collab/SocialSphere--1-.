
import React, { createContext, useContext, useState } from 'react';

const EventContext = createContext<any>(null);

export const useEvents = () => {
  return useContext(EventContext);
};

export const EventProvider: React.FC = ({ children }) => {
  const [events, setEvents] = useState([]);

  const value = {
    events,
    setEvents,
  };

  return (
    <EventContext.Provider value={value}>
      {children}
    </EventContext.Provider>
  );
};
