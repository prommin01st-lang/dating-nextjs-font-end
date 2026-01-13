// --- 1. DTOs (Models) สำหรับ Authentication ---
// (อ้างอิงจาก Models/..Dto.cs ใน .NET)

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePictureUrl: string | null;
  roles: string[];

  // Extended fields for Discovery/Profile
  username?: string;
  dateOfBirth?: string; // ISO String
  age?: number;
  gender?: string;
  bio?: string;
  jobTitle?: string;
  company?: string;
  distanceKm?: number;
}

export interface AuthResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface RefreshTokenRequestDto {
  accessToken: string;
  refreshToken: string;
}

// --- 2. DTOs (Models) สำหรับ Chat System ---
// (อ้างอิงจาก Models/..Dto.cs ใน .NET)

// (ต้อง Import Enum จาก Entities)
// (เราจำลอง Enum ใน TypeScript)
export enum ConversationType {
  OneToOne = 1,
  Group = 2,
}

export interface ParticipantDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  profilePictureUrl: string | null;
}

export interface MessageDto {
  id: string; // (Guid ใน .NET คือ string ใน JSON)
  content: string;
  timestamp: string; // (DateTime ใน .NET คือ string (ISO) ใน JSON)
  senderId: string;
  senderFirstName: string;
  senderLastName: string;
  senderProfilePictureUrl: string | null;
  conversationId: string;

}

export interface ConversationDto {
  id: string; // (Guid ใน .NET คือ string ใน JSON)
  type: ConversationType;
  name: string | null;
  imageUrl: string | null;
  createdAt: string; // (DateTime)
  participants: ParticipantDto[];
  lastMessage: MessageDto | null;
  unreadCount: number;
}

export interface CreateMessageDto {
  conversationId: string; // (Guid)
  content: string;
}

export interface NotificationDto {
  id: string;
  title: string;
  message: string | null;
  type: string; // 'System', 'Message', 'Alert', 'Info'
  isRead: boolean;
  createdAt: string;
  relatedEntityId: string | null;
  relatedEntityType: string | null;
}

export interface IPResponseDto {
  ip: string;
  country: string;
  cc: string;
}