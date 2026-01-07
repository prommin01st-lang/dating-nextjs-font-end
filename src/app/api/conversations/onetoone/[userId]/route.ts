// Path: src/app/api/conversations/onetoone/[userId]/route.ts
// (BFF Proxy ใหม่ สำหรับ POST /api/conversations/onetoone/{otherUserId})

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path)

const API_URL = process.env.DOTNET_API_URL;

// (เราต้องใช้ { params } เพื่อดึง [userId] จาก URL)
export async function POST(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const { accessToken } = getAuthCookies(req);
  const { userId: otherUserId } = await params; // (ดึง ID คู่สนทนา)

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // (ยิง API "จริง" (ConversationsController) ไปหา .NET)
    const response = await fetch(`${API_URL}/conversations/onetoone/${otherUserId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      const error = await response.json();


      return NextResponse.json({ message: 'Failed to create conversation', detail: error }, { status: response.status });
    }

    const data = await response.json(); // (รับ ConversationDto)


    return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
