import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import axios from 'axios';

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const id = (await params).id;
        const cookieStore = await cookies();
        const accessToken = cookieStore.get('accessToken')?.value;

        if (!accessToken) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await axios.delete(
            `${process.env.DOTNET_API_URL}/users/photos/${id}`,
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                },
            }
        );

        // 204 No Content
        return new NextResponse(null, { status: 204 });

    } catch (error: any) {
        console.error('Error deleting photo:', error.response?.data || error.message);
        return NextResponse.json(
            { message: error.response?.data?.message || 'Failed to delete photo' },
            { status: error.response?.status || 500 }
        );
    }
}
