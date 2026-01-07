// Path: src/app/api/messages/route.ts
// (BFF Proxy สำหรับ POST /api/messages - ส่งข้อความ)

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path 'lib' ให้ถูก)
import type { CreateMessageDto } from '@/types/dtos'; // (ปรับ Path 'types' ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;

export async function POST(req: NextRequest) {
  // 1. อ่าน AccessToken (HttpOnly Cookie)
  const { accessToken } = await getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const body: CreateMessageDto = await req.json();

    // 2. (Next.js Server) ยิง API "จริง" ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      // (เช่น 403 Forbidden ถ้าพยายามส่งเข้าห้องที่ไม่ได้อยู่)
      const errorText = await response.text();


      return NextResponse.json({ message: 'Failed to send message', detail: errorText }, { status: response.status });
    }

    // (สำเร็จ) .NET API จะตอบกลับด้วย 201 Created พร้อม MessageDto
    const data = await response.json();


    return NextResponse.json(data, { status: response.status }); // (ส่ง 201 Created กลับไป)

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
