
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const SocketContext = createContext<WebSocket | null>(null);

export const useSocket = () => {
  return useContext(SocketContext);
};

export const SocketProvider: React.FC = ({ children }) => {
  const { token } = useAuth();
  const [socket, setSocket] = useState<WebSocket | null>(null);

  useEffect(() => {
    if (token) {
      const ws = new WebSocket(`wss://${window.location.host}/api/ws`);
      ws.onopen = () => {
        ws.send(JSON.stringify({ type: 'auth', token }));
      };
      setSocket(ws);

      return () => {
        ws.close();
      };
    }
  }, [token]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
