// Path: src/components/chat/NewChatModal.tsx
// (นี่คือ Component "Modal" (Pop-up) สำหรับปุ่ม "+")

'use client'

import React, { useState, useEffect, useMemo } from 'react';

import axios from 'axios';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  List,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  ListItemText,
  CircularProgress,
  Box,
  Typography
} from '@mui/material';

import type { ParticipantDto } from '@/types/dtos'; // (ปรับ Path)

// (Props ที่รับมาจาก /app/message/page.tsx)
type NewChatModalProps = {
  open: boolean;
  onClose: () => void;
  onConversationCreated: (conversationId: string) => void;
};

const NewChatModal: React.FC<NewChatModalProps> = ({ open, onClose, onConversationCreated }) => {

  // (State สำหรับเก็บ "รายชื่อผู้ใช้ทั้งหมด" จาก API)
  const [allUsers, setAllUsers] = useState<ParticipantDto[]>([]);

  // (State สำหรับ "ช่องค้นหา")
  const [searchTerm, setSearchTerm] = useState('');

  // (State สำหรับ "Loading...")
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- 1. (Effect) "ดึง" (Fetch) รายชื่อผู้ใช้ทั้งหมด ---
  useEffect(() => {
    // (ทำงาน "เฉพาะ" ตอนที่ Modal "เปิด" (open) และ "ยังไม่" มี User)
    if (open && allUsers.length === 0) {
      const fetchUsers = async () => {
        setLoading(true);
        setError(null);

        try {
          // (ยิงไปที่ BFF Route: /api/users)
          const response = await axios.get<ParticipantDto[]>('/api/users');

          setAllUsers(response.data);
        } catch (err) {
          console.error('Failed to fetch users:', err);
          setError('Failed to load users.');
        } finally {
          setLoading(false);
        }
      };

      fetchUsers();
    }
  }, [open, allUsers.length]); // (Dependency: open)

  // --- 2. (Memo) "กรอง" (Filter) รายชื่อผู้ใช้ ---
  // (ทำงาน "ทุกครั้ง" ที่ 'searchTerm' (ช่องค้นหา) หรือ 'allUsers' (API) เปลี่ยน)
  const filteredUsers = useMemo(() => {
    if (!searchTerm) {
      return allUsers; // (ถ้าช่องค้นหา "ว่าง" -> แสดง "ทั้งหมด")
    }

    const lowerSearch = searchTerm.toLowerCase();

    return allUsers.filter(user =>
      user.firstName.toLowerCase().includes(lowerSearch) ||
      user.lastName.toLowerCase().includes(lowerSearch) ||
      user.email.toLowerCase().includes(lowerSearch)
    );
  }, [allUsers, searchTerm]);

  // --- 3. (Function) "เริ่มแชท" (เมื่อคลิก User) ---
  const handleUserClick = async (otherUserId: string) => {
    setLoading(true); // (แสดง Loading...)

    try {
      // (ยิงไปที่ BFF Route: POST /api/conversations/onetoone/[userId])
      const response = await axios.post(`/api/conversations/onetoone/${otherUserId}`);

      // (ส่ง "ID ห้องแชท" (ใหม่/เก่า) กลับไปให้ MessagePage)
      onConversationCreated(response.data.id);

    } catch (err) {
      console.error('Failed to create conversation:', err);
      setError('Failed to start chat.');
    } finally {
      setLoading(false);
      onClose(); // (ปิด Modal)
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>Start a New Chat</DialogTitle>
      <DialogContent>
        {/* (ช่องค้นหา) */}
        <TextField
          autoFocus
          fullWidth
          variant="outlined"
          label="Search by name or email"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{ mb: 2 }}
        />

        {/* (แสดงผล) */}
        <Box sx={{ height: '300px', overflowY: 'auto' }}>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          )}
          {error && <Typography color="error">{error}</Typography>}

          {!loading && !error && (
            <List disablePadding>
              {filteredUsers.map(user => (
                <ListItemButton key={user.id} onClick={() => handleUserClick(user.id)}>
                  <ListItemAvatar>
                    <Avatar src={user.profilePictureUrl || undefined} />
                  </ListItemAvatar>
                  <ListItemText
                    primary={`${user.firstName} ${user.lastName}`}
                    secondary={user.email}
                  />
                </ListItemButton>
              ))}
              {filteredUsers.length === 0 && (
                <Typography sx={{ p: 2, textAlign: 'center' }}>No users found.</Typography>
              )}
            </List>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default NewChatModal;
