import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)
// (FIX) อัปเดต Path ให้ตรงกับ Sneat
import type { UserDto } from '@/types/dtos';

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest) {
  // 1. อ่าน AccessToken (HttpOnly Cookie) ที่ Browser ส่งมา
  const { accessToken } = await getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // 2. (Next.js Server) ยิง API ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/accounts/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
    });

    if (!response.ok) {
      // (ถ้า 401 แปลว่า AccessToken "หมดอายุ")
      // (ใน Logic จริง, เราควรเรียก /api/refresh ที่นี่)
      return NextResponse.json({ message: 'Token expired or invalid' }, { status: response.status });
    }

    const user: UserDto = await response.json();


    return NextResponse.json(user);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
