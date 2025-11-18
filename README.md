# Next.js (Sneat) + BFF + SignalR Base Template

โปรเจกต์ **Base Frontend** (UI) ที่พร้อมใช้งานจริงทันที  
สร้างด้วย **Sneat Admin Template** บน **Next.js 14+ (App Router)**  
ตั้งค่าสถาปัตยกรรม **BFF (Backend-for-Frontend)** + **SignalR** ที่ปลอดภัยสูงสุดเรียบร้อยแล้ว

## สถาปัตยกรรมที่รวมมาให้พร้อมใช้งาน

- **Authentication**: BFF Pattern (Backend-for-Frontend)
- **Token Storage**: HttpOnly + Secure Cookies (ป้องกัน XSS 100%)
- **Private Route Protection**: `src/middleware.ts`  
  → ป้องกันการโหลดหน้าโดยตรง, Refresh Token อัตโนมัติ, บล็อกหน้า Login เมื่อ Login แล้ว
- **BFF API Routes**:
  - `src/app/api/login` → Proxy ไป .NET API
  - `src/app/api/register` → Proxy ไป .NET API
  - `src/app/api/logout` → ลบ Cookie + เรียก .NET
  - `src/app/api/me` → ดึงข้อมูลผู้ใช้
- **State Management**: `src/contexts/AuthContext.tsx`
- **Dynamic Menu**: `src/components/layout/vertical/VerticalMenu.tsx`  
  → กรองเมนูอัตโนมัติตาม Role จาก `useAuth()`
- **Real-time (SignalR)**: `src/contexts/SignalRContext.tsx`  
  → ดึง AccessToken จาก HttpOnly Cookie ผ่าน BFF (`/api/signalr-token`) ก่อนเชื่อม WebSocket (ปลอดภัยสุด)
- **Chat System พร้อมใช้งาน**:
  - `src/hooks/useChat.ts` → ระบบแชทครบวงจร (ส่ง-รับ-ฟังแบบเรียลไทม์)
  - `src/app/message/page.tsx` → หน้าแชท + Sidebar
  - `src/components/chat/ChatWindow.tsx` → UI หน้าต่างแชทสวยงาม

## วิธีเริ่มใช้งาน (Get Started)

1. Clone โปรเจกต์

   ```bash
   git clone [YOUR_FRONTEND_REPO_URL]
   cd [your-project-folder]
   ```

2. ติดตั้ง Dependencies npm install

   ```bash
   npm install
   ```

3. ตั้งค่า Environment (สำคัญมาก)

- คัดลอก .env.example → สร้างไฟล์ชื่อ .env.local
- แก้ไขค่าให้ถูกต้อง

  ```
    DOTNET_API_URL=http://localhost:5212
    NEXT_PUBLIC_DOTNET_API_URL=http://localhost:5212
  ```

4. รัน Backend (.NET API) ก่อนเสมอBash# ในโปรเจกต์ .NET ของคุณ

   ```
    dotnet run
   ```

5. รัน FrontendBashnpm run devเข้าใช้งานได้ที่ → http://localhost:3000

   ความปลอดภัยที่รวมมาให้ครบ (Production Ready)

   ไม่มี Token ใด ๆ อยู่ใน localStorage / sessionStorage
   ทุก API ผ่าน BFF เท่านั้น
   SignalR เชื่อมต่อด้วย AccessToken จาก HttpOnly Cookie (ไม่รั่วไหล)
   Middleware ป้องกัน Private Route ทุกหน้า
   Refresh Token แบบ Silent (ไม่ต้องทำเอง)
   Role-based Menu อัตโนมัติ

   พร้อม deploy ขึ้น Production ได้ทันที ไม่ต้องเสียเวลาตั้งค่า BFF + SignalR ใหม่ again!
