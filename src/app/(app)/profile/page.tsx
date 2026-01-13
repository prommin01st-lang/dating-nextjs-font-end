'use client';



import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Settings, Pencil, Shield, Gem, LogOut } from 'lucide-react';

import { useUserStore } from '@/store/userStore';
import api from '@/utils/api';

export default function ProfilePage() {
    const { user, logout } = useUserStore();
    const router = useRouter();

    if (!user) return null;

    const handleLogout = async () => {
        try {
            await api.post('/logout'); // Clear HttpOnly cookies
        } catch (error) {
            console.error('Logout failed', error);
        } finally {
            logout(); // Clear local store
            router.push('/login');
        }
    };

    return (
        <div className="h-full bg-slate-50 flex flex-col items-center pt-10 px-6 overflow-y-auto w-full">
            {/* Header Area */}
            <div className="relative mb-6">
                <div className="relative w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-tinder-gradientStart to-tinder-gradientEnd shadow-lg">
                    <div className="w-full h-full rounded-full overflow-hidden border-4 border-white relative bg-gray-200">
                        {user.profilePictureUrl ? (
                            <Image
                                src={user.profilePictureUrl}
                                alt={user.firstName}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex items-center justify-center w-full h-full text-4xl font-bold text-gray-400">
                                {user.firstName.charAt(0)}
                            </div>
                        )}
                    </div>
                </div>
                {/* Edit Pencil Overlay */}
                <button className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md text-gray-600 hover:text-tinder-primary transition">
                    <Pencil size={18} />
                </button>
            </div>

            {/* Name & Age */}
            <h1 className="text-2xl font-bold text-gray-800 mb-1">
                {user.firstName}, {user.dateOfBirth ? new Date().getFullYear() - new Date(user.dateOfBirth).getFullYear() : 24}
            </h1>
            <p className="text-sm text-gray-500 mb-8">{user.jobTitle || 'No job title'} {user.company && `@ ${user.company}`}</p>

            {/* Action Buttons Row */}
            <div className="flex gap-6 mb-10 w-full justify-center">
                <div className="flex flex-col items-center gap-2">
                    <button className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center text-gray-400 hover:text-tinder-primary hover:shadow-md transition">
                        <Settings size={24} />
                    </button>
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Settings</span>
                </div>

                <div className="flex flex-col items-center gap-2 relative -top-4">
                    <div className="w-16 h-16 bg-gradient-to-tr from-tinder-gradientStart to-tinder-gradientEnd rounded-full shadow-lg flex items-center justify-center text-white hover:scale-105 transition active:scale-95 cursor-pointer">
                        <Shield size={32} fill="currentColor" strokeWidth={0} className="opacity-90" />
                    </div>
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Safety</span>
                </div>

                <div className="flex flex-col items-center gap-2">
                    <button
                        onClick={() => router.push('/profile/edit')}
                        className="w-14 h-14 bg-white rounded-full shadow-sm flex items-center justify-center text-gray-400 hover:text-tinder-primary hover:shadow-md transition"
                    >
                        <Pencil size={24} />
                    </button>
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Edit Info</span>
                </div>
            </div>

            {/* Premium Banner */}
            <div className="w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-yellow-100 p-2 rounded-full text-yellow-600">
                        <Gem size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-800">Tinder Gold</h3>
                        <p className="text-xs text-gray-500">See who likes you & more!</p>
                    </div>
                </div>
                <button className="px-4 py-2 bg-gradient-to-r from-yellow-400 to-yellow-600 text-white text-sm font-bold rounded-full shadow-sm uppercase">
                    Upgrade
                </button>
            </div>

            {/* Logout Button */}
            <button
                onClick={handleLogout}
                className="mt-auto mb-8 flex items-center gap-2 px-6 py-3 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition font-medium"
            >
                <LogOut size={20} />
                Logout
            </button>
        </div>
    );
}
