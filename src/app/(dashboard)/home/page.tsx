'use client'

import { Box, Skeleton, Typography } from "@mui/material";

import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/contexts/AuthContext";


export default function Page() {
  const { loading } = useAuth()


  if (loading) {
    return <Box>
      <Skeleton variant="text" width={200} height={32} />
      <RoleGuard requiredRoles={['Admin']}>
        <Skeleton variant="text" width={200} height={32} />
        <Skeleton variant="text" width={200} height={32} />
        <Skeleton variant="text" width={200} height={32} />
      </RoleGuard>
      <RoleGuard requiredRoles={['User']}>
        <Skeleton variant="text" width={200} height={32} />
      </RoleGuard>
    </Box>
  }

  return <Box>
    <RoleGuard requiredRoles={['Admin']}>
      <Typography variant="h1">Home page! Admin</Typography>
      <Box className="flex flex-col gap-2">

      </Box>
    </RoleGuard>
    <RoleGuard requiredRoles={['User']}>
      <Typography variant="h1">Home page! User</Typography>
    </RoleGuard>

  </Box>
}
