# Project Context: .NET 9 + Next.js (Sneat) Base Template

เอกสารฉบับนี้สรุป "บริบท" (Context) ของโปรเจกต์ Base Template นี้ เพื่อใช้เป็นรากฐานสำหรับการพัฒนาแอปพลิเคชันในอนาคต

## 1. 🛠️ Tech Stack (เทคโนโลยีหลัก)

### Backend (.NET 9 API)

- Framework: ASP.NET Core 9.0 (Web API)
- Language: C# 12.0
- Database: SQL Server 2022 (ผ่าน Entity Framework Core 9)
- Real-time: SignalR (WebSockets)
- Authentication: ASP.NET Core Identity + JWT (Bearer Token)
- Documentation: Swagger UI (Swashbuckle)

### Frontend (Next.js)

- Framework: Next.js 14+ (App Router)
- Template: Sneat MUI Dashboard Template (TypeScript)
- UI Library: Material UI (MUI) v5
- HTTP Client: Axios (ผ่าน BFF Proxy)
- State Management: React Context API (AuthContext, SignalRContext)
- Real-time Client: @microsoft/signalr

## 2. 🏗️ Architecture (สถาปัตยกรรม)

ระบบถูกออกแบบเป็น Decoupled Architecture (แยกส่วน Backend/Frontend) โดยมีความปลอดภัยและความยืดหยุ่นสูงสุด

### A. Backend Architecture (Service Layer Pattern)

- **Controllers:** เป็น "ประตูหน้า" รับ Request, ตรวจสอบสิทธิ์ และส่งต่อให้ Service
- **Services:** เป็น "สมอง" เก็บ Business Logic
- **Data Access:** ใช้ ApplicationDbContext
- **Entities:** โครงสร้างตาราง Database จริง
- **DTOs:** ข้อมูลที่ใช้รับ-ส่งกับ Frontend

### B. Frontend Architecture (BFF - Backend for Frontend)

- **Security:** ใช้ HttpOnly Cookie เพื่อเก็บ Token
- **BFF API Routes:** เป็น Proxy ระหว่าง UI -> .NET API
- **Middleware:** ป้องกัน Page Load, Redirect, และ Auto-Refresh Token

## 3. ✨ Core Features (ฟีเจอร์ที่มีให้แล้ว)

### 🔐 Authentication & Authorization

- Register/Login
- Auto-Refresh Token
- Role-based Access
- Secure Logout

### 💬 Real-time Chat System

#### Conversations:

- ดึงรายชื่อห้องแชทเรียงตามข้อความล่าสุด
- Auto-create 1-1 chat

#### Messages:

- ส่งข้อความ + บันทึกฐานข้อมูล
- Real-time Push
- Optimistic UI
- Unread Count

### 🔔 Notification System

- Real-time Notification Push
- Mark as Read / Mark All as Read / Delete
- Badge Update ทันที

## 4. 🗄️ Database Schema (โครงสร้างฐานข้อมูล)

### Identity Tables

- AspNetUsers
- AspNetRoles
- AspNetUserRoles

### Chat Tables

- Conversations
- Messages
- ConversationParticipants

### Notification Tables

- Notifications

## 5. 🚀 Future Roadmap (แนวทางการต่อยอด)

- File Attachments
- Group Chat
- Online Status
- Web Push Notifications
- Typing Indicator

💡 หมายเหตุ: โปรเจกต์นี้ถูกออกแบบมาให้ "ยืดหยุ่น" สามารถขยายได้ทันทีโดยไม่กระทบระบบหลัก

## 6. 🔧 Troubleshooting & Utilities

### React/Next.js Version Patch
Run npx fix-react2shell-next to launch an interactive tool which can check versions and perform deterministic version bumps per the recommended versions above. See the GitHub repository for full details.

```bash
npx fix-react2shell-next
```
There is no workaround. Upgrading to a patched version is required.
