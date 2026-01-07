// Path: src/app/api/conversations/[id]/messages/route.ts
// (BFF Proxy สำหรับ GET /api/conversations/{id}/messages)

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path 'lib' ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { accessToken } = getAuthCookies(req);

  const { id: conversationId } = await params;

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // 2. (Next.js Server) ยิง API "จริง" ไปหา (.NET Server)
    const response = await fetch(`${API_URL}/conversations/${conversationId}/messages`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      cache: 'no-store' // (ป้องกัน Next.js Caching ข้อความเก่า)
    });



    if (!response.ok) {
      const errorText = await response.text();


      return NextResponse.json({ message: 'Failed to fetch messages', detail: errorText }, { status: response.status });
    }

    const data = await response.json();

    return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
