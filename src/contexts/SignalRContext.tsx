"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef
} from 'react';
// (FIX) เราต้อง Import 'useAuth' เพื่อเช็คว่า Login หรือยัง
import { useAuth } from '../contexts/AuthContext'; // (ปรับ Path 'context' ให้ถูก)

// --- (ส่วนที่ 1) การโหลด Script ---
// (Logic นี้ยังเหมือนเดิม)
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
  connection: any | null; // (ใช้ any เพื่อความง่าย @ts-ignore)
  isConnected: boolean;
  error: Error | null;
}

const SignalRContext = createContext<SignalRContextType | undefined>(undefined);

// --- (ส่วนที่ 3) Provider Component ---
interface SignalRProviderProps {
  children: React.ReactNode;
  hubUrl: string; // (เช่น "http://localhost:5212/hubs/chat")
}

export const SignalRProvider: React.FC<SignalRProviderProps> = ({
  children,
  hubUrl
}) => {
  const [connection, setConnection] = useState<any | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  // (FIX) ดึง 'isAuthenticated' (ว่า Login หรือยัง) จาก AuthContext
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
      // (ยิง API ไปยัง "สะพาน" ที่เราเพิ่งสร้าง)
      const response = await fetch('/api/signalr-token');
      if (!response.ok) {
        return null;
      }
      const data = await response.json();
      return data.accessToken; // (คืนค่า AccessToken)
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

    // (FIX) "ดึง" Token จาก BFF ก่อน
    const token = await fetchSignalRToken();

    if (!token) {
      console.log("No auth token, skipping SignalR connection.");
      return;
    }

    console.log("Building SignalR connection...");

    // @ts-ignore
    const newConnection = new window.signalR.HubConnectionBuilder()
      .withUrl(hubUrl, {
        // (FIX) ส่ง Token ที่ "ดึง" มาได้
        accessTokenFactory: () => token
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

    // ... (Event handlers: onreconnecting, onreconnected) ...

    try {
      await newConnection.start();
      console.log("SignalR connection established.");
      setIsConnected(true);
      setError(null);
    } catch (err) {
      console.error("Failed to start SignalR connection:", err);
      setIsConnected(false);
      setError(err as Error);
      connectionRef.current = null;
    }

  }, [hubUrl, scriptLoaded]); // (ลบ getAccessToken ออกจาก dependency)

  // Step 3: จัดการการเชื่อมต่อ
  useEffect(() => {
    // (FIX) เราจะ "เริ่ม" ต่อ SignalR
    // ต่อเมื่อ: 1. Script โหลดแล้ว
    //          2. "Login แล้ว" (isAuthenticated)
    //          3. ยังไม่ได้เชื่อมต่อ
    if (scriptLoaded && isAuthenticated && !connectionRef.current) {
      startConnection();
    }

    // (FIX) ถ้า "Logout" (isAuthenticated เป็น false)
    // ให้ "ตัด" การเชื่อมต่อ
    if (!isAuthenticated && connectionRef.current) {
      console.log("Stopping SignalR connection due to logout...");
      connectionRef.current.stop()
        .then(() => console.log("SignalR connection stopped."))
        .catch((err: any) => console.error("Error stopping connection:", err));
      connectionRef.current = null;
      setConnection(null);
      setIsConnected(false);
    }

    // (Cleanup ตอน unmount)
    return () => {
      if (connectionRef.current) {
        connectionRef.current.stop();
      }
    };
  }, [scriptLoaded, isAuthenticated, startConnection]); // (เปลี่ยน Dependency)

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
    throw new Error('useSignalR must be used within a SignalRProvider');
  }
  return context;
};
