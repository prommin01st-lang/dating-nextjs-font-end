// นี่คือ Helper File (ไฟล์ช่วย)
// Path: src/lib/authCookies.ts
import type { NextRequest, NextResponse } from 'next/server';

import type { AuthResponseDto } from '@/types/dtos'; // (ปรับ Path ให้ถูก)

// (เราต้องใช้ `cookies()` จาก 'next/headers' ใน Server Components)
// (แต่ใน API Routes (NextRequest/Response) เราต้องจัดการผ่าน Header โดยตรง)

// (ตั้งค่า Cookie)
const cookieOptions = {
  httpOnly: true, // (ป้องกัน XSS - JavaScript อ่านไม่ได้)
  secure: process.env.NODE_ENV === 'production', // (ใช้ HTTPS ถ้า Deploy จริง)
  sameSite: 'lax',
  path: '/',
} as const;

/**
 * (ใช้ใน /login, /register, /refresh)
 * ตั้งค่า AccessToken (15 นาที) และ RefreshToken (7 วัน) ลงใน HttpOnly Cookie
 */
export function setAuthCookies(response: NextResponse, data: AuthResponseDto) {
  // 1. Access Token (อายุ 15 นาที)
  response.cookies.set('accessToken', data.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60, // 15 นาที (เป็นวินาที)
  });

  // 2. Refresh Token (อายุ 7 วัน)
  response.cookies.set('refreshToken', data.refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60, // 7 วัน (เป็นวินาที)
  });
}

/**
 * (ใช้ใน /logout)
 * ลบ Cookies ทั้งสองตัว
 */
export function clearAuthCookies(response: NextResponse) {
  response.cookies.set('accessToken', '', { ...cookieOptions, maxAge: -1 });
  response.cookies.set('refreshToken', '', { ...cookieOptions, maxAge: -1 });
}

/**
 * (ใช้ใน /me, /refresh, /logout)
 * อ่าน Cookies จาก Request ที่ Browser ส่งมา
 */
export function getAuthCookies(req: NextRequest) {
  const accessToken = req.cookies.get('accessToken')?.value;
  const refreshToken = req.cookies.get('refreshToken')?.value;

  
return { accessToken, refreshToken };
}
