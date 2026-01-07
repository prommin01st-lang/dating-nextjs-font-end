// Path: src/app/api/signalr-token/route.ts
// (นี่คือ "สะพาน" ที่ปลอดภัยสำหรับ SignalR)

import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path 'lib' ให้ถูก)

export async function GET(req: NextRequest) {
  // 1. (Next.js Server) อ่าน AccessToken (HttpOnly Cookie)
  const { accessToken } = getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  // 2. (Next.js Server) ส่ง Token กลับไปให้ Client (JavaScript)
  // (นี่ปลอดภัย เพราะ Endpoint นี้ถูกป้องกันโดย Cookie อยู่แล้ว)
  return NextResponse.json({ accessToken: accessToken });
}
