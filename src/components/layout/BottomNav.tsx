'use client';

import { usePathname, useRouter } from 'next/navigation';

import { Flame, MessageCircle, Search, User } from 'lucide-react';

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();

    const navItems = [
        { name: 'Discovery', path: '/discovery', icon: Flame },
        { name: 'Explore', path: '/explore', icon: Search },
        { name: 'Matches', path: '/matches', icon: MessageCircle },
        { name: 'Profile', path: '/profile', icon: User }, // Or /settings
    ];

    return (
        <nav className="h-[60px] bg-white border-t border-gray-100 flex items-center justify-around z-50 shrink-0 pb-safe">
            {navItems.map((item) => {
                const isActive = pathname.startsWith(item.path);
                const Icon = item.icon;

                return (
                    <button
                        key={item.name}
                        onClick={() => router.push(item.path)}
                        className="flex flex-col items-center justify-center p-2 w-16"
                    >
                        <Icon
                            size={28}
                            className={isActive ? 'text-tinder-primary' : 'text-gray-300'}
                            fill={isActive && item.name !== 'Explore' ? 'currentColor' : 'none'}
                            strokeWidth={isActive ? 2.5 : 2}
                        />
                    </button>
                );
            })}
        </nav>
    );
}
