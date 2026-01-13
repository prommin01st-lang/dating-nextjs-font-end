import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { UserDto } from '@/types/dtos';

interface UserState {
    user: UserDto | null;
    isAuthenticated: boolean;

    // Actions
    setUser: (user: UserDto) => void;
    logout: () => void;
}

export const useUserStore = create<UserState>()(
    persist(
        (set) => ({
            user: null,
            isAuthenticated: false,

            setUser: (user) => set({ user, isAuthenticated: !!user }),

            logout: () => {
                // Optionally call BFF logout endpoint here if needed, 
                // but store just clears local state.
                set({ user: null, isAuthenticated: false });
            },
        }),
        {
            name: 'user-storage',
        }
    )
);
