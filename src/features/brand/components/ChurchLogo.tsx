import clsx from 'clsx'
import Image from 'next/image'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

export const ChurchLogo = ({
  className,
  loading = 'lazy',
  priority = 'low',
}: Props) => {
  return (
    <Image
      src="/images/brand/logo-256.png"
      alt="Nhà Thờ Các Thánh Tử Đạo Việt Nam — Richmond, Virginia"
      width={256}
      height={256}
      loading={loading}
      priority={priority === 'high'}
      className={clsx(
        'h-16 w-16 shrink-0 object-contain md:h-20 md:w-20',
        className,
      )}
    />
  )
}