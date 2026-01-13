import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const id = (await params).id;
        const formData = await request.formData(); // Backend expects newIndex in form data
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('accessToken')?.value;

        if (!accessToken) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const response = await axios.put(
            `${process.env.DOTNET_API_URL}/users/photos/${id}/move`,
            formData,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            }
        );

        return NextResponse.json(response.data);

    } catch (error: any) {
        console.error('Error moving photo:', error.response?.data || error.message);
        return NextResponse.json(
            { message: error.response?.data?.message || 'Failed to move photo' },
            { status: error.response?.status || 500 }
        );
    }
}
