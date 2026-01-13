'use client';


import { Flame } from 'lucide-react';
import { Box } from '@mui/material';

import CardStack from '@/components/discovery/CardStack';

export default function DiscoveryPage() {
    return (
        <Box className="h-full flex flex-col bg-slate-50 overflow-hidden relative">
            {/* Header - Minimalist Tinder Style - Absolute to overlap if needed, or static */}
            <header className="px-4 py-2 bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm z-30 h-[50px] absolute top-0 w-full">
                <Box className="flex items-center gap-1">
                    <Flame size={24} className="text-tinder-primary fill-tinder-primary" />
                    <h1 className="text-xl font-bold text-tinder-primary tracking-tighter">tinder</h1>
                </Box>
            </header>

            {/* Main Content Area - Full Height */}
            <main className="flex-1 flex flex-col relative w-full h-full overflow-hidden pt-[50px]">
                <CardStack />
            </main>
        </Box>
    );
}
