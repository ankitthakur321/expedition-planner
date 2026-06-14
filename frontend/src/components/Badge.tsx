import React from 'react'

type Color = 'blue' | 'green' | 'amber' | 'red' | 'gray'

const colors: Record<Color, { bg: string; color: string }> = {
  blue:  { bg: 'var(--accent-dim)', color: 'var(--accent)' },
  green: { bg: 'rgba(63,185,80,0.15)', color: 'var(--success)' },
  amber: { bg: 'rgba(227,179,65,0.15)', color: 'var(--warn)' },
  red:   { bg: 'rgba(248,81,73,0.15)', color: 'var(--danger)' },
  gray:  { bg: 'rgba(139,148,158,0.15)', color: 'var(--text-2)' },
}

export default function Badge({ children, color = 'gray' }: { children: React.ReactNode; color?: Color }) {
  return (
    <span style={{
      ...colors[color],
      fontSize: '11px',
      fontWeight: 600,
      padding: '3px 8px',
      borderRadius: '20px',
      letterSpacing: '0.03em',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}