"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef
} from 'react';

import { useAuth } from './AuthContext';

// --- (ส่วนที่ 1) การโหลด Script ---
const loadSignalRScript = (callback: () => void) => {
  if (document.getElementById('signalr-script')) {
    callback();

    return;
  }

  const script = document.createElement('script');

  script.id = 'signalr-script';
  script.src = "https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/8.0.0/signalr.min.js";
  script.async = true;
  script.onload = callback;
  document.body.appendChild(script);
};

// --- (ส่วนที่ 2) Context Type ---
interface SignalRContextType {
  connection: any | null;
  isConnected: boolean;
  error: Error | null;
}

const SignalRContext = createContext<SignalRContextType | undefined>(undefined);

// --- (ส่วนที่ 3) Provider Component ---
interface SignalRProviderProps {
  children: React.ReactNode;
  hubUrl: string;
}

export const SignalRProvider: React.FC<SignalRProviderProps> = ({
  children,
  hubUrl
}) => {
  const [connection, setConnection] = useState<any | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const { isAuthenticated } = useAuth();

  const connectionRef = useRef<any | null>(null);

  // Step 1: โหลด Script
  useEffect(() => {
    loadSignalRScript(() => {
      setScriptLoaded(true);
    });
  }, []);

  // (FIX) Function สำหรับ "ดึง Token" จาก BFF
  const fetchSignalRToken = async (): Promise<string | null> => {
    try {
      const response = await fetch('/api/signalr-token');

      if (!response.ok) {
        console.error("Failed to fetch SignalR token, status:", response.status);

        return null;
      }

      const data = await response.json();


      return data.accessToken;
    } catch (error) {
      console.error("Failed to fetch SignalR token:", error);

      return null;
    }
  };

  // Step 2: สร้างและเริ่ม Connection
  const startConnection = useCallback(async () => {
    // @ts-ignore
    if (!scriptLoaded || !window.signalR) {
      console.log("SignalR script not loaded yet.");

      return;
    }

    if (connectionRef.current) {
      console.log("Connection already exists.");

      return;
    }

    // @ts-ignore
    const newConnection = new window.signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        // (!!! FIX !!!) ให้ accessTokenFactory เรียกใช้ฟังก์ชัน fetchSignalRToken
        // ทุกครั้งที่ SignalR ต้องการ Token (เช่น ตอนเชื่อมต่อ หรือ Reconnect)
        // วิธีนี้ทำให้ SignalR ได้ Token "ตัวใหม่ล่าสุด" เสมอ
        accessTokenFactory: () => fetchSignalRToken()
      })

      // @ts-ignore
      .withAutomaticReconnect()

      // @ts-ignore
      .configureLogging(window.signalR.LogLevel.Information)
      .build();

    connectionRef.current = newConnection;
    setConnection(newConnection);

    newConnection.onclose((err: any) => {
      console.log("SignalR connection closed.", err);
      setIsConnected(false);
      setError(err || null);
    });

    try {
      await newConnection.start();
      console.log("SignalR connection established.");

      // (FIX) Add Global Listener to prevent "No client method found" warning
      // and to handle global notifications/badges if needed.
      newConnection.on('receivemessage', (data: any) => {
        console.log("SignalR Global 'receivemessage' received:", data);
      });

      setIsConnected(true);
      setError(null);
    } catch (err) {
      console.error("Failed to start SignalR connection:", err);
      setIsConnected(false);
      setError(err as Error);
      connectionRef.current = null;
    }

  }, [hubUrl, scriptLoaded]);

  // Step 3: จัดการการเชื่อมต่อ
  useEffect(() => {
    if (scriptLoaded && isAuthenticated && !connectionRef.current) {
      startConnection();
    }

    if (!isAuthenticated && connectionRef.current) {
      console.log("Stopping SignalR connection due to logout...");
      connectionRef.current.stop()
        .then(() => console.log("SignalR connection stopped."))
        .catch((err: any) => console.error("Error stopping connection:", err));
      connectionRef.current = null;
      setConnection(null);
      setIsConnected(false);
    }

    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop();
      }
    };
  }, [scriptLoaded, isAuthenticated, startConnection]);

  return (
    <SignalRContext.Provider value={{ connection, isConnected, error }}>
      {children}
    </SignalRContext.Provider>
  );
};

// --- (ส่วนที่ 4) Hook ---
export const useSignalR = () => {
  const context = useContext(SignalRContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }


  return context;
};
