'use client'

// React Imports
import type { FormEvent } from 'react';
import { useState } from 'react' // (1) เพิ่ม FormEvent

// Next Imports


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
import { toast } from 'react-toastify'

// Component Imports
import Link from '@components/Link'
import Logo from '@components/layout/shared/Logo'
import CustomTextField from '@core/components/mui/TextField'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'

// (!!!) (FIX) Path นี้อาจจะต้องแก้! ให้ชี้ไปที่ AuthContext.tsx ของ Sneat Template ของคุณ
import { useAuth } from '../contexts/AuthContext' // (4) Import useAuth Hook
import type { LoginDto } from '@/types/dtos' // (2) Import DTO

// Styled Custom Components
const LoginIllustration = styled('img')(({ theme }) => ({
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

const LoginV2 = () => {
  // States
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  // (3) เพิ่ม State สำหรับ Form และ Error
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // Hooks

  const { settings } = useSettings()
  const theme = useTheme()
  const auth = useAuth() // (4) เรียกใช้ AuthContext

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  // (5) สร้าง Submit Handler
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()

    const loginData: LoginDto = { email, password }

    setIsLoading(true)

    try {
      // (เรียก handleLogin จาก AuthContext (BFF Edition))
      await auth.login(loginData)

      // (AuthContext (handleLogin) จะจัดการ Redirect ให้อัตโนมัติ)
      // (router.push('/') ถูกย้ายไปอยู่ใน AuthContext แล้ว)

    } catch (err: any) {
      setIsLoading(false)

      // (ถ้า /api/login (BFF) คืน Error 401/400)
      console.error(err)

      if (err.messages && Array.isArray(err.messages)) {
        err.messages.forEach((msg: string) => toast.error(msg));
      } else if (err.message) {
        toast.error(err.message)
      } else {
        toast.error('An unknown error occurred during login.')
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
        <LoginIllustration
          src='/images/illustrations/placeholder-transparent.png'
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
            <Typography variant='h4'>{`Welcome to ${themeConfig.templateName}! 👋🏻`}</Typography>
            <Typography>Please sign-in to your account and start the adventure</Typography>
          </div>

          {/* (6) แสดง Error ที่นี่ (ถ้ามี) */}
          {/* Error displayed via toast */}

          <form
            noValidate
            autoComplete='off'
            onSubmit={handleSubmit} // (7) เปลี่ยน OnSubmit
            className='flex flex-col gap-5'
          >
            <CustomTextField
              autoFocus
              fullWidth
              label='Email' // (8) เปลี่ยนเป็น Email (ตรงกับ DTO)
              placeholder='Enter your email'
              value={email} // (9) เชื่อม State
              onChange={e => setEmail(e.target.value)} // (9) เชื่อม State
            />
            <CustomTextField
              fullWidth
              label='Password'
              placeholder='············'
              type={isPasswordShown ? 'text' : 'password'}
              value={password} // (9) เชื่อม State
              onChange={e => setPassword(e.target.value)} // (9) เชื่อม State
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
            <div className='flex justify-between items-center flex-wrap gap-x-3 gap-y-1'>
              <FormControlLabel control={<Checkbox />} label='Remember me' />
              <Typography className='text-end' color='primary.main' component={Link}>
                Forgot password?
              </Typography>
            </div>
            <Button fullWidth variant='contained' type='submit' disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
            <div className='flex justify-center items-center flex-wrap gap-2'>
              <Typography>New on our platform?</Typography>
              {/* (10) เปลี่ยน Link ไปหน้า Register */}
              <Typography component={Link} href='/register' color='primary.main'>
                Create an account
              </Typography>
            </div>
            <Divider className='gap-2 text-textPrimary'>or</Divider>
            <div className='flex justify-center items-center gap-1.5'>
              <IconButton className='text-facebook' size='small'>
                <i className='bx-bxl-facebook-circle' />
              </IconButton>
              <IconButton className='text-twitter' size='small'>
                <i className='bx-bxl-twitter' />
              </IconButton>
              <IconButton className='text-textPrimary' size='small'>
                <i className='bx-bxl-github' />
              </IconButton>
              <IconButton className='text-error' size='small'>
                <i className='bx-bxl-google' />
              </IconButton>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginV2
