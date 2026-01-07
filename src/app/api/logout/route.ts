// Path: src/app/api/logout/route.ts
import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies, clearAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)

const API_URL = process.env.DOTNET_API_URL;


export async function POST(req: NextRequest) {
  // 1. อ่าน AccessToken (HttpOnly Cookie)
  const { accessToken } = getAuthCookies(req);

  if (accessToken) {
    try {
      // 2. (Next.js Server) ยิง API "Revoke" ไปหา (.NET Server)
      await fetch(`${API_URL}/accounts/revoke`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        },
      });
    } catch (error) {
      console.error('Failed to revoke token on .NET API, but logging out anyway.', error);
    }
  }

  // 3. (สำคัญ) "ลบ" HttpOnly Cookies
  const response = NextResponse.json({ message: 'Logged out' });

  clearAuthCookies(response);

  return response;
}
