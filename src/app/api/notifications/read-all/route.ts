// Path: src/app/api/notifications/read-all/route.ts
// (BFF Proxy สำหรับ Mark All as Read)

import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function POST(req: NextRequest) {
  const { accessToken } = getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // ยิงไปที่ .NET API: POST /api/notifications/read-all
    const response = await fetch(`${API_URL}/notifications/read-all`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to mark all as read' }, { status: response.status });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
