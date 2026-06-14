import { useState } from 'react'
import { useMutation } from '@apollo/client'
import { useNavigate, Link } from 'react-router-dom'
import { REGISTER } from '../../apollo/queries'
import Btn from '../../components/Btn'
import Input from '../../components/Input'
import ThemeToggle from '../../components/ThemeToggle'

interface PageProps {
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

export default function Register({ theme, toggleTheme }: PageProps) {
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')

  const [register, { loading }] = useMutation(REGISTER, {
    onCompleted: () => navigate('/login'),
    onError: (err) => setError(err.message),
  })

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => { e.preventDefault(); setError(''); register({ variables: form }) }

  return (
    <div style={s.page}>
      <div style={s.noise} />
      <div style={{ position: 'absolute', top: '16px', right: '16px' }}>
        <ThemeToggle theme={theme} toggle={toggleTheme} />
      </div>
      <div style={s.card}>
        <div style={s.logoRow}>
          <span style={s.logoIcon}>⛰</span>
          <span style={s.logoText}>Expedition</span>
        </div>
        <h1 style={s.title}>Create account</h1>
        <p style={s.sub}>Start planning your next adventure</p>
        {error && <div style={s.errBox}>{error}</div>}
        <form onSubmit={handleSubmit} style={{ marginTop: '24px' }}>
          <Input label="Username" placeholder="explorer_42" value={form.username}
            onChange={e => setForm({ ...form, username: e.target.value })} required />
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <Input label="Password" type="password" placeholder="••••••••" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <Btn variant="primary" loading={loading} type="submit" style={{ width: '100%', marginTop: '8px' }}>
            Create account
          </Btn>
        </form>
        <p style={s.footer}>Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}

const s: Record<string, React.CSSProperties> = {
  page:    { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', position: 'relative', overflow: 'hidden' },
  noise:   { position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(79,158,255,0.12), transparent)', pointerEvents: 'none' },
  card:    { width: '100%', maxWidth: '400px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '40px', position: 'relative', zIndex: 1 },
  logoRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '32px' },
  logoIcon:{ fontSize: '22px' },
  logoText:{ fontFamily: 'var(--font-disp)', fontSize: '22px', color: 'var(--text-1)' },
  title:   { fontSize: '24px', fontWeight: 600, marginBottom: '4px' },
  sub:     { color: 'var(--text-2)', fontSize: '14px' },
  errBox:  { background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: '13px', color: 'var(--danger)', marginTop: '16px' },
  footer:  { textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-2)' },
}