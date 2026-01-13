import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

export async function PUT(request: NextRequest) {
    try {
        const formData = await request.formData();
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('accessToken')?.value;

        if (!accessToken) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const response = await axios.put(
            `${process.env.DOTNET_API_URL}/users/profile`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    // Axios automatically sets Content-Type to multipart/form-data for FormData
                },
            }
        );

        return NextResponse.json(response.data);
    } catch (error: any) {
        console.error('Error updating profile:', error.response?.data || error.message);
        return NextResponse.json(
            { message: error.response?.data?.message || 'Failed to update profile' },
            { status: error.response?.status || 500 }
        );
    }
}
