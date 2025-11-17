'use client'

// (นี่คือ "ตัวอย่าง" ของไฟล์ Register (จาก Sneat)
// ที่เชื่อมต่อกับ AuthContext (BFF) ของเราแล้ว)

// React Imports
import { useState, FormEvent } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Checkbox from '@mui/material/Checkbox'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'
import Divider from '@mui/material/Divider'
import { styled, useTheme } from '@mui/material/styles'

// Third-Party Imports
import classnames from 'classnames'

// Component Imports
import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import CustomTextField from '@core/components/mui/TextField'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
// (!!!) 1. Import 'useAuth' (Path นี้ต้องตรงกับ AuthContext ของคุณ)
import { useAuth } from '@/contexts/AuthContext'
// (!!!) 2. Import 'RegisterDto' (Path นี้ต้องตรงกับ dtos ของคุณ)
import { RegisterDto } from '@/types/dtos'

// (Styled Components... เหมือนกับหน้า Login)
const RegisterIllustration = styled('img')(({ theme }) => ({
  zIndex: 2,
  blockSize: 'auto',
  maxBlockSize: 680,
  maxInlineSize: '100%',
  margin: theme.spacing(12),
  [theme.breakpoints.down(1536)]: {
    maxBlockSize: 550
  },
  [theme.breakpoints.down('lg')]: {
    maxBlockSize: 450
  }
}))

const RegisterV2 = () => {
  // (!!!) 3. สร้าง State สำหรับ Form
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Hooks
  const router = useRouter()
  const { settings } = useSettings()
  const theme = useTheme()
  const auth = useAuth() // (เรียกใช้ Auth Context)

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  // (!!!) 4. สร้าง HandleSubmit
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const registerData: RegisterDto = { email, password, firstName, lastName }

    try {
      // (เรียก auth.register() จาก AuthContext)
      // (AuthContext จะเรียก /api/register (BFF) -> .NET API)
      await auth.register(registerData)

      // (AuthContext (handleRegister) จะ Redirect ไปหน้า '/' ให้อัตโนมัติ)

    } catch (err: any) {
      console.error(err)
      if (err.message) {
        // (เช่น "Email address is already in use.")
        setError(err.message)
      } else {
        setError('An unknown error occurred during registration.')
      }
    }
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classnames(
          'flex bs-full items-center justify-center flex-1 min-bs-[100dvh] relative p-6 max-md:hidden',
          {
            'border-ie': settings.skin === 'bordered'
          }
        )}
      >
        <RegisterIllustration
          src='/images/illustrations/characters-with-objects/8.png' // (เปลี่ยนรูป)
          alt='character-illustration'
          className={classnames({ 'scale-x-[-1]': theme.direction === 'rtl' })}
        />
      </div>
      <div className='flex justify-center items-center bs-full bg-backgroundPaper !min-is-full p-6 md:!min-is-[unset] md:p-12 md:is-[480px]'>
        <Link className='absolute block-start-5 sm:block-start-[33px] inline-start-6 sm:inline-start-[38px]'>
          <Logo />
        </Link>
        <div className='flex flex-col gap-6 is-full sm:is-auto md:is-full sm:max-is-[400px] md:max-is-[unset] mbs-11 sm:mbs-14 md:mbs-0'>
          <div className='flex flex-col gap-1'>
            <Typography variant='h4'>Adventure starts here 🚀</Typography>
            <Typography>Make your app management easy and fun!</Typography>
          </div>

          {/* (!!!) 5. แสดง Error (ถ้ามี) */}
          {error && (
            <Typography color="error" variant="body2" sx={{ textAlign: 'center' }}>
              {error}
            </Typography>
          )}

          <form
            noValidate
            autoComplete='off'
            onSubmit={handleSubmit} // (เรียก handleSubmit)
            className='flex flex-col gap-5'
          >
            {/* (!!!) 6. เชื่อมต่อ State กับ Input */}
            <CustomTextField
              autoFocus
              fullWidth
              label='First Name'
              placeholder='Enter your first name'
              value={firstName}
              onChange={e => setFirstName(e.target.value)}
            />
            <CustomTextField
              fullWidth
              label='Last Name'
              placeholder='Enter your last name'
              value={lastName}
              onChange={e => setLastName(e.target.value)}
            />
            <CustomTextField
              fullWidth
              label='Email'
              placeholder='Enter your email'
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
            <CustomTextField
              fullWidth
              label='Password'
              placeholder='············'
              type={isPasswordShown ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position='end'>
                      <IconButton edge='end' onClick={handleClickShowPassword} onMouseDown={e => e.preventDefault()}>
                        <i className={isPasswordShown ? 'bx-hide' : 'bx-show'} />
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <FormControlLabel
              control={<Checkbox />}
              label={
                <>
                  <Typography>I agree to</Typography>
                  <Link href='/' target='_blank' color='primary.main' onClick={e => e.preventDefault()}>
                    privacy policy & terms
                  </Link>
                </>
              }
            />
            <Button fullWidth variant='contained' type='submit' disabled={auth.loading}>
              {auth.loading ? 'Signing Up...' : 'Sign Up'}
            </Button>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              <Typography>Already have an account?</Typography>
              <Typography component={Link} href='/login' color='primary.main'>
                Sign in instead
              </Typography>
            </div>
            <Divider className='gap-2 text-textPrimary'>or</Divider>
            {/* (Social buttons...) */}
            <div className='flex justify-center items-center gap-1.5'>
              {/* ... */}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default RegisterV2
