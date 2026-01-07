// นี่คือ "Proxy" (BFF) ที่รันบน Server ของ Next.js
// Path: src/app/api/login/route.ts

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';


// (FIX) อัปเดต Path ให้ตรงกับ Sneat
import type { LoginDto, AuthResponseDto } from '@/types/dtos';
import { setAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;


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
      const errorData = await response.json();
      let messages: string[] = [];

      // Handle ASP.NET Core Validation Errors (Problem Details) or Custom Array Format
      if (errorData.errors) {
        if (Array.isArray(errorData.errors)) {
          // Format: [{ field: "Email", error: "Required" }]
          messages = errorData.errors.map((e: any) => e.error || e.message).filter(Boolean);
        } else {
          // Format: { Email: ["Required"] } (Problem Details)
          messages = Object.values(errorData.errors).flat() as string[];
        }
      }

      // Check for single message fields if no array errors found, or add them if distinct? 
      // Usually if 'errors' exist, 'message' might be generic like "Validation failed".
      // If messages is empty, look for singular specific messages.
      if (messages.length === 0) {
        const singleMsg = errorData.message || errorData.error || errorData.title;

        if (singleMsg) {
          messages.push(singleMsg);
        }
      }

      // Fallback
      if (messages.length === 0) {
        messages.push(JSON.stringify(errorData));
      }

      return NextResponse.json({ messages }, { status: response.status });
    }

    let data: any = await response.json();

    // Check if data is wrapped in 'authResponse' (e.g. from .NET wrapper)
    if (data.authResponse) {
      data = data.authResponse;
    }

    // 2. (สำคัญ) เรา "ไม่" ส่ง Token กลับไปใน JSON
    // แต่เราจะ "ตั้งค่า HttpOnly Cookie"
    const responseWithCookie = NextResponse.json(data.user); // (ส่งแค่ User DTO กลับไป)

    setAuthCookies(responseWithCookie, data as AuthResponseDto); // (ยัด Token 2 ตัว เข้าไปใน Cookie)

    return responseWithCookie;

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
