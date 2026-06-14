import type { Theme } from '../hooks/useTheme'

interface Props {
  theme: Theme
  toggle: () => void
}

export default function ThemeToggle({ theme, toggle }: Props) {
  return (
    <button
      onClick={toggle}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      style={{
        background: 'var(--bg-hover)',
        border: '1px solid var(--border-md)',
        borderRadius: 'var(--radius-md)',
        color: 'var(--text-2)',
        cursor: 'pointer',
        fontSize: '16px',
        width: '34px',
        height: '34px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'background 0.15s',
        flexShrink: 0,
      }}
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  )
}