'use client'

import { useEffect, useState } from 'react'
import { Project } from '@/lib/supabase'
import Link from 'next/link'

function getBaseUrl() {
  if (typeof window !== 'undefined') return window.location.origin
  return ''
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const days = Math.floor(diff / 86400000)
  const hours = Math.floor(diff / 3600000)
  const mins = Math.floor(diff / 60000)
  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (mins > 0) return `${mins}m ago`
  return 'just now'
}

export default function AdminDashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/projects')
      .then(r => r.json())
      .then(data => { setProjects(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const copyLink = (token: string) => {
    const url = `${getBaseUrl()}/approve/${token}`
    navigator.clipboard.writeText(url)
    setCopied(token)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      {/* Header */}
      <header style={{
        background: '#FDFAF7', borderBottom: '1px solid var(--border)',
        padding: '0 48px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: '72px',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', fontWeight: 400, letterSpacing: '0.06em', color: 'var(--ink)' }}>
          Frame <span style={{ color: 'var(--sienna)', fontStyle: 'italic' }}>&</span> Form
          <span style={{ fontFamily: 'Jost, sans-serif', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)', marginLeft: '16px', fontWeight: 400 }}>
            Internal
          </span>
        </div>
        <Link href="/admin/new" style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          background: 'var(--ink)', color: 'var(--cream)', borderRadius: '3px',
          padding: '10px 20px', fontFamily: 'Jost, sans-serif', fontSize: '12px',
          fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
          textDecoration: 'none', transition: 'background 0.2s',
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Proposal
        </Link>
      </header>

      <div style={{ padding: '48px' }}>
        {/* Page title */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: '10px' }}>
            All Projects
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '36px', fontWeight: 300, color: 'var(--ink)' }}>
            Gallery Wall Proposals
          </h1>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '18px', color: 'var(--muted)', fontStyle: 'italic' }}>
            Loading projects…
          </div>
        )}

        {/* Empty state */}
        {!loading && projects.length === 0 && (
          <div style={{
            background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px',
            padding: '64px 48px', textAlign: 'center',
          }}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '26px', color: 'var(--ink)', marginBottom: '12px' }}>
              No proposals yet
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '24px' }}>
              Create your first gallery wall proposal to get started.
            </p>
            <Link href="/admin/new" style={{
              background: 'var(--ink)', color: 'var(--cream)', borderRadius: '3px',
              padding: '12px 28px', fontFamily: 'Jost, sans-serif', fontSize: '12px',
              fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
              textDecoration: 'none', display: 'inline-block',
            }}>
              Create First Proposal
            </Link>
          </div>
        )}

        {/* Projects table */}
        {!loading && projects.length > 0 && (
          <div style={{ background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
            {/* Table header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr 140px 120px 160px',
              padding: '12px 24px', borderBottom: '1px solid var(--border)',
              background: 'var(--parchment)',
            }}>
              {['Customer', 'Designs', 'Status', 'Created', 'Approval Link'].map(h => (
                <div key={h} style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', fontWeight: 500 }}>
                  {h}
                </div>
              ))}
            </div>

            {/* Rows */}
            {projects.map((p, i) => (
              <div
                key={p.id}
                style={{
                  display: 'grid', gridTemplateColumns: '1fr 1fr 140px 120px 160px',
                  padding: '18px 24px', alignItems: 'center',
                  borderBottom: i < projects.length - 1 ? '1px solid var(--border)' : 'none',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(196,168,130,0.06)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                {/* Customer */}
                <div>
                  <Link href={`/admin/projects/${p.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '17px', color: 'var(--ink)', fontWeight: 400, textDecoration: 'underline', textUnderlineOffset: '3px', textDecorationColor: 'var(--border)' }}>
                      {p.customer_name}
                    </div>
                  </Link>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                    {p.customer_email}
                  </div>
                </div>

                {/* Designs */}
                <div>
                  <div style={{ fontSize: '13px', color: 'var(--charcoal)', fontWeight: 300 }}>{p.design1_name}</div>
                  <div style={{ fontSize: '13px', color: 'var(--muted)', fontWeight: 300, marginTop: '2px' }}>{p.design2_name}</div>
                </div>

                {/* Status */}
                <div>
                  <span style={{
                    fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
                    padding: '4px 10px', borderRadius: '20px', fontWeight: 500,
                    background: p.status === 'submitted' ? 'rgba(74,124,89,0.12)' : 'var(--parchment)',
                    color: p.status === 'submitted' ? '#4A7C59' : 'var(--muted)',
                  }}>
                    {p.status === 'submitted' ? 'Responded' : 'Awaiting'}
                  </span>
                </div>

                {/* Created */}
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  {timeAgo(p.created_at)}
                </div>

                {/* Copy link */}
                <div>
                  <button
                    onClick={() => copyLink(p.token)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      background: 'none', border: '1px solid var(--border)', borderRadius: '3px',
                      padding: '6px 12px', fontFamily: 'Jost, sans-serif', fontSize: '11px',
                      letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer',
                      color: copied === p.token ? '#4A7C59' : 'var(--charcoal)',
                      borderColor: copied === p.token ? '#4A7C59' : 'var(--border)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {copied === p.token
                      ? <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied!</>
                      : <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy Link</>
                    }
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
