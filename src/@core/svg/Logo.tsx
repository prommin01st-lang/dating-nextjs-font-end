// React Imports
import type { SVGAttributes } from 'react'

const Logo = (props: SVGAttributes<SVGElement>) => {
  return (
    <svg
      width='1em'
      height='1em'
      viewBox='0 0 24 24'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      {...props}
    >
      {/* ตัวจรวด */}
      <path
        d='M12 2.5C12 2.5 6 8.5 6 14.5C6 17.8 8.7 20.5 12 20.5C15.3 20.5 18 17.8 18 14.5C18 8.5 12 2.5 12 2.5Z'
        fill='currentColor'
      />
      {/* หน้าต่างกระจก (ใช้สีขาวจางๆ เพื่อให้ดูโปร่งแสง) */}
      <circle cx='12' cy='13' r='3.5' fill='white' fillOpacity='0.25' />
      {/* ปีกซ้าย */}
      <path
        d='M6 14.5C6 14.5 4 16.5 3 19.5L6 18.5V14.5Z'
        fill='currentColor'
      />
      {/* ปีกขวา */}
      <path
        d='M18 14.5C18 14.5 20 16.5 21 19.5L18 18.5V14.5Z'
        fill='currentColor'
      />
      {/* เปลวไฟไอพ่น (แยกสีให้เด่น หรือจะลบออกถ้าต้องการสีเดียวล้วน) */}
      <path
        d='M10 20.5L12 24L14 20.5'
        fill='#FFD700'
      />
    </svg>
  )
}

export default Logo
