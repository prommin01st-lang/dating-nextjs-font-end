// Path: src/app/api/swipes/route.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function POST(req: NextRequest) {
    const { accessToken } = getAuthCookies(req);

    if (!accessToken) {
        return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    try {
        const body = await req.json();

        // Bruno: POST /api/swipes
        const response = await fetch(`${API_URL}/swipes`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            // If conflict (already swiped) or other error
            return NextResponse.json({ message: 'Swipe failed' }, { status: response.status });
        }

        // Usually 201 Created or 200 OK
        // Match engine might return match result? Assuming void or MatchDto
        // If body is empty, return simple success
        const contentType = response.headers.get("content-type");

        if (contentType && contentType.indexOf("application/json") !== -1) {
            const data = await response.json();

            return NextResponse.json(data);
        } else {
            return NextResponse.json({ success: true });
        }

    } catch (error) {
        console.error('BFF Swipe Error:', error);

        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
