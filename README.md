# Next.js (Sneat) + BFF + SignalR Base Template

นี่คือโปรเจกต์ **Base Frontend (UI)** ที่สร้างด้วย Sneat Template
(Next.js 14+ App Router)\
โปรเจกต์นี้ได้ตั้งค่าสถาปัตยกรรม **Backend-for-Frontend (BFF)**
ที่ปลอดภัยที่สุดไว้ล่วงหน้าแล้ว

---

## 🏗️ สถาปัตยกรรม (Architecture)

### 🔐 Auth: BFF (Backend-for-Frontend)

- ใช้ **HttpOnly Cookies** (ปลอดภัยจาก XSS)
- จัดการ Refresh Token อัตโนมัติผ่าน `src/middleware.ts`

### 📡 API Routes (BFF)

- `src/app/api/login` → Proxy ไป .NET
- `src/app/api/register` → Proxy ไป .NET
- `src/app/api/logout` → Proxy ไป .NET (ลบ Cookie)
- `src/app/api/me` → Proxy ไป .NET

### 🏛️ State Management

- `src/contexts/AuthContext.tsx`

### 🧭 Dynamic Menu ตาม Role

- `src/components/layout/vertical/VerticalMenu.tsx`
- ดึง Role จาก `useAuth`

### ⚡ Real-time (SignalR)

- `src/contexts/SignalRContext.tsx`
- ใช้ `src/app/api/signalr-token/route.ts` เพื่อดึง Token จาก Cookie
  อย่างปลอดภัย

---

## 🚀 วิธีเริ่มต้นใช้งาน (Get Started)

### 1. Clone Repository

    git clone [YOUR_FRONTEND_REPO_URL]
    cd [your-repo-name]

### 2. ติดตั้ง Dependencies

    npm install

### 3. สร้างไฟล์ตั้งค่า (**สำคัญมาก**)

คัดลอกไฟล์:

    .env.example → .env.local

แก้ไข `.env.local`: - ตรวจสอบ `DOTNET_API_URL` - ตรวจสอบ
`NEXT_PUBLIC_DOTNET_API_URL` - ทั้งสองต้องชี้ไปที่ API .NET เช่น:

    http://localhost:5212

### 4. รัน .NET API (ต้องรัน Backend ก่อน)

### 5. รัน Frontend

    npm run dev

Frontend จะรันที่:

    http://localhost:3000

---

## ✔️ พร้อมใช้งานเป็น Starter Template ระดับ Production
