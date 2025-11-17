// Path: src/middleware.ts (สร้างไฟล์ใหม่ที่ Root ของ src/)

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { AuthResponseDto, RefreshTokenRequestDto } from '@/types/dtos'; // (ปรับ Path)

// (!!!) URL ของ .NET API (ต้องตรงกับ BFF Routes)
const API_URL = process.env.DOTNET_API_URL || 'http://localhost:5212/api';

// 1. (Matcher) กำหนดว่า Middleware นี้จะทำงานที่ Path ไหนบ้าง
export const config = {
  matcher: [
    /*
     * จับคู่ (Match) ทุก Path ยกเว้น:
     * - api (BFF API Routes)
     * - _next/static (ไฟล์ Static)
     * - _next/image (ไฟล์รูป)
     * - favicon.ico (ไอคอน)
     * - /login, /register (หน้า Public)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

// 2. Logic ของ Middleware
export async function middleware(req: NextRequest) {
  // 3. อ่าน Cookies จาก Request ที่เข้ามา
  const accessToken = req.cookies.get('accessToken')?.value;
  const refreshToken = req.cookies.get('refreshToken')?.value;
  const { pathname } = req.nextUrl;

  const publicRoutes = ['/login', '/register'];
  const isPublicRoute = publicRoutes.includes(pathname);

  if ((accessToken || refreshToken) && isPublicRoute) {
    console.log('Middleware: Authenticated user on public route, redirecting to home.');
    // ให้ Redirect ไปหน้า Home
    return NextResponse.redirect(new URL('/', req.url));
  }

  // 6. (LOGIC เดิม)
  // (กรณีที่ 2) User "ไม่ได้ Login" และ พยายามเข้าหน้า Private
  if (!accessToken && !refreshToken && !isPublicRoute) {
    console.log('Middleware: Unauthenticated user on private route, redirecting to login.');
    return redirectToLogin(req); // (Helper function ด้านล่าง)
  }

  // 7. (LOGIC เดิม)
  // (กรณีที่ 3) User "Login อยู่" (AccessToken หมด, แต่มี RefreshToken) และ พยายามเข้าหน้า Private
  if (!accessToken && refreshToken && !isPublicRoute) {
    console.log('Middleware: AccessToken missing, attempting refresh...');
    try {
      const refreshRequest: RefreshTokenRequestDto = {
        accessToken: '', // (ส่ง Token เปล่าไป)
        refreshToken: refreshToken
      };

      // (ยิงตรง) ยิง API ไปหา .NET API
      const response = await fetch(`${API_URL}/accounts/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(refreshRequest),
      });

      if (!response.ok) {
        throw new Error('Refresh failed');
      }

      const data: AuthResponseDto = await response.json();

      // (สำเร็จ) "อนุญาต" ให้ User เข้าหน้า
      const responseWithCookie = NextResponse.next();

      // "ตั้งค่า" Cookie (ชุดใหม่) ให้กับ Response
      setAuthCookies(responseWithCookie, data); // (เรียกใช้ Helper)

      console.log('Middleware: Refresh successful, setting new cookies.');
      return responseWithCookie;

    } catch (error) {
      // (ถ้า Refresh ล้มเหลว -> ไปที่ กรณี 2)
      console.log('Middleware: Refresh failed.', error);
      return redirectToLogin(req, true); // (ลบ Cookie ที่ใช้ไม่ได้)
    }
  }

  // 8. (กรณีที่ 4)
  // - User "Login อยู่" (มี AccessToken) และ เข้าหน้า Private
  // - User "ไม่ได้ Login" และ เข้าหน้า Public
  // (ปล่อยผ่าน)
  return NextResponse.next();
}

// --- Helper Functions (สำหรับ Middleware) ---

function redirectToLogin(req: NextRequest, clearCookies: boolean = false) {
  const loginUrl = new URL('/login', req.url); // (ไปที่หน้า Login)
  // (เก็บ Path ที่ User พยายามจะเข้าไว้ เพื่อ Redirect กลับมาทีหลัง)
  loginUrl.searchParams.set('returnUrl', req.nextUrl.pathname);

  const response = NextResponse.redirect(loginUrl);

  // (ถ้า Refresh ล้มเหลว, เราต้อง "ลบ" Cookie ที่ใช้ไม่ได้ทิ้ง)
  if (clearCookies) {
    clearAuthCookies(response);
  }

  return response;
}

// (Helper จาก src/lib/authCookies.ts - ย้ายมาไว้ที่นี่เพื่อความง่าย)
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/',
} as const;

export function setAuthCookies(response: NextResponse, data: AuthResponseDto) {
  response.cookies.set('accessToken', data.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60, // 15 นาที
  });
  response.cookies.set('refreshToken', data.refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60, // 7 วัน
  });
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set('accessToken', '', { ...cookieOptions, maxAge: -1 });
  response.cookies.set('refreshToken', '', { ...cookieOptions, maxAge: -1 });
}
