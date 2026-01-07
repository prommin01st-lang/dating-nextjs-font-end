// Path: src/data/navigation/verticalMenuData.ts
// (นี่คือ "ศูนย์รวม" (Single Source of Truth) ของเมนูทั้งหมด)

// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'

const verticalMenuData = (): VerticalMenuDataType[] => [
  {
    label: 'Home',
    href: '/home',
    icon: 'bx-home'

    // (เมนูนี้ไม่มี 'roles' = ทุกคน (ที่ Login แล้ว) เห็น)
  },
  {
    label: 'Message',
    href: '/message',
    icon: 'bx-message-square-detail'

    // (เมนูนี้ไม่มี 'roles' = ทุกคน (ที่ Login แล้ว) เห็น)
  },
  {
    label: 'Admin',
    icon: 'bx-shield-quarter', // 👈 ไอคอนรูปโล่
    roles: ['Admin'], // (!!!) 'Admin' Role นี้ ต้องตรงกับใน .NET DB
    children: [
      // {
      //   label: 'Notifications Management',
      //   href: '/admin/notifications',
      //   icon: 'bx-bell'
      // },
      // {
      //   label: 'User Management',
      //   href: '/admin/user-management',
      //   icon: 'bx-user-pin'
      // },
      // {
      //   label: 'Articles Management',
      //   href: '/admin/articles',
      //   icon: 'bx-user-pin'
      // },
    ]
  },

  // {
  //   label: 'Todos',
  //   href: '/todos',
  //   icon: 'bx-check-square'
  // },
  // {
  //   label: 'Finance',
  //   href: '/finance',
  //   icon: 'bx-dollar-circle'
  // },
  // {
  //   label: 'Articles',
  //   href: '/articles',
  //   icon: 'bx-calendar'

  // },
  {
    label: 'About',
    href: '/about',
    icon: 'bx-info-circle'
  },
]

export default verticalMenuData
