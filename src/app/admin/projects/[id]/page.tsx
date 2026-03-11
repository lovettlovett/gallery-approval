'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Project } from '@/lib/supabase'
import Link from 'next/link'

// ── TYPES ──────────────────────────────────────────────────────────────────
type PinNote = {
  design: 1 | 2
  imageIndex: number
  x: number
  y: number
  note: string
}

type Submission = {
  id: string
  project_id: string
  approved_design: 1 | 2 | null
  feedback_design1: string
  feedback_design2: string
  frame_notes: PinNote[]
  submitted_at: string
}

type ProjectDetail = {
  project: Project
  submission: Submission | null
}

// ── HELPERS ────────────────────────────────────────────────────────────────
function formatDate(str: string) {
  return new Date(str).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ── PIN OVERLAY IMAGE ──────────────────────────────────────────────────────
function ImageWithPins({ imageUrl, pins, allPins }: {
  imageUrl: string
  pins: PinNote[]
  allPins: PinNote[]
}) {
  const [activePin, setActivePin] = useState<number | null>(null)

  return (
    <div style={{ position: 'relative', aspectRatio: '4/3', background: 'var(--parchment)', borderRadius: '3px', overflow: 'visible' }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: '3px' }}>
        <img
          src={imageUrl}
          alt="Design"
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {pins.length === 0 && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(26,23,20,0.03)',
          }}>
          </div>
        )}
      </div>

      {/* Pins */}
      {pins.map((pin, i) => {
        // Global pin number across all pins
        const globalIndex = allPins.findIndex(p => p === pin)
        const num = globalIndex + 1

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${pin.x}%`,
              top: `${pin.y}%`,
              transform: 'translate(-50%, -100%)',
              zIndex: activePin === i ? 20 : 10,
            }}
          >
            <button
              onClick={() => setActivePin(activePin === i ? null : i)}
              style={{
                width: '26px', height: '26px', borderRadius: '50% 50% 50% 0',
                transform: 'rotate(-45deg)', background: 'var(--sienna)',
                border: '2px solid white', boxShadow: '0 2px 8px rgba(44,40,37,0.4)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                outline: activePin === i ? '2px solid var(--sienna)' : 'none',
                outlineOffset: '2px',
              }}
            >
              <span style={{ transform: 'rotate(45deg)', fontSize: '11px', fontWeight: 600, color: 'white', fontFamily: 'Jost, sans-serif', lineHeight: 1 }}>
                {num}
              </span>
            </button>

            {/* Popup */}
            {activePin === i && (
              <div
                onClick={e => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  left: pin.x > 55 ? 'auto' : 'calc(100% + 10px)',
                  right: pin.x > 55 ? 'calc(100% + 10px)' : 'auto',
                  top: pin.y > 60 ? 'auto' : '0',
                  bottom: pin.y > 60 ? '0' : 'auto',
                  width: '220px', background: 'white',
                  border: '1px solid var(--border)', borderRadius: '6px',
                  boxShadow: '0 8px 32px rgba(44,40,37,0.18)', zIndex: 20,
                  animation: 'scaleIn 0.15s cubic-bezier(0.16,1,0.3,1)',
                }}
              >
                <div style={{
                  padding: '10px 12px 8px', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', borderBottom: '1px solid var(--border)',
                  background: 'var(--cream)',
                }}>
                  <span style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--sienna)', fontWeight: 500 }}>
                    Pin #{num}
                  </span>
                  <button onClick={() => setActivePin(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '16px', lineHeight: 1 }}>×</button>
                </div>
                <div style={{ padding: '12px' }}>
                  <p style={{ fontSize: '13px', color: 'var(--charcoal)', lineHeight: 1.6, margin: 0, fontWeight: 300 }}>{pin.note}</p>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── DESIGN REVIEW PANEL ────────────────────────────────────────────────────
function DesignPanel({ designNum, name, images, feedback, pins, approved, allPins }: {
  designNum: 1 | 2
  name: string
  images: string[]
  feedback: string
  pins: PinNote[]
  approved: boolean
  allPins: PinNote[]
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const currentImage = images[activeImageIndex] ?? ''
  const pinsForCurrentImage = pins.filter(p => p.imageIndex === activeImageIndex)

  return (
    <div style={{
      background: '#FDFAF7',
      border: `1px solid ${approved ? '#4A7C59' : 'var(--border)'}`,
      borderRadius: '4px', overflow: 'visible',
      boxShadow: approved ? '0 0 0 2px rgba(74,124,89,0.12), 0 4px 32px rgba(44,40,37,0.08)' : '0 4px 32px rgba(44,40,37,0.06)',
    }}>
      {/* Header */}
      <div style={{
        padding: '18px 24px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid var(--border)',
      }}>
        <div>
          <div style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)' }}>
            Option {designNum === 1 ? 'One' : 'Two'}
          </div>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '20px', fontWeight: 400, color: 'var(--ink)', marginTop: '2px' }}>
            {name}
          </div>
        </div>
        {approved && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(74,124,89,0.12)', color: '#4A7C59',
            padding: '6px 14px', borderRadius: '20px',
            fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', fontWeight: 500,
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            Customer Approved
          </div>
        )}
      </div>

      {/* Main image with pins */}
      <div style={{ padding: '16px 24px 0' }}>
        <ImageWithPins
          imageUrl={currentImage}
          pins={pinsForCurrentImage}
          allPins={allPins}
        />
      </div>

      {/* Thumbnail strip */}
      {images.length > 1 && (
        <div style={{ padding: '8px 24px 0', display: 'flex', gap: '6px' }}>
          {images.map((img, i) => {
            const pinCount = pins.filter(p => p.imageIndex === i).length
            return (
              <button
                key={i}
                onClick={() => setActiveImageIndex(i)}
                style={{
                  position: 'relative', width: '56px', height: '42px', padding: 0,
                  border: 'none', borderRadius: '2px', cursor: 'pointer', overflow: 'hidden',
                  outline: activeImageIndex === i ? '2px solid var(--sienna)' : '2px solid transparent',
                  outlineOffset: '1px', opacity: activeImageIndex === i ? 1 : 0.6,
                  transition: 'opacity 0.15s, outline 0.15s', flexShrink: 0,
                }}
              >
                <img src={img} alt={`View ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                {pinCount > 0 && (
                  <div style={{
                    position: 'absolute', bottom: '2px', right: '2px',
                    background: 'var(--sienna)', color: 'white', borderRadius: '8px',
                    fontSize: '9px', fontWeight: 600, fontFamily: 'Jost, sans-serif', padding: '1px 4px',
                  }}>{pinCount}</div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Feedback sections */}
      <div style={{ padding: '20px 24px' }}>

        {/* Overall feedback */}
        {feedback ? (
          <div style={{ marginBottom: pins.length > 0 ? '20px' : '0' }}>
            <div style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>
              Overall Notes
            </div>
            <p style={{
              fontSize: '14px', lineHeight: 1.7, color: 'var(--charcoal)', margin: 0,
              fontWeight: 300, background: 'var(--cream)', borderRadius: '3px',
              padding: '12px 14px', border: '1px solid var(--border)',
            }}>{feedback}</p>
          </div>
        ) : (
          <div style={{ marginBottom: pins.length > 0 ? '20px' : '0' }}>
            <div style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '8px' }}>
              Overall Notes
            </div>
            <p style={{ fontSize: '13px', color: 'var(--muted)', fontStyle: 'italic', margin: 0 }}>No overall notes left.</p>
          </div>
        )}

        {/* Pin notes list */}
        {pins.length > 0 && (
          <div>
            <div style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '10px' }}>
              Pin Notes ({pins.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {pins.map((pin, i) => {
                const globalNum = allPins.findIndex(p => p === pin) + 1
                return (
                  <div key={i} style={{
                    display: 'flex', gap: '12px', alignItems: 'flex-start',
                    background: 'var(--cream)', borderRadius: '3px',
                    padding: '10px 12px', border: '1px solid var(--border)',
                  }}>
                    <div style={{
                      width: '22px', height: '22px', borderRadius: '50% 50% 50% 0',
                      transform: 'rotate(-45deg)', background: 'var(--sienna)', flexShrink: 0,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
                    }}>
                      <span style={{ transform: 'rotate(45deg)', fontSize: '10px', fontWeight: 600, color: 'white', fontFamily: 'Jost, sans-serif' }}>
                        {globalNum}
                      </span>
                    </div>
                    <div style={{ flex: 1 }}>
                      {images.length > 1 && (
                        <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.08em', marginBottom: '3px' }}>
                          Image {pin.imageIndex + 1}
                        </div>
                      )}
                      <p style={{ fontSize: '13px', color: 'var(--charcoal)', lineHeight: 1.55, margin: 0, fontWeight: 300 }}>{pin.note}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {pins.length === 0 && !feedback && (
          <p style={{ fontSize: '13px', color: 'var(--muted)', fontStyle: 'italic', margin: 0 }}>No feedback left on this design.</p>
        )}
      </div>
    </div>
  )
}

// ── MAIN PAGE ──────────────────────────────────────────────────────────────
export default function ProjectDetailPage() {
  const params = useParams()
  const id = params.id as string

  const [data, setData] = useState<ProjectDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    if (!id) return
    fetch(`/api/admin/projects/${id}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => { setNotFound(true); setLoading(false) })
  }, [id])

  if (loading) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', color: 'var(--muted)', fontStyle: 'italic' }}>Loading…</div>
    </div>
  )

  if (notFound || !data) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '28px', color: 'var(--ink)', marginBottom: '10px' }}>Project not found</div>
        <Link href="/admin" style={{ color: 'var(--sienna)', fontSize: '13px', fontFamily: 'Jost, sans-serif' }}>← Back to dashboard</Link>
      </div>
    </div>
  )

  const { project, submission } = data

  // Normalise image arrays (handle legacy single-URL rows)
  const d1Images: string[] = project.design1_image_urls?.length
    ? project.design1_image_urls
    : [(project as any).design1_image_url].filter(Boolean)
  const d2Images: string[] = project.design2_image_urls?.length
    ? project.design2_image_urls
    : [(project as any).design2_image_url].filter(Boolean)

  const frameNotes: PinNote[] = submission?.frame_notes ?? []
  const d1Pins = frameNotes.filter(n => n.design === 1)
  const d2Pins = frameNotes.filter(n => n.design === 2)

  const approvedDesign = submission?.approved_design ?? null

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
          <span style={{ fontFamily: 'Jost, sans-serif', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)', marginLeft: '16px', fontWeight: 400 }}>Internal</span>
        </div>
        <Link href="/admin" style={{
          fontSize: '12px', color: 'var(--muted)', fontFamily: 'Jost, sans-serif',
          letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none',
        }}>← All Projects</Link>
      </header>

      <div style={{ padding: '48px', maxWidth: '1200px', margin: '0 auto' }}>

        {/* Project meta */}
        <div style={{ marginBottom: '40px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: '8px' }}>
              Project Review
            </div>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '38px', fontWeight: 300, color: 'var(--ink)', marginBottom: '6px' }}>
              {project.customer_name}
            </h1>
            <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{project.customer_email}</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
            {/* Status badge */}
            <div style={{
              fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase',
              padding: '6px 16px', borderRadius: '20px', fontWeight: 500,
              background: submission ? 'rgba(74,124,89,0.12)' : 'var(--parchment)',
              color: submission ? '#4A7C59' : 'var(--muted)',
            }}>
              {submission ? 'Response Received' : 'Awaiting Response'}
            </div>

            {/* Submission date */}
            {submission && (
              <div style={{ fontSize: '12px', color: 'var(--muted)', textAlign: 'right' }}>
                Submitted {formatDate(submission.submitted_at)}
              </div>
            )}
          </div>
        </div>

        {/* No submission yet */}
        {!submission && (
          <div style={{
            background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px',
            padding: '48px', textAlign: 'center', marginBottom: '40px',
          }}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '24px', color: 'var(--ink)', marginBottom: '10px' }}>
              No response yet
            </div>
            <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '20px' }}>
              The customer hasn't submitted their feedback yet.
            </p>
            <button
              onClick={() => {
                const url = `${window.location.origin}/approve/${project.token}`
                navigator.clipboard.writeText(url)
              }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '7px',
                background: 'var(--ink)', color: 'var(--cream)', border: 'none',
                borderRadius: '3px', padding: '10px 22px', fontFamily: 'Jost, sans-serif',
                fontSize: '12px', fontWeight: 500, letterSpacing: '0.12em',
                textTransform: 'uppercase', cursor: 'pointer',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              Copy Approval Link
            </button>
          </div>
        )}

        {/* Approval summary banner */}
        {submission && approvedDesign && (
          <div style={{
            background: 'rgba(74,124,89,0.08)', border: '1px solid rgba(74,124,89,0.25)',
            borderRadius: '4px', padding: '18px 24px', marginBottom: '32px',
            display: 'flex', alignItems: 'center', gap: '12px',
          }}>
            <div style={{
              width: '36px', height: '36px', background: 'rgba(74,124,89,0.15)',
              borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4A7C59" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: '#4A7C59', fontFamily: 'Jost, sans-serif', letterSpacing: '0.04em' }}>
                Customer approved {approvedDesign === 1 ? project.design1_name : project.design2_name}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                Option {approvedDesign === 1 ? 'One' : 'Two'}
              </div>
            </div>
          </div>
        )}

        {/* No design approved */}
        {submission && !approvedDesign && (
          <div style={{
            background: 'var(--parchment)', border: '1px solid var(--border)',
            borderRadius: '4px', padding: '16px 24px', marginBottom: '32px',
            fontSize: '13px', color: 'var(--muted)', fontFamily: 'Jost, sans-serif',
          }}>
            The customer left feedback but did not approve a specific design.
          </div>
        )}

        {/* Design panels — only show when submission exists */}
        {submission && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '28px' }}>
            <DesignPanel
              designNum={1}
              name={project.design1_name}
              images={d1Images}
              feedback={submission.feedback_design1}
              pins={d1Pins}
              approved={approvedDesign === 1}
              allPins={frameNotes}
            />
            <DesignPanel
              designNum={2}
              name={project.design2_name}
              images={d2Images}
              feedback={submission.feedback_design2}
              pins={d2Pins}
              approved={approvedDesign === 2}
              allPins={frameNotes}
            />
          </div>
        )}

        {/* Show designs even without submission */}
        {!submission && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '28px' }}>
            {[
              { num: 1 as const, name: project.design1_name, images: d1Images },
              { num: 2 as const, name: project.design2_name, images: d2Images },
            ].map(d => (
              <div key={d.num} style={{ background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)' }}>Option {d.num === 1 ? 'One' : 'Two'}</div>
                  <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '20px', color: 'var(--ink)', marginTop: '2px' }}>{d.name}</div>
                </div>
                {d.images[0] && (
                  <img src={d.images[0]} alt={d.name} style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
