import { Box } from "@mui/material";

import RoleGuard from "@/components/RoleGuard";


export default function Page() {
  return <Box>
    <RoleGuard requiredRoles={['Admin']}>
      <h1>Home page! Admin</h1>
    </RoleGuard>
    <RoleGuard requiredRoles={['User']}>
      <h1>Home page! User</h1>
    </RoleGuard>

  </Box>
}
