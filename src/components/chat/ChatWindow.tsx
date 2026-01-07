'use client'

import type { FormEvent } from 'react';
import { useEffect, useState, useRef } from 'react'

// (!!!) Import MUI & Sneat Components
import { Box, Card, CardHeader, CardContent, CardActions, IconButton, Avatar, Typography, Paper, CircularProgress } from '@mui/material'
import { styled } from '@mui/material/styles'

import { useAuth } from '@/contexts/AuthContext'
import { useChat } from '@/hooks/useChat'
import CustomTextField from '@core/components/mui/TextField'

// (Props ที่รับมาจาก /app/message/page.tsx)
type ChatWindowProps = {
  params: {
    conversationId: string
  }
}

// (Styled Component) สร้าง "ฟอง" (Bubble) สำหรับข้อความ
const MessageBubble = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1, 2),
  borderRadius: '10px',
  maxWidth: '100%',
  wordBreak: 'break-word',
}));

const ChatWindow = ({ params }: ChatWindowProps) => {

  const { conversationId } = params;
  const { user } = useAuth();

  const {
    messages,
    loadingMessages,
    setActiveConversationId,
    sendMessage
  } = useChat();

  const [newMessage, setNewMessage] = useState('');

  // (Ref สำหรับ Auto-scroll)
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // --- 1. (Effect) "บอก" useChat hook ว่าเรากำลังดูห้องไหน ---
  useEffect(() => {
    if (conversationId) {
      console.log(`ChatWindow: Setting active convo ID to ${conversationId}`);
      setActiveConversationId(conversationId);
    }

    // (Cleanup: เมื่อออกจากหน้านี้ (unmount), ให้ clear active ID)
    return () => {
      console.log('ChatWindow: Clearing active convo ID');
      setActiveConversationId(null);
    }

  }, [conversationId, setActiveConversationId]); // (ทำงานใหม่ เมื่อ ID เปลี่ยน)

  // --- 2. (Effect) "Auto-scroll" (เลื่อนลงล่าง) ---
  useEffect(() => {
    // (เลื่อนลงล่างสุด (แบบ Smooth) เมื่อ 'messages' (State) เปลี่ยน)
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // --- 3. (Function) "ส่งข้อความ" ---
  const handleSend = (e: FormEvent) => {
    e.preventDefault(); // (ป้องกัน Form (หน้า) refresh)
    if (newMessage.trim() === '') return;

    sendMessage(newMessage);
    setNewMessage(''); // (ล้างกล่องข้อความ)
  };

  // --- 4. (UI) "Render" ---
  return (

    // (ใช้ Box (Flex column) ของ MUI)
    <Box
      component={Card}
      elevation={3}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* (ส่วน Header (จุดที่ 3-4 ในรูป)) */}
      <CardHeader
        title="Chat" // (ในอนาคต: ดึง convo.name มาใส่)
        action={
          <IconButton>
            <i className='bx-dots-vertical-rounded' />
          </IconButton>
        }
      />

      {/* (ส่วนแสดงข้อความ (จุดที่ 1)) */}
      <CardContent
        sx={{
          flex: 1, // (ยืดให้เต็ม)
          overflowY: 'auto', // (Scrollbar)
          p: 2,
          backgroundColor: 'action.hover'
        }}
      >
        {loadingMessages ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          messages.map(msg => {
            // (เช็คว่าเป็น "ข้อความของเรา" (My message) หรือ "ของอีกคน" (Their message))
            const isMyMessage = msg.senderId === user?.id;

            return (
              <Box
                key={msg.id}
                sx={{
                  display: 'flex',
                  justifyContent: isMyMessage ? 'flex-end' : 'flex-start', // (จัด ซ้าย/ขวา)
                  mb: 2
                }}
              >
                {/* (แสดง Avatar ของ "อีกคน" (จุดที่ 5, 7)) */}
                {!isMyMessage && (
                  <Avatar sx={{ mr: 1.5, width: 32, height: 32 }} />
                )}

                {/* (ฟองข้อความ (จุดที่ 6)) */}
                <Box>
                  {!isMyMessage && (
                    <Typography variant='caption' color='textSecondary'>
                      {msg.senderFirstName}
                    </Typography>
                  )}
                  <MessageBubble
                    elevation={0}
                    sx={{
                      backgroundColor: isMyMessage ? 'primary.main' : 'background.paper',
                      color: isMyMessage ? 'primary.contrastText' : 'text.primary',
                    }}
                  >
                    {msg.content}
                  </MessageBubble>
                </Box>
              </Box>
            );
          })
        )}
        {/* (Element ว่าง สำหรับ Auto-scroll) */}
        <div ref={messagesEndRef} />
      </CardContent>

      {/* (ส่วน Input (จุดที่ 2)) */}
      <CardActions sx={{ p: 2 }}>
        <Box
          component="form"
          onSubmit={handleSend} // (เรียก handleSend เมื่อกด Enter/Send)
          sx={{ display: 'flex', width: '100%' }}
        >
          {/* (ปุ่มแนบไฟล์ (จุดที่ 9)) */}
          <IconButton>
            <i className='bx-paperclip' />
          </IconButton>

          {/* (กล่องข้อความ (จุดที่ 10)) */}
          <CustomTextField
            fullWidth
            autoFocus
            placeholder='Type a message'
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}

            // (ป้องกันการกด Enter แล้วขึ้นบรรทัดใหม่)
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />

          {/* (ปุ่มส่ง (จุดที่ 11)) */}
          <IconButton type='submit' color='primary'>
            <i className='bx-send' />
          </IconButton>
        </Box>
      </CardActions>
    </Box>
  );
}

export default ChatWindow;
