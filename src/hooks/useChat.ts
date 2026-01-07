'use client'

import { useState, useEffect, useCallback, useRef } from 'react';

import axios from 'axios';

import { useAuth } from '@/contexts/AuthContext';
import { useSignalR } from '@/contexts/SignalRContext';
import type { ConversationDto, MessageDto, CreateMessageDto } from '@/types/dtos';

export const useChat = () => {
  const { user, loading: authLoading } = useAuth();
  const { connection, isConnected } = useSignalR();

  const [conversations, setConversations] = useState<ConversationDto[]>([]);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [activeConversationId, _setActiveConversationId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const activeConversationIdRef = useRef(activeConversationId);

  const markAsRead = useCallback(async (conversationId: string) => {
    // Optimistic Update
    setConversations(prev => prev.map(c =>
      c.id === conversationId ? { ...c, unreadCount: 0 } : c
    ));

    try {
      await axios.post(`/api/conversations/${conversationId}/read`);
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  }, []);

  const setActiveConversationId = useCallback((id: string | null) => {
    activeConversationIdRef.current = id;
    _setActiveConversationId(id);

    if (id) {
      markAsRead(id);
    }
  }, [markAsRead]);

  const fetchConversations = useCallback(async () => {
    if (authLoading || !user) return;

    setLoadingConversations(true);

    try {
      const response = await axios.get<ConversationDto[]>('/api/conversations');

      setConversations(response.data);
    } catch (error) {
      console.error('Failed to fetch conversations:', error);
    } finally {
      setLoadingConversations(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      
return;
    }

    const fetchMessages = async () => {
      setLoadingMessages(true);
      setMessages([]);

      try {
        const response = await axios.get<MessageDto[]>(`/api/conversations/${activeConversationId}/messages`);

        setMessages(response.data);
      } catch (error) {
        console.error('Failed to fetch messages:', error);
      } finally {
        setLoadingMessages(false);
      }
    };

    fetchMessages();
  }, [activeConversationId]);

  useEffect(() => {
    if (!connection || !isConnected) {
      return;
    }

    const handleReceiveMessage = (newMessage: MessageDto) => {
      const isMyMessage = newMessage.senderId === user?.id;

      setConversations(prevConvos => {
        // 1. ตรวจสอบว่ามีห้องนี้ใน List หรือไม่
        const exists = prevConvos.some(c => c.id === newMessage.conversationId);

        if (!exists) {
          fetchConversations();
          
return prevConvos;
        }

        // 2. อัปเดตข้อมูล (LastMessage & Unread)
        const updatedConvos = prevConvos.map(convo => {
          if (convo.id === newMessage.conversationId) {
            const isChatOpen = activeConversationIdRef.current === convo.id;
            const shouldIncrement = !isChatOpen && !isMyMessage;

            return {
              ...convo,
              lastMessage: newMessage,
              unreadCount: shouldIncrement ? convo.unreadCount + 1 : convo.unreadCount
            };
          }

          
return convo;
        });

        // 3. (!!! FIX !!!) เรียงลำดับใหม่ (Sort) และสร้าง Array ใหม่ (...)
        // เพื่อให้ React รู้ว่า State เปลี่ยน และ Re-render ทันที
        return [...updatedConvos].sort((a, b) => {
          const dateA = new Date(a.lastMessage?.timestamp || a.createdAt).getTime();
          const dateB = new Date(b.lastMessage?.timestamp || b.createdAt).getTime();

          
return dateB - dateA; // มากไปน้อย (ใหม่ไปเก่า)
        });
      });

      if (newMessage.conversationId === activeConversationIdRef.current) {
        setMessages(prevMessages => [...prevMessages, newMessage]);
      }
    };

    connection.on('receivemessage', handleReceiveMessage); // (FIX) เปลี่ยนเป็นตัวพิมพ์เล็กให้ตรงกับที่ Server เรียก

    return () => {
      connection.off('receivemessage', handleReceiveMessage); // (FIX) แก้ไขส่วน cleanup ให้ตรงกันด้วย
    };

  }, [connection, isConnected, fetchConversations, user?.id]);

  const sendMessage = useCallback(async (content: string) => {
    const currentActiveId = activeConversationIdRef.current;

    if (!currentActiveId) return;

    const messageData: CreateMessageDto = {
      conversationId: currentActiveId,
      content: content,
    };

    try {
      await axios.post('/api/messages', messageData);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  }, []);

  return {
    conversations,
    loadingConversations,
    messages,
    loadingMessages,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    refreshConversations: fetchConversations
  };
};
