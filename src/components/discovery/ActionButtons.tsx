'use client';

import { RotateCcw, X, Star, Heart, Zap } from 'lucide-react';

interface ActionButtonsProps {
    onSwipe: (direction: 'left' | 'right') => void;
    disabled?: boolean;
}

export default function ActionButtons({ onSwipe, disabled }: ActionButtonsProps) {
    return (
        <div className="flex items-center justify-center gap-6 pb-6 pt-2 w-full max-w-sm mx-auto">
            {/* Rewind (Small) */}
            <button
                className="p-3 bg-white rounded-full shadow-lg text-yellow-500 hover:scale-110 hover:bg-gray-50 transition border border-gray-200"
                disabled={disabled}
            >
                <RotateCcw size={20} fill="currentColor" className="opacity-80" />
            </button>

            {/* Nope (Large) */}
            <button
                onClick={() => onSwipe('left')}
                className="p-4 bg-white rounded-full shadow-xl text-red-500 hover:scale-110 hover:bg-gray-50 transition border border-gray-200 ring-1 ring-red-100"
                disabled={disabled}
            >
                <X size={32} strokeWidth={3} />
            </button>

            {/* Super Like (Small) */}
            <button
                className="p-3 bg-white rounded-full shadow-lg text-blue-500 hover:scale-110 hover:bg-gray-50 transition border border-gray-200"
                disabled={disabled}
            >
                <Star size={20} fill="currentColor" className="opacity-80" />
            </button>

            {/* Like (Large) */}
            <button
                onClick={() => onSwipe('right')}
                className="p-4 bg-white rounded-full shadow-xl text-green-500 hover:scale-110 hover:bg-gray-50 transition border border-gray-200 ring-1 ring-green-100"
                disabled={disabled}
            >
                <Heart size={32} fill="currentColor" strokeWidth={0} />
            </button>

            {/* Boost (Small) */}
            <button
                className="p-3 bg-white rounded-full shadow-lg text-purple-500 hover:scale-110 hover:bg-gray-50 transition border border-gray-200"
                disabled={disabled}
            >
                <Zap size={20} fill="currentColor" className="opacity-80" />
            </button>
        </div>
    );
}
