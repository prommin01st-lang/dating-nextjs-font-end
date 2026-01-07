'use client'

// React Imports
import React from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Box, IconButton, Skeleton } from '@mui/material'
import { toast } from 'react-toastify'

// Context Imports
import { useAuth } from '@/contexts/AuthContext'



const ProfilePage = () => {
    const { user, loading } = useAuth()
    const [open, setOpen] = React.useState(false)

    const [formData, setFormData] = React.useState({
        firstName: '',
        lastName: ''
    })

    if (loading) {
        return (
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <Card>
                        <CardContent className='flex flex-col items-center justify-center text-center gap-4'>
                            <Skeleton variant="circular" width={120} height={120} />
                            <div className='flex flex-col items-center gap-2 w-full'>
                                <Skeleton variant="text" width={200} height={32} />
                                <Skeleton variant="text" width={150} />
                            </div>
                            <div className='flex gap-2 justify-center w-full'>
                                <Skeleton variant="rounded" width={80} height={32} />
                                <Skeleton variant="rounded" width={80} height={32} />
                            </div>
                        </CardContent>
                        <Divider />
                        <CardContent>
                            <Skeleton variant="text" width={100} height={32} className='mb-4' />
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <Skeleton variant="text" width={100} />
                                    <Skeleton variant="text" width="80%" />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Skeleton variant="text" width={100} />
                                    <Skeleton variant="text" width="80%" />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <Skeleton variant="text" width={100} />
                                    <Skeleton variant="text" width="100%" />
                                </Grid>
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        )
    }

    if (!user) {
        return null
    }

    const handleEditProfile = () => {
        setFormData({
            firstName: user.firstName,
            lastName: user.lastName
        })
        setOpen(true)
    }

    const handleClose = () => {
        setOpen(false)
    }

    const handleSave = () => {
        // TODO: Call API to update profile
        console.log('Saving profile:', formData)
        toast.success('Profile updated successfully (Mock)')
        setOpen(false)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target

        setFormData(prev => ({ ...prev, [name]: value }))
    }

    return (
        <Grid container spacing={6}>
            <Grid item xs={12}>
                <Card>
                    <CardContent className='flex flex-col items-center justify-center text-center gap-4'>
                        <IconButton
                            color='primary'
                            onClick={handleEditProfile}
                            className='cursor-pointer'
                        >
                            <i className='bx bx-edit' />
                        </IconButton>
                        <Avatar
                            alt={`${user.firstName} ${user.lastName}`}
                            src={user.profilePictureUrl || undefined}
                            sx={{ width: 120, height: 120 }}
                        />
                        <Box className='flex flex-col items-center gap-2'>
                            <Typography variant='h5'>{`${user.firstName} ${user.lastName}`}</Typography>
                            <Typography variant='body1' color='text.secondary'>
                                {user.email}
                            </Typography>
                        </Box>

                        <Box className='flex gap-2 flex-wrap justify-center'>
                            {user.roles && user.roles.map((role, index) => (
                                <Chip key={index} label={role} color='primary' variant='outlined' />
                            ))}
                        </Box>
                    </CardContent>

                    <Divider />
                    <CardContent>
                        <Typography variant='h6' gutterBottom>
                            Details
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12} sm={6}>
                                <Typography variant='subtitle2'>First Name:</Typography>
                                <Typography variant='body2'>{user.firstName}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant='subtitle2'>Last Name:</Typography>
                                <Typography variant='body2'>{user.lastName}</Typography>
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <Typography variant='subtitle2'>User ID:</Typography>
                                <Typography variant='body2' sx={{ wordBreak: 'break-all' }}>{user.id}</Typography>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>

            </Grid>

            <Dialog open={open} onClose={handleClose} fullWidth maxWidth='sm'>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogContent>
                    <div className='flex flex-col gap-4 mt-2'>
                        <TextField
                            label='First Name'
                            name='firstName'
                            value={formData.firstName}
                            onChange={handleChange}
                            fullWidth
                        />
                        <TextField
                            label='Last Name'
                            name='lastName'
                            value={formData.lastName}
                            onChange={handleChange}
                            fullWidth
                        />
                    </div>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose} color='secondary'>
                        Cancel
                    </Button>
                    <Button onClick={handleSave} variant='contained' color='primary'>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Grid>
    )
}

export default ProfilePage
