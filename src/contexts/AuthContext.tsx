"use client";

// (FIX) นี่คือ AuthContext เวอร์ชัน BFF (HttpOnly Cookie)
// (เรา "ไม่" ใช้ lib/api.ts หรือ localStorage (getTokens/setTokens) อีกต่อไป)

import type { ReactNode } from 'react';
import React, { createContext, useContext, useState, useEffect } from 'react';


// (!!! FIX !!!)
// โค้ด 'LoginV2-Integrated.tsx' (ไฟล์ของคุณ) ใช้ 'next/navigation' (App Router)
// โค้ด 'AuthContext.tsx' (ไฟล์ของผม) ดันไปใช้ 'next/router' (Pages Router)
// นี่คือ "ต้นตอ" ของ Error ครับ
// เราต้องเปลี่ยนให้มันใช้ 'next/navigation' เหมือนกัน
import { useRouter, usePathname } from 'next/navigation';

import axios from 'axios'; // (ใช้ Axios (หรือ Fetch) ธรรมดา)

// (FIX) Import DTOs จาก Path ที่ถูกต้อง
import type { LoginDto, RegisterDto, UserDto } from '@/types/dtos';

// --- 1. สร้าง Type สำหรับ Context ---
// (Type นี้ตรงกับในคู่มือ Sneat_Integration_Guide_BFF.md)
interface AuthContextType {
  user: UserDto | null;
  loading: boolean;
  isAuthenticated: boolean; // <--- (FIX 1) เพิ่มบรรทัดนี้
  setUser: (user: UserDto | null) => void;
  setLoading: (value: boolean) => void;
  login: (params: LoginDto) => Promise<void>;
  register: (params: RegisterDto) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const publicRoutes = ['/login', '/register'];


// --- 2. สร้าง Provider ---
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserDto | null>(null);
  const [loading, setLoading] = useState(true); // (Sneat ใช้ 'loading' ไม่ใช่ 'isLoading')
  const router = useRouter(); // (ตอนนี้ router นี้ถูกต้องแล้ว)
  const pathname = usePathname();

  // (Effect นี้จะทำงาน "ครั้งเดียว" ตอนเปิดเว็บ)
  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      setLoading(true);

      try {
        // (!!!) ยิง /api/me (BFF)
        // (BFF นี้จะไปเช็ค Cookie และยิง /api/accounts/me ของ .NET ให้อีกที)
        const response = await axios.get('/api/me');

        setUser(response.data as UserDto); // (ตั้งค่า User)

      } catch (error: any) {
        // (ถ้าล้มเหลว เช่น Cookie หมดอายุ)
        setUser(null);


        if (error.response && error.response.status === 401) {
          // (FIX) Clear cookies via API to prevent middleware infinite loop
          try {
            await axios.post('/api/logout');
          } catch (e) {
            console.error('Failed to logout on 401', e);
          }

          if (pathname && !publicRoutes.includes(pathname)) {
            router.replace('/login');
          }
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, [pathname, router]); // (End useEffect)

  // (!!!) Auto-Refresh Token ทุก ๆ 4 นาที
  useEffect(() => {
    if (!user) return; // ถ้าไม่มี User ไม่ต้องทำ

    const REFRESH_INTERVAL = 4 * 60 * 1000; // 4 นาที


    const intervalId = setInterval(async () => {
      try {
        // console.log('AuthContext: Auto-refreshing token...');

        // เรียก BFF /api/refresh (ซึ่งจะยิงไป .NET /accounts/refresh และ Set Client Cookie ใหม่)
        await axios.post('/api/refresh');
      } catch (error) {
        // console.error('AuthContext: Auto-refresh failed', error);

        // (Optional) ถ้า Refresh ไม่ผ่าน อาจจะเลือกที่จะ Logout หรือปล่อยให้ Middleware จัดการตอน User เปลี่ยนหน้า
      }
    }, REFRESH_INTERVAL);

    return () => clearInterval(intervalId);
  }, [user]);

  // (ฟังก์ชัน Login)
  const handleLogin = async (params: LoginDto): Promise<void> => {
    try {
      // (!!!) เรียก API Login ของ "BFF" (src/app/api/login/route.ts)
      const response = await axios.post('/api/login', params);
      const user = response.data as UserDto;

      // (!!!) ตั้งค่า State
      // (BFF จะจัดการตั้งค่า HttpOnly Cookie ให้เราแล้ว)
      setUser(user);

      // (Logic การ Redirect ของ Sneat)
      const returnUrl = (router as any).query?.returnUrl; // (App Router ใช้ query แบบต่าง)
      const redirectURL = returnUrl && returnUrl !== '/' ? (returnUrl as string) : '/';

      router.replace(redirectURL);

    } catch (err: any) {
      // (Sneat มีการจัดการ Error, ปล่อยไว้)
      if (err.response && err.response.data) {
        const data = err.response.data;

        console.log(err);

        // Support multiple messages
        if (data.messages && Array.isArray(data.messages)) {
          throw { messages: data.messages };
        }

        throw new Error(data.message || 'Login failed');
      }

      throw new Error('Login failed');
    }
  };

  // (ฟังก์ชัน Register)
  const handleRegister = async (params: RegisterDto): Promise<void> => {
    try {
      // (!!!) เรียก API Register ของ "BFF" (src/app/api/register/route.ts)
      const response = await axios.post('/api/register', params);
      const user = response.data as UserDto;

      // (!!!) ตั้งค่า State
      setUser(user);

      // (Logic การ Redirect ของ Sneat)
      router.replace('/');

    } catch (err: any) {
      if (err.response && err.response.data && err.response.data.message) {
        throw new Error(err.response.data.message);
      }

      throw new Error('Registration failed');
    }
  };

  // (ฟังก์ชัน Logout)
  const handleLogout = async () => {
    try {
      // (!!!) เรียก API Logout ของ "BFF" (src/app/api/logout/route.ts)
      // (BFF จะไปเรียก /revoke ของ .NET และลบ Cookie)
      await axios.post('/api/logout');
    } catch (error) {
      console.error('Logout failed', error);
    } finally {
      // (!!!) เคลียร์ State
      setUser(null);

      // (Logic การ Redirect ของ Sneat)
      router.push('/login');
    }
  };

  const values = {
    user,
    loading,
    isAuthenticated: !!user, // <--- (FIX 2) เพิ่มบรรทัดนี้
    setUser,
    setLoading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout
  };

  return (
    <AuthContext.Provider value={values}>
      {children}
    </AuthContext.Provider>
  );
};

// --- 3. สร้าง Hook ---
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }


  return context;
};
