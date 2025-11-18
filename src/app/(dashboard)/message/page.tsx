// Path: src/app/message/page.tsx
// (อัปเดต: เปลี่ยนจาก HTML ธรรมดา เป็น MUI Components)

'use client'

import { useState } from 'react'
import { useChat } from '@/hooks/useChat'
import ChatWindow from '@/components/chat/ChatWindow'

// (!!!) Import MUI Components
import { Box, Paper, List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Typography, CircularProgress, Divider, IconButton } from '@mui/material'
import { useTheme } from '@mui/material/styles'
import NewChatModal from '@/components/chat/NewChatModal'

const MessagePage = () => {
  const { conversations, loadingConversations, activeConversationId, setActiveConversationId, refreshConversations } = useChat()

  // (FIX) Add state for modal visibility and get the theme object
  const [isModalOpen, setIsModalOpen] = useState(false)
  const theme = useTheme()


  const handleConversationClick = (id: string) => {
    setActiveConversationId(id)
  }

  const handleConversationCreated = (conversationId: string) => {
    refreshConversations()
    setActiveConversationId(conversationId)
  }



  return (
    // (!!!) ใช้ Box (Flex) ของ MUI
    <Box sx={{ display: 'flex', height: 'calc(100vh - 8.5rem)' }}>

      {/* --- 1. Sidebar (รายชื่อห้องแชท) --- */}
      {/* (!!!) ใช้ Paper (Card) ของ MUI */}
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
        {/* Header: Title + New Chat Button */}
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

        {/* Chat List */}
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
                      <Avatar src={convo.imageUrl || undefined} alt={convo.name || 'C'} />
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Typography variant='subtitle1' noWrap sx={{ fontWeight: 500 }}>
                          {convo.name || 'Chat'}
                        </Typography>
                      }
                      secondary={
                        <Typography variant='body2' color='text.secondary' noWrap>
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

      <NewChatModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConversationCreated={handleConversationCreated}
      />
    </Box>
  )
}

export default MessagePage
