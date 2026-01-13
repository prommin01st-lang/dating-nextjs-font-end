// Path: src/app/api/users/discovery/route.ts
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

import { getAuthCookies } from '@/lib/authCookies';

const API_URL = process.env.DOTNET_API_URL;

export async function GET(req: NextRequest) {
    const { accessToken } = getAuthCookies(req);

    if (!accessToken) {
        return NextResponse.json({ message: 'Not authenticated' }, { status: 401 });
    }

    try {
        const searchParams = req.nextUrl.searchParams;
        const queryString = searchParams.toString();

        // Determine correctness of endpoint from Bruno: GET /api/users/discovery
        const backendUrl = `${API_URL}/users/discovery${queryString ? `?${queryString}` : ''}`;

        const response = await fetch(backendUrl, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
            },
            cache: 'no-store'
        });

        if (!response.ok) {
            // Pass through error status
            return NextResponse.json({ message: 'Failed to fetch discovery profiles' }, { status: response.status });
        }

        const data = await response.json();

        return NextResponse.json(data);

    } catch (error) {
        console.error('BFF Discovery Error:', error);

        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
