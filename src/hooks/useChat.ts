'use client'

import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '@/contexts/AuthContext';
import { useSignalR } from '@/contexts/SignalRContext';
import { ConversationDto, MessageDto, CreateMessageDto } from '@/types/dtos';

export const useChat = () => {
  const { user, loading: authLoading } = useAuth();
  const { connection, isConnected, error: signalRError } = useSignalR();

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

  useEffect(() => {
    if (authLoading || !user) {
      return;
    }
    const fetchConversations = async () => {
      setLoadingConversations(true);
      try {
        const response = await axios.get<ConversationDto[]>('/api/conversations');
        setConversations(response.data);
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
      } finally {
        setLoadingConversations(false);
      }
    };
    fetchConversations();
  }, [user, authLoading]);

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

      console.log("SignalR Received (Other User):", newMessage);

      setConversations(prevConvos =>
        prevConvos.map(convo =>
          convo.id === newMessage.conversationId
            ? { ...convo, lastMessage: newMessage }
            : convo
        )
      );

      if (newMessage.conversationId === activeConversationIdRef.current) {
        setMessages(prevMessages => [...prevMessages, newMessage]);
      }
    };

    console.log("Setting up SignalR listener ('ReceiveMessage')...");
    connection.on('ReceiveMessage', handleReceiveMessage);

    return () => {
      console.log("Cleaning up SignalR listener ('ReceiveMessage')...");
      connection.off('ReceiveMessage', handleReceiveMessage);
    };

  }, [connection, isConnected]);

  const sendMessage = async (content: string) => {
    const currentActiveId = activeConversationIdRef.current;

    if (!currentActiveId) {
      console.error('No active conversation selected.');
      return;
    }

    console.log(`sendMessage: Attempting to send "${content}" to convo ${currentActiveId}`);

    const messageData: CreateMessageDto = {
      conversationId: currentActiveId,
      content: content,
    };

    try {
      const response = await axios.post<MessageDto>('/api/messages', messageData);
      const newMessage = response.data; // (BFF/API คืนค่า MessageDto ที่สร้างเสร็จ)

      console.log("sendMessage: API POST Success (Local Update)", newMessage);

      // (!!! FIX !!!)
      // (นี่คือ Logic ที่ "ขาดหายไป")
      // เราต้อง "อัปเดต" State ของ "ผู้ส่ง" (Sender) "ทันที"
      // (ไม่ต้องรอ SignalR, เพราะ SignalR จะ Push ไปหา "คนอื่น" (Others) เท่านั้น)

      // (Logic A) อัปเดตหน้าต่างแชท (Chat Window)
      // setMessages(prevMessages => [...prevMessages, newMessage]);

      // (Logic B) อัปเดต Sidebar (LastMessage)
      // setConversations(prevConvos =>
      //   prevConvos.map(convo =>
      //     convo.id === newMessage.conversationId
      //       ? { ...convo, lastMessage: newMessage }
      //       : convo
      //   )
      // );
      // (!!! จบการแก้ไข !!!)

    } catch (error) {
      console.error('sendMessage: API POST Failed:', error);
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
    signalRError
  };
};
