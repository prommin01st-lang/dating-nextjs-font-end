// Path: src/app/api/notifications/[id]/read/route.ts
// (BFF Proxy สำหรับ Mark as Read รายการเดียว)

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { accessToken } = getAuthCookies(req);

  // ใน Next.js 13+ App Router บางเวอร์ชัน params อาจต้อง await แต่ใน route handler ปกติมักจะเป็น object เลย
  // แต่เพื่อความชัวร์และรองรับ Next.js เวอร์ชันใหม่ๆ ที่ params เป็น Promise
  // เราจะใช้ destructuring แบบปกติก่อน ถ้ามี error ค่อยปรับ
  const { id: notificationId } = await params;

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // ยิงไปที่ .NET API: POST /api/notifications/{id}/read
    const response = await fetch(`${API_URL}/notifications/${notificationId}/read`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to mark as read' }, { status: response.status });
    }

    console.log('Marked notification as read:', response);

    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
