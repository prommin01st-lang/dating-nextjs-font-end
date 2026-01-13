import axios from 'axios';

import { useUserStore } from '@/store/userStore';

// Create Axios instance
// Pointing to Next.js API Routes (BFF)
const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response Interceptor
api.interceptors.response.use(
    (response) => response,
    async (error) => {

        // Handle 401 Unauthorized
        if (error.response?.status === 401) {
            // If 401, it means Cookie is missing or invalid on Server side.
            // We should log the user out on client side and redirect.
            const { logout } = useUserStore.getState();

            logout();

            // Optional: Redirect to login
            if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
                window.location.href = '/login';
            }
        }

        return Promise.reject(error);
    }
);

export default api;
