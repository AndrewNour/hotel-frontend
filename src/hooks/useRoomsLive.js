import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { useSocket } from './useSocket';

export const useRoomsLive = (params = {}) => {
  const [rooms, setRooms] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/rooms', { params: JSON.parse(paramsKey) });
      setRooms(res.data?.data || []);
      if (res.data?.pagination) {
        setPagination(res.data.pagination);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load suites');
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Live Socket.io room status update (No Refresh!)
  useSocket(
    'room:statusUpdated',
    useCallback(({ roomId, status }) => {
      setRooms((prev) =>
        prev.map((r) => (r._id === roomId ? { ...r, status } : r))
      );
    }, [])
  );

  // Live Socket.io room price update (No Refresh!)
  useSocket(
    'room:priceUpdated',
    useCallback(({ roomId, pricePerNight }) => {
      setRooms((prev) =>
        prev.map((r) => (r._id === roomId ? { ...r, pricePerNight } : r))
      );
    }, [])
  );

  useSocket(
    'room:created',
    useCallback(() => {
      fetchRooms();
    }, [fetchRooms])
  );

  return { rooms, pagination, loading, error, refetch: fetchRooms };
};

export default useRoomsLive;
