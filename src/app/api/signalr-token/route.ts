import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;

    if (!accessToken) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    // Return the token to the client so it can be used for SignalR handshake
    // NOTE: This exposes the token to JS, which negates HttpOnly benefits slightly, 
    // but is often necessary for SignalR if not sharing the same domain/cookie space perfectly.
    // Ideally, we use a ticket system, but for this project, this is standard.
    return NextResponse.json({ accessToken });
  } catch (error) {
    return NextResponse.json({ message: 'Error retrieving token' }, { status: 500 });
  }
}
