'use client'
import { useEffect, useState } from 'react'

// Next Imports

// Third-party Imports
import classnames from 'classnames'
import { Typography } from '@mui/material'

// Hook Imports
import useVerticalNav from '@menu/hooks/useVerticalNav'

// Util Imports
import { verticalLayoutClasses } from '@layouts/utils/layoutClasses'


import type { IPResponseDto } from '@/types/dtos'

const FooterContent = () => {
  // Hooks
  const { isBreakpointReached } = useVerticalNav()

  const [ip, setIp] = useState('')
  const [country, setCountry] = useState('')
  const [cc, setCc] = useState('')

  useEffect(() => {
    const fetchIpInfo = async () => {
      try {
        const response = await fetch('/api/ip')
        const data: { data: IPResponseDto } = await response.json()

        setIp(data.data.ip)
        setCountry(data.data.country)
        setCc(data.data.cc)
      } catch (error) {
        console.error('Error fetching IP info:', error)
      }
    }

    fetchIpInfo()
  }, [])

  return (
    <div
      className={classnames(verticalLayoutClasses.footerContent, 'flex items-center justify-between flex-wrap gap-4')}
    >
      <Typography variant='body1'>
        Template
      </Typography>
      {!isBreakpointReached && (
        <div className='flex items-center gap-4'>
          <Typography variant="body1">IP Address: {ip}</Typography>
          <Typography variant="body1">Country: {country}</Typography>
          <Typography variant="body1">CC: {cc}</Typography>
        </div>
      )}
    </div>
  )
}

export default FooterContent
