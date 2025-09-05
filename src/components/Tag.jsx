import React from 'react'
import { clsx } from 'clsx'

export function Tag({ children, variant = 'primary', onClick }) {
  const variants = {
    primary: 'bg-primary-100 text-primary-800 hover:bg-primary-200',
    secondary: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
    outline: 'border border-gray-300 text-text-secondary hover:bg-gray-50'
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-default',
        variants[variant],
        onClick && 'cursor-pointer'
      )}
      onClick={onClick}
    >
      {children}
    </span>
  )
}