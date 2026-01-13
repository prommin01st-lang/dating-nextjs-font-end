'use client';

import { useEffect, useState } from 'react';

import { AnimatePresence } from 'framer-motion';
import { Loader2, RefreshCw } from 'lucide-react';

import api from '@/utils/api';

import SwipeCard from './SwipeCard';
import type { Profile } from './SwipeCard';

import ActionButtons from './ActionButtons';

import ProfileDetail from './ProfileDetail';

export default function CardStack() {
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

    const fetchProfiles = async () => {
        // ... (fetch logic same)
        setLoading(true);
        setError('');

        try {
            const response = await api.get('/users/discovery');

            setProfiles(response.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load profiles');
        } finally {
            setLoading(false);
        }
    };

    // ... (UseEffect same)
    useEffect(() => {
        fetchProfiles();
    }, []);

    const handleSwipe = async (direction: 'left' | 'right') => {
        // ... (swipe logic same)
        if (profiles.length === 0) return;

        const currentProfile = profiles[profiles.length - 1]; // Top card
        const isLike = direction === 'right';

        // Optimistic UI update: Remove card immediately
        setProfiles((prev) => prev.slice(0, -1));

        try {
            await api.post('/swipes', {
                targetUserId: currentProfile.id,
                isLike,
            });

            if (profiles.length <= 3) {
                if (profiles.length === 1) {
                    // fetchProfiles();
                }
            }

        } catch (err) {
            console.error('Failed to record swipe', err);
        }
    };

    // ... (Loading/Error same)
    if (loading && profiles.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full">
                <Loader2 className="animate-spin h-10 w-10 text-tinder-primary mb-4" />
                <div className="relative w-16 h-16 rounded-full overflow-hidden">
                    <div className="absolute inset-0 bg-gray-200 animate-pulse" />
                </div>
            </div>
        );
    }

    if (error && profiles.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full text-center px-4">
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                    onClick={fetchProfiles}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-tinder-gradientStart to-tinder-gradientEnd text-white rounded-full shadow-lg font-medium hover:scale-105 transition"
                >
                    <RefreshCw size={18} /> Retry
                </button>
            </div>
        );
    }

    if (profiles.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full w-full text-center px-6">
                <div className="bg-gray-50 p-6 rounded-full mb-6 relative">
                    <div className="absolute inset-0 rounded-full border-4 border-tinder-primary opacity-20 animate-ping" />
                    <RefreshCw size={40} className="text-gray-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">There&apos;s no one new around you.</h3>
                <p className="text-gray-500 mb-8 max-w-xs">You&apos;ve seen everyone nearby. check back later!</p>
                <button
                    onClick={fetchProfiles}
                    className="px-8 py-3 bg-white border border-gray-200 text-tinder-primary font-bold rounded-full hover:bg-gray-50 transition shadow-sm uppercase tracking-wide"
                >
                    Refresh Discovery
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full w-full max-w-md mx-auto relative pt-4 pb-4">
            {/* Card Area - Takes remaining space */}
            <div className="flex-1 relative w-full px-2 mb-4">
                <AnimatePresence>
                    {profiles.map((profile, index) => {
                        const isFront = index === profiles.length - 1;

                        return (
                            <SwipeCard
                                key={profile.id}
                                profile={profile}
                                onSwipe={handleSwipe}
                                isFront={isFront}
                                onDetail={() => setSelectedProfile(profile)}
                            />
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* Actions Area - Fixed at bottom */}
            <div className="px-4 pb-2 z-20 shrink-0">
                <ActionButtons onSwipe={handleSwipe} />
            </div>

            {/* Detailed View Overlay */}
            <AnimatePresence>
                {selectedProfile && (
                    <ProfileDetail
                        profile={selectedProfile}
                        onClose={() => setSelectedProfile(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
