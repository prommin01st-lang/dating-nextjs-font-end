// Path: src/app/message/page.tsx

'use client'

import { useState } from 'react'
import { useChat } from '@/hooks/useChat'
import ChatWindow from '@/components/chat/ChatWindow'
import NewChatModal from '@/components/chat/NewChatModal'
import Link from 'next/link'

import {
  Box,
  Paper,
  List,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  ListItemText,
  Typography,
  CircularProgress,
  Divider,
  IconButton,
  useTheme,
  Badge
} from '@mui/material'

const formatTime = (dateString?: string) => {
  if (!dateString) return '';

  const utcString = dateString.endsWith('Z') ? dateString : `${dateString}Z`;
  const date = new Date(utcString);
  const now = new Date();

  // ตรวจสอบว่าเป็น "Invalid Date" หรือไม่
  if (isNaN(date.getTime())) return '';

  // ถ้าเป็นวันนี้ ให้แสดงเวลา (เช่น 5:30 PM)
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  // ถ้าเป็นเมื่อวาน หรือเก่ากว่า ให้แสดงวันที่ (เช่น 11/18/2025)
  return date.toLocaleDateString();
}

const MessagePage = () => {
  const theme = useTheme();

  const {
    conversations,
    loadingConversations,
    activeConversationId,
    setActiveConversationId,
    refreshConversations
  } = useChat()

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleConversationClick = (id: string) => {
    setActiveConversationId(id)
  }

  const handleConversationCreated = (conversationId: string) => {
    refreshConversations();
    setActiveConversationId(conversationId);
    setIsModalOpen(false);
  }

  return (
    <Box sx={{ display: 'flex', height: 'calc(100vh - 8.5rem)' }}>

      {/* --- 1. Sidebar --- */}
      <Paper
        elevation={3}
        sx={{
          width: '320px',
          borderRight: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Box sx={{
          p: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'background.default'
        }}>
          <Typography variant='h6'>Chats</Typography>
          <IconButton color='primary' onClick={() => setIsModalOpen(true)}>
            <i className='bx-plus-circle' style={{ fontSize: '1.5rem' }} />
          </IconButton>
        </Box>
        <Divider />

        <Box sx={{ overflowY: 'auto', flex: 1 }}>
          {loadingConversations ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress size={30} />
            </Box>
          ) : (
            <List disablePadding>
              {conversations.length > 0 ? (
                conversations.map(convo => (
                  <ListItemButton
                    key={convo.id}
                    onClick={() => handleConversationClick(convo.id)}
                    selected={activeConversationId === convo.id}
                    sx={{
                      py: 1.5,
                      borderLeft: activeConversationId === convo.id ? `4px solid ${theme.palette.primary.main}` : '4px solid transparent'
                    }}
                  >
                    <ListItemAvatar>
                      <Badge color="error" badgeContent={convo.unreadCount} invisible={convo.unreadCount === 0}>
                        <Avatar src={convo.imageUrl || undefined} alt={convo.name || 'Chat'} />
                      </Badge>
                    </ListItemAvatar>

                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          {/* ชื่อห้อง */}
                          <Typography
                            variant='subtitle1'
                            noWrap
                            sx={{
                              fontWeight: convo.unreadCount > 0 ? 700 : 500,
                              maxWidth: '65%'
                            }}
                          >
                            {convo.name || 'Unknown'}
                          </Typography>

                          {/* (!!!) เวลา (ใช้ฟังก์ชันใหม่) */}
                          <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.75rem' }}>
                            {convo.lastMessage
                              ? formatTime(convo.lastMessage.timestamp)
                              : formatTime(convo.createdAt.toString())
                            }
                          </Typography>
                        </Box>
                      }
                      secondary={
                        <Typography
                          variant='body2'
                          color={convo.unreadCount > 0 ? 'text.primary' : 'text.secondary'}
                          noWrap
                          sx={{ fontWeight: convo.unreadCount > 0 ? 600 : 400 }}
                        >
                          {convo.lastMessage ? convo.lastMessage.content : 'No messages yet'}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                ))
              ) : (
                <Box sx={{ p: 3, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No conversations found.
                  </Typography>
                  <Typography variant="caption" color="text.disabled">
                    Click + to start a new chat
                  </Typography>
                </Box>
              )}
            </List>
          )}
        </Box>
      </Paper>

      {/* --- 2. Chat Window --- */}
      <Box sx={{ flex: 1, p: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {activeConversationId ? (
          <ChatWindow params={{ conversationId: activeConversationId }} />
        ) : (
          <Box sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'action.hover'
          }}>
            <Avatar
              sx={{ width: 80, height: 80, mb: 2, bgcolor: 'action.selected' }}
            >
              <i className='bx-message-square-dots' style={{ fontSize: '3rem', color: theme.palette.text.secondary }} />
            </Avatar>
            <Typography variant='h5' color="text.secondary">Select a conversation</Typography>
            <Typography variant='body1' color="text.disabled">or start a new one</Typography>
          </Box>
        )}
      </Box>

      <NewChatModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConversationCreated={handleConversationCreated}
      />
    </Box>
  )
}

export default MessagePage
