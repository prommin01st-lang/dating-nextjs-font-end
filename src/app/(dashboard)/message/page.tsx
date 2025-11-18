// Path: src/app/message/page.tsx
// (อัปเดต: เปลี่ยนจาก HTML ธรรมดา เป็น MUI Components)

'use client'

import { useState } from 'react'
import { useChat } from '@/hooks/useChat'
import ChatWindow from '@/components/chat/ChatWindow'

// (!!!) Import MUI Components
import { Box, Paper, List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Typography, CircularProgress, Divider } from '@mui/material'

const MessagePage = () => {
  const { conversations, loadingConversations, activeConversationId, setActiveConversationId } = useChat()

  const handleConversationClick = (id: string) => {
    setActiveConversationId(id)
  }

  return (
    // (!!!) ใช้ Box (Flex) ของ MUI
    <Box sx={{ display: 'flex', height: 'calc(100vh - 8.5rem)' }}>

      {/* --- 1. Sidebar (รายชื่อห้องแชท) --- */}
      {/* (!!!) ใช้ Paper (Card) ของ MUI */}
      <Paper
        elevation={3}
        sx={{
          width: '300px',
          borderRight: '1px solid',
          borderColor: 'divider',
          overflowY: 'auto'
        }}
      >
        <Typography variant='h6' sx={{ p: 2, pb: 1 }}>Conversations</Typography>
        <Divider />

        {loadingConversations ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <List disablePadding>
            {conversations.length > 0 ? (
              conversations.map(convo => (
                // (!!!) ใช้ ListItemButton (ของ MUI)
                <ListItemButton
                  key={convo.id}
                  onClick={() => handleConversationClick(convo.id)}
                  selected={activeConversationId === convo.id} // (เน้นสีห้องที่เลือก)
                >
                  <ListItemAvatar>
                    <Avatar src={convo.imageUrl || undefined} />
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography variant='body1' noWrap>
                        {convo.name || 'Chat'}
                      </Typography>
                    }
                    secondary={
                      <Typography variant='body2' color='textSecondary' noWrap>
                        {convo.lastMessage ? convo.lastMessage.content : 'No messages yet'}
                      </Typography>
                    }
                  />
                </ListItemButton>
              ))
            ) : (
              <Typography sx={{ p: 2, textAlign: 'center' }}>No conversations found.</Typography>
            )}
          </List>
        )}
      </Paper>

      {/* --- 2. Chat Window (หน้าต่างแชท) --- */}
      <Box sx={{ flex: 1, p: 2, display: 'flex', flexDirection: 'column' }}>
        {activeConversationId ? (
          // (!!! FIX (TS2322) !!!)
          // (แก้ไข) เราต้องส่ง 'params' (Object)
          // ไม่ใช่ 'conversationId' (แบบแบน)
          <ChatWindow params={{ conversationId: activeConversationId }} />
        ) : (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant='h5'>Please select a conversation to start chatting.</Typography>
          </Box>
        )}
      </Box>
    </Box>
  )
}

export default MessagePage
