// นี่คือ "Proxy" (BFF) ที่รันบน Server ของ Next.js
// Path: src/app/api/login/route.ts

import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';


// (FIX) อัปเดต Path ให้ตรงกับ Sneat
import type { RefreshTokenRequestDto, AuthResponseDto } from '@/types/dtos';
import { setAuthCookies, getAuthCookies } from '@/lib/authCookies'; // (ปรับ Path ให้ถูก)


const API_URL = process.env.DOTNET_API_URL;


export async function POST(req: NextRequest) {
    try {
        const body: RefreshTokenRequestDto = {
            accessToken: '',
            refreshToken: ''
        };

        const { accessToken, refreshToken } = getAuthCookies(req);

        console.log('Refresh API: Tokens from cookies:', {
            hasAccess: !!accessToken,
            hasRefresh: !!refreshToken,
            accessLen: accessToken?.length,
            refreshLen: refreshToken?.length
        });

        body.accessToken = accessToken || '';
        body.refreshToken = refreshToken || '';

        // 1. (Next.js Server) ยิง API ไปหา (.NET Server)
        const response = await fetch(`${API_URL}/accounts/refresh`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            let errorMessage = 'Invalid credentials';

            try {
                const errorData = await response.json();

                console.log('Refresh API: Backend Error 400/500:', errorData); // Log backend error
                errorMessage = errorData.message || errorData.error || JSON.stringify(errorData);
            } catch (e) {
                const text = await response.text();

                console.log('Refresh API: Backend Error (Text):', text);
                errorMessage = text;
            }

            return NextResponse.json({ message: errorMessage }, { status: response.status });
        }

        let data: any = await response.json();

        // Check if data is wrapped in 'authResponse'
        if (data.authResponse) {
            data = data.authResponse;
        }

        const responseWithCookie = NextResponse.json(data.user); // (ส่งแค่ User DTO กลับไป)

        setAuthCookies(responseWithCookie, data as AuthResponseDto); // (ยัด Token 2 ตัว เข้าไปใน Cookie)

        return responseWithCookie;

    } catch (error) {
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
