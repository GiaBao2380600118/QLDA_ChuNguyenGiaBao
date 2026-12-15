import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5055';

export function useOrderSignalR({ userId = null, role = null, onUpdate }) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${BACKEND_URL}/hubs/order-tracking`)
      .withAutomaticReconnect()
      .build();

    const handleEvent = (payload) => {
      if (onUpdate) onUpdate(payload);
    };

    connection.on('OrderStatusUpdated', handleEvent);
    connection.on('NewOrderCreated', handleEvent);

    connection
      .start()
      .then(async () => {
        setConnected(true);
        if (userId) await connection.invoke('JoinUserGroup', userId);
        if (role) await connection.invoke('JoinRoleGroup', role);
      })
      .catch(() => setConnected(false));

    connection.onreconnected(async () => {
      setConnected(true);
      if (userId) await connection.invoke('JoinUserGroup', userId);
      if (role) await connection.invoke('JoinRoleGroup', role);
    });

    connection.onclose(() => setConnected(false));

    return () => {
      connection.stop().catch(() => {});
    };
  }, [userId, role]);

  return connected;
}
