import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('accessToken')?.value;

        if (!accessToken) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const response = await axios.post(
            `${process.env.DOTNET_API_URL}/users/photos`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            }
        );

        return NextResponse.json(response.data);
    } catch (error: any) {
        console.error('Error uploading photo:', error.response?.data || error.message);
        return NextResponse.json(
            { message: error.response?.data?.message || 'Failed to upload photo' },
            { status: error.response?.status || 500 }
        );
    }
}
