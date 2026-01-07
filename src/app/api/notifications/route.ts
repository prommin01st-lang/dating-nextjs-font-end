import type { NextRequest} from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest) {
  const { accessToken } = getAuthCookies(req);
  const { searchParams } = new URL(req.url);
  const page = searchParams.get('page') || '1';
  const pageSize = searchParams.get('pageSize') || '5';

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_URL}/notifications?page=${page}&pageSize=${pageSize}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      },
      cache: 'no-store'
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to fetch notifications' }, { status: response.status });
    }

    const data = await response.json();

    
return NextResponse.json(data);

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
