import React from 'react'

interface CardProps {
  children: React.ReactNode
  style?: React.CSSProperties
  onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void
  hoverable?: boolean
}

export default function Card({ children, style, onClick, hoverable }: CardProps) {
  const [hovered, setHovered] = React.useState(false)
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered && hoverable ? 'var(--bg-hover)' : 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        transition: 'background 0.15s, border-color 0.15s',
        cursor: onClick ? 'pointer' : 'default',
        borderColor: hovered && hoverable ? 'var(--border-md)' : 'var(--border)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}