import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export default function Input({ label, error, style, ...rest }: InputProps) {
  return (
    <div style={{ marginBottom: '16px', ...(style as React.CSSProperties) }}>
      {label && (
        <label style={{
          fontSize: '12px',
          fontWeight: 500,
          color: 'var(--text-2)',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          display: 'block',
          marginBottom: '6px',
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: '100%',
          background: 'var(--bg)',
          border: `1px solid ${error ? 'var(--danger)' : 'var(--border-md)'}`,
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-1)',
          padding: '10px 14px',
          outline: 'none',
          fontSize: '14px',
          fontFamily: 'var(--font-body)',
          display: 'block',
          boxSizing: 'border-box',
        }}
        {...rest}
      />
      {error && (
        <p style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  )
}