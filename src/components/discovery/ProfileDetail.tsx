'use client';

import { useState } from 'react';

import Image from 'next/image';

import { motion } from 'framer-motion';
import { ChevronDown, MapPin, Briefcase } from 'lucide-react';

import type { Profile } from './SwipeCard';

interface ProfileDetailProps {
    profile: Profile;
    onClose: () => void;
}

export default function ProfileDetail({ profile, onClose }: ProfileDetailProps) {
    const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

    // Ensure we have at least one photo or a placeholder
    const photos = profile.photos && profile.photos.length > 0
        ? profile.photos.map(p => p.url)
        : [profile.profilePictureUrl || ''];

    const nextPhoto = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (currentPhotoIndex < photos.length - 1) {
            setCurrentPhotoIndex(currentPhotoIndex + 1);
        }
    };

    const prevPhoto = (e: React.MouseEvent) => {
        e.stopPropagation();

        if (currentPhotoIndex > 0) {
            setCurrentPhotoIndex(currentPhotoIndex - 1);
        }
    };

    return (
        <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-white overflow-y-auto no-scrollbar"
        >
            {/* Close / Down Button */}
            <button
                onClick={onClose}
                className="absolute top-4 right-4 z-50 bg-gradient-to-tr from-tinder-gradientStart to-tinder-gradientEnd text-white p-2 rounded-full shadow-lg hover:scale-110 transition"
            >
                <ChevronDown size={28} strokeWidth={3} />
            </button>

            {/* Photo Carousel Area */}
            <div className="relative w-full h-[65vh]">
                <Image
                    src={photos[currentPhotoIndex] || 'https://loremflickr.com/800/800/abstract'}
                    alt={`Photo ${currentPhotoIndex + 1}`}
                    fill
                    className="object-cover"
                    priority
                />

                {/* Photo Navigation Overlay */}
                <div className="absolute inset-0 flex justify-between">
                    <div className="w-1/2 h-full z-10" onClick={prevPhoto} />
                    <div className="w-1/2 h-full z-10" onClick={nextPhoto} />
                </div>


                {/* Photo Indicators */}
                <div className="absolute top-2 left-2 right-2 flex gap-1 z-20">
                    {photos.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-1.5 flex-1 rounded-full backdrop-blur-sm transition-colors ${idx === currentPhotoIndex ? 'bg-white' : 'bg-white/30'}`}
                        />
                    ))}
                </div>
            </div>

            {/* Info Section */}
            <div className="px-5 py-6 -mt-6 relative bg-white rounded-t-3xl min-h-[40vh]">

                {/* Header Info */}
                <div className="flex items-baseline gap-2 mb-1">
                    <h1 className="text-3xl font-bold text-gray-800">{profile.firstName}</h1>
                    <span className="text-2xl text-gray-500 font-medium">{profile.age}</span>
                </div>

                {/* Job & Company */}
                {(profile.jobTitle || profile.company) && (
                    <div className="flex items-center gap-2 text-gray-600 mb-4 text-sm font-medium">
                        <Briefcase size={16} />
                        <span>{profile.jobTitle} {profile.company && `@ ${profile.company}`}</span>
                    </div>
                )}

                {/* Distance */}
                {profile.distanceKm !== undefined && (
                    <div className="flex items-center gap-2 text-gray-500 mb-6 text-sm">
                        <MapPin size={16} />
                        <span>{profile.distanceKm} km away</span>
                    </div>
                )}


                <hr className="border-gray-100 my-4" />

                {/* About Me */}
                {profile.introduction && (
                    <div className="mb-6">
                        <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider mb-2">About Me</h3>
                        <p className="text-gray-700 leading-relaxed text-base">
                            {profile.introduction}
                        </p>
                    </div>
                )}

                {/* Interests (Mock for now, can be added to Profile later) */}
                <div className="mb-6">
                    <h3 className="text-gray-400 font-bold uppercase text-xs tracking-wider mb-2">Interests</h3>
                    <div className="flex flex-wrap gap-2">
                        {['Travel', 'Photography', 'Music', 'Foodie', 'Gym'].map(tag => (
                            <span key={tag} className="px-3 py-1 border border-gray-300 rounded-full text-sm text-gray-600 font-medium">
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Report Button */}
                <div className="mt-8 flex justify-center pb-8 opacity-50 hover:opacity-100 transition">
                    <button className="text-gray-400 font-medium text-sm border-b border-gray-300 pb-0.5">
                        Report {profile.firstName}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
