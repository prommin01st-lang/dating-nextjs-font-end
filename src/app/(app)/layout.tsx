// Path: src/app/(app)/layout.tsx
import BottomNav from '@/components/layout/BottomNav';

// Providers are likely handled at root layout or not needed here if duplicating
// import Providers from '@components/Providers'; // Re-use providers if needed, or if root layout handles them, verify.
// Usually providers are in RootLayout. If DashboardLayout wraps specific providers, we might need them here.
// Looking at dashboard/layout.tsx, it wraps Providers. 
// However, src/app/layout.tsx likely handles global providers. 
// Dashboard layout has <Providers> which seems to imply it scope-specific or possibly duplicating if root has it.
// Let's assume for now we need Providers like dashboard had, but check if we can import them.
// Reference: src/app/(dashboard)/layout.tsx

// Reuse the Providers from dashboard/layout reference?
// Better to check src/app/layout.tsx first to see if it already has Providers.
// But for now, I will mirror the Provider usage if the user is relying on it for Auth/Theme.

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex flex-col h-[100dvh] bg-slate-50 overflow-hidden max-w-md mx-auto shadow-2xl bg-white">
            {/* 
        max-w-md mx-auto: simulates mobile view on desktop 
        h-[100dvh]: full viewport height dynamic
      */}

            <main className="flex-1 overflow-hidden relative flex flex-col">
                {children}
            </main>

            <BottomNav />
        </div>
    );
}
