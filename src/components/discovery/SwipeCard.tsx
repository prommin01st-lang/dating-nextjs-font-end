'use client';

import { useState } from 'react';

import Image from 'next/image';

import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { PanInfo } from 'framer-motion';
import { Briefcase, MapPin } from 'lucide-react';

// Define the shape of a User/Profile based on usage
export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  introduction?: string;
  distanceKm?: number;
  photos?: { url: string; isMain: boolean }[];
  city?: string;
  country?: string;
  jobTitle?: string;
  company?: string;
  profilePictureUrl?: string;
}

interface SwipeCardProps {
  profile: Profile;
  onSwipe: (direction: 'left' | 'right') => void;
  isFront: boolean; // Only the front card needs drag listeners
  onDetail?: () => void;
}

export default function SwipeCard({ profile, onSwipe, isFront, onDetail }: SwipeCardProps) {
  const [exitX, setExitX] = useState<number | null>(null);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -150, 0, 150, 200], [0.5, 1, 1, 1, 0.5]);

  // Transform colors/opacity for overlay indicators
  const likeOpacity = useTransform(x, [10, 100], [0, 1]);
  const nopeOpacity = useTransform(x, [-10, -100], [0, 1]);

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 100;

    if (info.offset.x > threshold) {
      setExitX(1000); // Fly off screen right
      onSwipe('right');
    } else if (info.offset.x < -threshold) {
      setExitX(-1000); // Fly off screen left
      onSwipe('left');
    }
  };

  const variants = {
    initial: { scale: 0.95, y: 10, opacity: 0.5 },
    animate: { scale: 1, y: 0, opacity: 1 },
    exit: (customExitX: number) => ({
      x: customExitX,
      opacity: 0,
      scale: 0.5,
      transition: { duration: 0.2 },
    }),
  };

  // Determine main photo

  const mainPhotoUrl = profile.photos && profile.photos.length > 0
    ? profile.photos[0].url // Simply take the first one or find isMain
    : null;

  return (
    <motion.div
      style={{
        x,
        rotate,
        opacity: isFront ? 1 : opacity,
        zIndex: isFront ? 10 : 0,
        position: 'absolute',
        width: '100%',
        height: '100%',
        maxWidth: '100%', // Full width container usually
        cursor: isFront ? 'grab' : 'default',
        touchAction: 'none', // Prevent scrolling while dragging
      }}
      variants={variants}
      initial={isFront ? 'animate' : 'initial'}
      animate="animate"
      exit="exit"
      custom={exitX}
      drag={isFront ? 'x' : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
      whileTap={{ cursor: 'grabbing' }}
      className="absolute top-0 left-0 w-full h-full bg-white rounded-3xl shadow-xl overflow-hidden cursor-grab active:cursor-grabbing border border-gray-200"
    >
      {/* Full Image Background */}
      <div className="relative w-full h-full">
        {/* Click on content to open detail if isFront */}
        <div
          className="absolute inset-0 z-0"
          onClick={() => isFront && onDetail && onDetail()}
        />

        {mainPhotoUrl ? (
          <Image
            src={mainPhotoUrl}
            alt={profile.firstName}
            fill
            className="object-cover pointer-events-none select-none"
            priority={isFront}
            draggable={false}
          />
        ) : (
          <div className="w-full h-full bg-gray-300 flex items-center justify-center">
            <Briefcase className="text-gray-400 w-20 h-20 opacity-50" />
          </div>
        )}

        {/* ... Gradients & Overlays (Unchanged) */}

        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent via-black/40 to-black/80 pointer-events-none" />

        {/* Like/Nope Overlays */}
        {isFront && (
          <>
            <motion.div
              style={{ opacity: likeOpacity }}
              className="absolute top-8 left-6 -rotate-12 z-20 pointer-events-none"
            >
              <div className="border-4 border-green-500 text-green-500 font-extrabold text-4xl px-4 py-1 rounded-lg uppercase tracking-wider bg-black/20 backdrop-blur-sm shadow-sm">
                LIKE
              </div>
            </motion.div>
            <motion.div
              style={{ opacity: nopeOpacity }}
              className="absolute top-8 right-6 rotate-12 z-20 pointer-events-none"
            >
              <div className="border-4 border-red-500 text-red-500 font-extrabold text-4xl px-4 py-1 rounded-lg uppercase tracking-wider bg-black/20 backdrop-blur-sm shadow-sm">
                NOPE
              </div>
            </motion.div>
          </>
        )}

        {/* Profile Info - Tinder Style */}
        <div className="absolute bottom-6 left-5 right-5 text-white z-10 pointer-events-none select-none">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-baseline gap-3">
              <h2 className="text-4xl font-bold tracking-tight shadow-black drop-shadow-md">{profile.firstName}</h2>
              <span className="text-2xl font-normal opacity-90">{profile.age}</span>
            </div>
            {/* Info Button - The "Up" Mark */}
            <button
              onClick={(e) => { e.stopPropagation(); onDetail && onDetail(); }}
              className="p-1 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md transition pointer-events-auto"
            >
              <div className="w-6 h-6 flex items-center justify-center border-2 border-white rounded-full">
                <span className="text-white font-bold text-xs">i</span>
              </div>
            </button>
          </div>

          <div className="flex flex-col gap-1 text-sm font-medium opacity-95">
            {profile.jobTitle && (
              <div className="flex items-center gap-2 drop-shadow-sm">
                <Briefcase size={16} strokeWidth={2.5} />
                <span>{profile.jobTitle} {profile.company && `@ ${profile.company}`}</span>
              </div>
            )}

            {/* ... rest of info */}
            {profile.distanceKm !== undefined && (
              <div className="flex items-center gap-2 drop-shadow-sm">
                <MapPin size={16} strokeWidth={2.5} />
                <span>{profile.distanceKm} km away</span>
              </div>
            )}
          </div>

          {profile.introduction && (
            <p className="text-sm mt-3 line-clamp-2 opacity-80 leading-snug drop-shadow-sm">
              {profile.introduction}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
