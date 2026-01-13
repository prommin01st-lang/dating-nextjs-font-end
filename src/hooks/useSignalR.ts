'use client';

import { useEffect, useState, useRef } from 'react';

import * as signalR from '@microsoft/signalr';

import { useUserStore } from '@/store/userStore';

interface UseSignalROptions {
    onMessageReceived?: (message: any) => void;
    onMatchReceived?: (match: any) => void;
}

export const useSignalR = ({ onMessageReceived, onMatchReceived }: UseSignalROptions = {}) => {
    const { user } = useUserStore();
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
    const connectionRef = useRef<signalR.HubConnection | null>(null);

    useEffect(() => {
        if (!user) return;

        const connect = async () => {
            // Avoid creating multiple connections
            if (connectionRef.current?.state === signalR.HubConnectionState.Connected) return;

            const newConnection = new signalR.HubConnectionBuilder()
                .withUrl('/api/hubs/chat', { // We will proxy this via Next.js middleware or direct URL if CORS allowed
                    // Actually, usually we connect directly to backend URL for SignalR to avoid NextJS proxy issues with websockets 
                    // OR use a specific BFF route that redirects. 
                    // For simplicity/standard usage: connect to Backend URL directly if CORS allows.
                    // But we have a BFF architecture with HttpOnly cookies. 
                    // SignalR client cannot access HttpOnly cookies for the handshake if it's cross-domain unless credentials included.
                    // Alternative: BFF endpoint returns a specialized negotiation or we rely on the access token being passed?

                    // Typically in BFF: 
                    // 1. Client requests a "negotiate" or "token" from BFF.
                    // 2. BFF gets token from backend and returns it.
                    // 3. Client connects to backend using that token.

                    // Let's assume we use an access token factory.
                    accessTokenFactory: async () => {
                        // We need an endpoint to get the access token for SignalR since we can't read the HttpOnly cookie here.
                        // Or we use a proxy `/api/signalr`?
                        // Let's try fetching a short-lived token from BFF?
                        // Or if the backend allows cookie-based auth for SignalR.

                        // For now, let's assume we might need a BFF endpoint to get the token 
                        // OR we rely on the fact that if we proxy through NextJS, cookies are sent automatically?
                        // WebSockets don't always behave well with NextJS API routes proxying.

                        // Let's try to fetch a token from a dedicated BFF endpoint `GET /api/auth/token`?
                        // Or just return null and hope cookie works if same domain? (But we are on different ports).

                        const res = await fetch('/api/signalr-token');

                        if (res.ok) {
                            const data = await res.json();

                            return data.accessToken;
                        }

                        return '';
                    }
                })
                .withUrl(`${process.env.NEXT_PUBLIC_DOTNET_API_URL}/hubs/chat`, {
                    // Use direct backend URL for Hub, but provide token via factory
                    withCredentials: true
                })
                .withAutomaticReconnect()
                .build();

            newConnection.on('ReceiveMessage', (message) => {
                console.log('SignalR Message:', message);
                onMessageReceived?.(message);
            });

            newConnection.on('ReceiveMatch', (match) => {
                console.log('SignalR Match:', match);
                onMatchReceived?.(match);
            });

            try {
                await newConnection.start();
                console.log('SignalR Connected');
                setConnection(newConnection);
                connectionRef.current = newConnection;
            } catch (err) {
                console.error('SignalR Connection Error:', err);
            }
        };

        connect();

        return () => {
            if (connectionRef.current) {
                connectionRef.current.stop();
            }
        };
    }, [user, onMessageReceived, onMatchReceived]);

    return { connection };
};
