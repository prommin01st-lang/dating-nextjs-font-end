// Path: src/hooks/useChat.ts
// (อัปเดต: เพิ่ม refreshConversations และ export ให้ภายนอกใช้)

'use client'

import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { useSignalR } from '@/contexts/SignalRContext';
import { ConversationDto, MessageDto, CreateMessageDto } from '@/types/dtos';

export const useChat = () => {
  const { user, loading: authLoading } = useAuth();
  const { connection, isConnected } = useSignalR();

  const [conversations, setConversations] = useState<ConversationDto[]>([]);
  const [messages, setMessages] = useState<MessageDto[]>([]);
  const [activeConversationId, _setActiveConversationId] = useState<string | null>(null);
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const activeConversationIdRef = useRef(activeConversationId);

  const setActiveConversationId = (id: string | null) => {
    activeConversationIdRef.current = id;
    _setActiveConversationId(id);
  };

  // (!!! FIX !!!)
  // แยก Logic การดึง Conversations ออกมาเป็น useCallback
  // เพื่อให้สามารถเรียกใช้ซ้ำได้ (Refresh)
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

  // --- 1. (Effect) เรียก fetchConversations เมื่อโหลด ---
  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // --- 2. (Effect) ดึงข้อความ ---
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

  // --- 3. (Effect) SignalR Listener ---
  useEffect(() => {
    if (!connection || !isConnected) {
      return;
    }

    const handleReceiveMessage = (newMessage: MessageDto) => {
      // อัปเดต Sidebar: หาห้องแชทที่ตรงกันและอัปเดต lastMessage
      setConversations(prevConvos => {
        // ถ้าหาห้องไม่เจอ (เช่น เป็นห้องใหม่ที่เพิ่งถูกสร้างโดยคนอื่น)
        // เราอาจจะต้อง Refresh ทั้งหมด แต่เบื้องต้นอัปเดตตัวที่มีก่อน
        const exists = prevConvos.some(c => c.id === newMessage.conversationId);
        if (!exists) {
          fetchConversations(); // ดึงใหม่ถ้าไม่เจอห้อง
          return prevConvos;
        }

        return prevConvos.map(convo =>
          convo.id === newMessage.conversationId
            ? { ...convo, lastMessage: newMessage }
            : convo
        );
      });

      // อัปเดตหน้าแชท ถ้าเปิดอยู่
      if (newMessage.conversationId === activeConversationIdRef.current) {
        setMessages(prevMessages => [...prevMessages, newMessage]);
      }
    };

    connection.on('ReceiveMessage', handleReceiveMessage);

    return () => {
      connection.off('ReceiveMessage', handleReceiveMessage);
    };

  }, [connection, isConnected, fetchConversations]);

  // --- 4. (Function) ส่งข้อความ ---
  const sendMessage = async (content: string) => {
    const currentActiveId = activeConversationIdRef.current;
    if (!currentActiveId) return;

    const messageData: CreateMessageDto = {
      conversationId: currentActiveId,
      content: content,
    };

    try {
      // 1. ยิง API
      await axios.post('/api/messages', messageData);
      // 2. (ไม่ต้อง Local Update แล้ว รอ SignalR ส่งกลับมา)
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  return {
    conversations,
    loadingConversations,
    messages,
    loadingMessages,
    activeConversationId,
    setActiveConversationId,
    sendMessage,
    refreshConversations: fetchConversations // Export ฟังก์ชันนี้ออกไป
  };
};
