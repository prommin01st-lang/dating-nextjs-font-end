// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

// Type Imports
import type { ChildrenType } from '@core/types'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'
import { AuthProvider } from '@/contexts/AuthContext'
import { SignalRProvider } from '@/contexts/SignalRContext'

export const metadata = {
  title: 'Sneat - MUI Next.js Admin Dashboard Template',
  description:
    'Sneat - MUI Next.js Admin Dashboard Template - is the most developer friendly & highly customizable Admin Dashboard Template based on MUI v5.'
}

const RootLayout = async (props: ChildrenType) => {
  const { children } = props

  // (FIX) เพิ่ม `/` ระหว่าง URL และ Path
  // และใช้ Path ที่ถูกต้องตามที่คุณระบุคือ `/hubs/chathub`
  const hubUrl = `${process.env.NEXT_PUBLIC_DOTNET_API_URL}/hubs/chat`;

  // Vars

  const systemMode = await getSystemMode()
  const direction = 'ltr'

  return (
    <html id='__next' lang='en' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <AuthProvider>
          <SignalRProvider hubUrl={hubUrl}> {/* Pass the full, correct URL */}
            {children}
          </SignalRProvider>
        </AuthProvider>
        <ToastContainer />
      </body>
    </html>
  )
}

export default RootLayout
