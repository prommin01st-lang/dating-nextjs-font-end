'use client'

// React Imports
import { useState, useRef, useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'

// MUI Imports
import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import MenuList from '@mui/material/MenuList'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar' // ใช้ Standard Avatar
import { styled } from '@mui/material/styles'
import PerfectScrollbar from 'react-perfect-scrollbar'
import classnames from 'classnames'

// (FIX) ใช้ Relative Path
import { useNotifications } from '../../../hooks/useNotifications'
import { NotificationDto } from '../../../types/dtos'

// Mock Settings (เพื่อให้ Build ผ่านในระบบนี้ - ในเครื่องจริงให้ Uncomment บรรทัดล่าง)
const useSettings = () => ({ settings: { skin: 'default' } })
// import { useSettings } from '@core/hooks/useSettings'
// import CustomAvatar from '@core/components/mui/Avatar'

// Helper: จัดการ Scrollbar
const ScrollWrapper = ({ children, hidden }: { children: ReactNode; hidden: boolean }) => {
  if (hidden) {
    return <div className='overflow-x-hidden bs-full' style={{ maxHeight: 400, overflowY: 'auto' }}>{children}</div>
  } else {
    return (
      <PerfectScrollbar
        className='bs-full'
        options={{ wheelPropagation: false, suppressScrollX: true }}
        style={{ maxHeight: 400 }} // (!!!) กำหนดความสูงสูงสุดเพื่อให้มี Scrollbar
      >
        {children}
      </PerfectScrollbar>
    )
  }
}

// Helper: เลือก Avatar
const getAvatar = (notification: NotificationDto) => {
  let icon = 'bx-bell'
  let color = 'primary.main'
  let bgcolor = 'primary.light'

  switch (notification.type) {
    case 'Message':
      icon = 'bx-message-rounded-dots'
      color = 'info.main'
      bgcolor = 'info.light'
      break
    case 'Alert':
      icon = 'bx-error'
      color = 'error.main'
      bgcolor = 'error.light'
      break
    case 'System':
      icon = 'bx-server'
      color = 'secondary.main'
      bgcolor = 'secondary.light'
      break
    default:
      icon = 'bx-bell'
      color = 'primary.main'
      bgcolor = 'primary.light'
  }

  return (
    <Avatar sx={{ bgcolor: bgcolor, color: color, width: 40, height: 40 }}>
      <i className={icon} style={{ fontSize: '1.5rem' }} />
    </Avatar>
  )
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLButtonElement>(null)
  const ref = useRef<HTMLDivElement | null>(null)

  const router = useRouter();
  const { settings } = useSettings() // (ใช้ Mock หรือของจริง)
  const hidden = false;

  const { notifications, unreadCount, loading, hasMore, loadMore, markAsRead, markAllAsRead, deleteNotification } = useNotifications();

  const handleToggle = () => {
    setOpen(prevOpen => !prevOpen)
  }

  const handleClose = (event: Event | React.SyntheticEvent) => {
    if (anchorRef.current && anchorRef.current.contains(event.target as HTMLElement)) {
      return
    }
    setOpen(false)
  }

  const handleNotificationClick = (notification: NotificationDto) => {
    markAsRead(notification.id);
    if (notification.type === 'Message' && notification.relatedEntityId) {
      router.push(`/message`);
    }
    setOpen(false);
  }

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    deleteNotification(id);
  }

  return (
    <>
      <IconButton ref={anchorRef} onClick={handleToggle} className='text-textPrimary'>
        <Badge color='error' badgeContent={unreadCount} invisible={unreadCount === 0}>
          <i className='bx-bell' />
        </Badge>
      </IconButton>

      <Popper
        open={open}
        anchorEl={anchorRef.current}
        placement='bottom-end'
        transition
        disablePortal
        ref={ref}
        className='z-[1000]'
        modifiers={[
          {
            name: 'preventOverflow',
            options: { padding: 8 }
          }
        ]}
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <Paper className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'} sx={{ width: 380, display: 'flex', flexDirection: 'column' }}>
              <ClickAwayListener onClickAway={handleClose}>
                <div style={{ display: 'flex', flexDirection: 'column' }}>

                  {/* Header */}
                  <div className='flex items-center justify-between pli-4 plb-3' style={{ padding: '16px' }}>
                    <Typography variant='h6'>Notifications</Typography>
                    <div className='flex items-center gap-2'>
                      {unreadCount > 0 && (
                        <Chip size='small' label={`${unreadCount} New`} color="primary" variant="outlined" />
                      )}
                      <Tooltip title="Mark all as read">
                        <IconButton size="small" onClick={() => markAllAsRead()}>
                          <i className='bx-envelope-open' />
                        </IconButton>
                      </Tooltip>
                    </div>
                  </div>
                  <Divider />

                  {/* List Area */}
                  <ScrollWrapper hidden={hidden}>
                    <MenuList className='p-0'>
                      {notifications.length > 0 ? (
                        notifications.map((notification, index) => (
                          <MenuItem
                            key={notification.id}
                            onClick={() => handleNotificationClick(notification)}
                            sx={{
                              py: 2,
                              px: 3,
                              borderBottom: '1px solid rgba(0, 0, 0, 0.12)',
                              backgroundColor: notification.isRead ? 'transparent' : 'rgba(105, 108, 255, 0.08)',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              cursor: 'pointer',
                              '&:hover .delete-btn': { opacity: 1 }
                            }}
                          >
                            <div className='flex items-start gap-3 w-full'>
                              {getAvatar(notification)}
                              <div className='flex flex-col gap-1 w-full overflow-hidden'>
                                <div className='flex justify-between items-center'>
                                  <Typography variant='subtitle2' sx={{ fontWeight: notification.isRead ? 400 : 600 }}>
                                    {notification.title}
                                  </Typography>
                                  <Typography variant='caption' color='text.disabled' sx={{ ml: 1, whiteSpace: 'nowrap' }}>
                                    {formatDate(notification.createdAt)}
                                  </Typography>
                                </div>
                                <Typography variant='body2' color='text.secondary' sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                  {notification.message}
                                </Typography>
                              </div>
                            </div>

                            <div className='flex flex-col items-end gap-1 ml-2' onClick={(e) => e.stopPropagation()}>
                              {!notification.isRead && (
                                <div className='w-2 h-2 rounded-full bg-primary shrink-0 mb-1' style={{ backgroundColor: '#696cff' }} />
                              )}
                              <Tooltip title="Delete">
                                <IconButton
                                  size="small"
                                  onClick={(e) => handleDelete(e, notification.id)}
                                  className="delete-btn"
                                  sx={{ position: 'relative', zIndex: 2, opacity: 0.5, '&:hover': { opacity: 1 } }}
                                >
                                  <i className='bx-x text-lg' />
                                </IconButton>
                              </Tooltip>
                            </div>
                          </MenuItem>
                        ))
                      ) : (
                        <div className='p-4 text-center'>
                          <Typography variant='body2' color='text.secondary'>No notifications</Typography>
                        </div>
                      )}

                      {/* (!!! NEW !!!) ปุ่ม Load More แบบ Text Link */}
                      {hasMore && (
                        <div className='p-2 text-center border-t' style={{ borderTop: '1px solid rgba(0,0,0,0.12)' }}>
                          <Button
                            fullWidth
                            size='small'
                            onClick={(e) => { e.stopPropagation(); loadMore(); }}
                            disabled={loading}
                            sx={{ textTransform: 'none' }} // ทำให้เป็นตัวพิมพ์เล็กผสมใหญ่ (ไม่ Capitalize)
                          >
                            {loading ? 'Loading...' : 'View previous notifications'}
                          </Button>
                        </div>
                      )}
                    </MenuList>
                  </ScrollWrapper>

                  {/* (ลบ Footer ออกแล้ว ตามที่คุณขอ) */}

                </div>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default NotificationDropdown
