// Path: src/app/api/register/route.ts
import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';


// (FIX) อัปเดต Path ให้ตรงกับ Sneat
import type { RegisterDto, AuthResponseDto } from '@/types/dtos';
import { setAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;


export async function POST(req: NextRequest) {
  try {
    const body: RegisterDto = await req.json();

    // 1. (Next.js Server) ยิง API ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/accounts/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.json();

      
return NextResponse.json({ message: error || 'Registration failed' }, { status: response.status });
    }

    const data: AuthResponseDto = await response.json();

    // 2. (สำคัญ) ตั้งค่า HttpOnly Cookie
    const responseWithCookie = NextResponse.json(data.user); // (ส่งแค่ User DTO กลับไป)

    setAuthCookies(responseWithCookie, data); // (ยัด Token 2 ตัว เข้าไปใน Cookie)

    return responseWithCookie;

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
