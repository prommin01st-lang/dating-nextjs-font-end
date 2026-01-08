import { NextResponse } from 'next/server';


import type { IPResponseDto } from '@/types/dtos';


export async function GET() {

    const response = await fetch('https://api.miip.my/');

    if (!response.ok) {
        return NextResponse.json({ error: 'Failed to fetch IP information' }, { status: response.status });
    }

    const rawData = await response.json();

    const data: IPResponseDto = {
        ip: rawData.ip,
        country: rawData.country,
        cc: rawData.cc
    };

    return NextResponse.json({ data });
}