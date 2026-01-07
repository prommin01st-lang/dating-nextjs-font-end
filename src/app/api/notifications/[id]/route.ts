import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { accessToken } = getAuthCookies(req);
  const { id: notificationId } = await params;

  if (!accessToken) {
    return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
  }

  try {
    const response = await fetch(`${API_URL}/notifications/${notificationId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      return NextResponse.json({ message: 'Failed to delete' }, { status: response.status });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
