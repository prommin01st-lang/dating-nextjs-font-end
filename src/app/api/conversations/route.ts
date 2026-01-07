// Path: src/app/api/conversations/route.ts
// (BFF Proxy สำหรับ GET /api/conversations)

import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path 'lib' ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest) {
  // 1. (Next.js Server) อ่าน AccessToken (HttpOnly Cookie)
  // (Middleware "รับประกัน" แล้วว่า Token ถูกต้อง)
  const { accessToken } = getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // 2. (Next.js Server) ยิง API "จริง" ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/conversations`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      cache: 'no-store' // (ป้องกัน Next.js Caching ข้อมูลห้องแชท)
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to fetch conversations' }, { status: response.status });
    }

    const data = await response.json();

    
return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
