'use client'

import { useState, useEffect, useCallback } from 'react';

import axios from 'axios';

import { useAuth } from '@/contexts/AuthContext';
import { useSignalR } from '@/contexts/SignalRContext';
import type { NotificationDto } from '@/types/dtos';

export const useNotifications = () => {
  const { user } = useAuth();
  const { connection } = useSignalR();

  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchNotifications = useCallback(async (isLoadMore = false) => {
    if (!user) return;

    const currentPage = isLoadMore ? page : 1;
    const pageSize = 5;

    setLoading(true);

    try {
      const response = await axios.get<NotificationDto[]>(`/api/notifications?page=${currentPage}&pageSize=${pageSize}`);
      const newNotifications = response.data;

      if (newNotifications.length < 5) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }

      if (isLoadMore) {
        setNotifications(prev => [...prev, ...newNotifications]);
        setPage(prev => prev + 1);
      } else {
        setNotifications(newNotifications);
        setUnreadCount(newNotifications.filter(n => !n.isRead).length);
        setPage(2);
      }

    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  }, [user, page]);

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchNotifications(true);
    }
  }

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    const target = notifications.find(n => n.id === id);

    if (target && !target.isRead) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }

    try {
      await axios.post(`/api/notifications/${id}/read`);
    } catch (error) {
      console.error('Failed to mark notification as read', error);
    }
  };

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    setUnreadCount(0);

    try {
      await axios.post(`/api/notifications/read-all`);
    } catch (error) {
      console.error('Failed to mark all as read', error);
    }
  };

  const deleteNotification = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));

    const target = notifications.find(n => n.id === id);

    if (target && !target.isRead) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }

    try {
      await axios.delete(`/api/notifications/${id}`);
    } catch (error) {
      console.error('Failed to delete notification', error);
    }
  };

  useEffect(() => {
    fetchNotifications(false);
  }, [fetchNotifications]);

  useEffect(() => {
    if (!connection) return;

    const handleReceiveNotification = (newNotification: NotificationDto) => {

      setNotifications(prev => [newNotification, ...prev]);
      setUnreadCount(prev => prev + 1);
    };

    connection.on('ReceiveNotification', handleReceiveNotification);

    return () => {
      connection.off('ReceiveNotification', handleReceiveNotification);
    };
  }, [connection]);

  return {
    notifications,
    unreadCount,
    loading,
    hasMore,
    loadMore,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refreshNotifications: () => fetchNotifications(false)
  };
};
