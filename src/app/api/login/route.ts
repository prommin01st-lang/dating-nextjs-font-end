// นี่คือ "Proxy" (BFF) ที่รันบน Server ของ Next.js
// Path: src/app/api/login/route.ts

import { NextRequest, NextResponse } from 'next/server';
// (FIX) อัปเดต Path ให้ตรงกับ Sneat
import { LoginDto, AuthResponseDto } from '@/types/dtos';
import { setAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)

const API_URL = process.env.DOTNET_API_URL || 'http://localhost:5212/api';

export async function POST(req: NextRequest) {
  try {
    const body: LoginDto = await req.json();

    // 1. (Next.js Server) ยิง API ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/accounts/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      // (ถ้า Login ผิด)
      const error = await response.json();
      return NextResponse.json({ message: error || 'Invalid credentials' }, { status: response.status });
    }

    const data: AuthResponseDto = await response.json();

    // 2. (สำคัญ) เรา "ไม่" ส่ง Token กลับไปใน JSON
    // แต่เราจะ "ตั้งค่า HttpOnly Cookie"
    const responseWithCookie = NextResponse.json(data.user); // (ส่งแค่ User DTO กลับไป)
    setAuthCookies(responseWithCookie, data); // (ยัด Token 2 ตัว เข้าไปใน Cookie)

    return responseWithCookie;

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
