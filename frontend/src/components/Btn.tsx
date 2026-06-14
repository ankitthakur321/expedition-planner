import React from 'react'

type Variant = 'primary' | 'ghost' | 'danger' | 'secondary'

interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: 'sm' | 'md'
  loading?: boolean
}

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary:   { background: 'var(--accent)', color: '#fff', border: '1px solid transparent' },
  secondary: { background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid var(--accent-dim)' },
  ghost:     { background: 'transparent', color: 'var(--text-2)', border: '1px solid var(--border-md)' },
  danger:    { background: 'transparent', color: 'var(--danger)', border: '1px solid var(--danger)' },
}

export default function Btn({ variant = 'ghost', size = 'md', loading, children, style, disabled, ...rest }: BtnProps) {
  return (
    <button
      disabled={disabled || loading}
      style={{
        ...variantStyles[variant],
        padding: size === 'sm' ? '5px 12px' : '9px 18px',
        borderRadius: 'var(--radius-md)',
        fontWeight: 500,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        transition: 'opacity 0.15s, background 0.15s',
        whiteSpace: 'nowrap',
        fontSize: size === 'sm' ? '12px' : '14px',
        ...style,
      }}
      {...rest}
    >
      {loading ? 'Loading…' : children}
    </button>
  )
}