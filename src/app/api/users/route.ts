// Path: src/app/api/users/route.ts
// (BFF Proxy ใหม่ สำหรับ GET /api/users)

import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path)

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest) {
  const { accessToken } = getAuthCookies(req);

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    // (ยิง API "จริง" (UsersController) ไปหา .NET)
    const response = await fetch(`${API_URL}/users`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to fetch users' }, { status: response.status });
    }

    const data = await response.json();

    
return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
