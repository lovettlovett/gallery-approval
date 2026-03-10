'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import { Project } from '@/lib/supabase'

// ── TYPES ──────────────────────────────────────────────────────────────────
type Annotation = {
  id: string
  imageIndex: number  // which image in the array this pin belongs to
  x: number           // percentage 0–100
  y: number           // percentage 0–100
  note: string
}

type DesignState = {
  approved: boolean
  overallFeedback: string
  annotations: Annotation[]
  activeImageIndex: number
  feedbackOpen: boolean
  feedbackSaved: boolean
}

function uid() { return Math.random().toString(36).slice(2, 9) }

// ── LIGHTBOX ───────────────────────────────────────────────────────────────
function Lightbox({ images, startIndex, title, onClose }: {
  images: string[]
  startIndex: number
  title: string
  onClose: () => void
}) {
  const [current, setCurrent] = useState(startIndex)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setCurrent(c => Math.min(c + 1, images.length - 1))
      if (e.key === 'ArrowLeft') setCurrent(c => Math.max(c - 1, 0))
    }
    document.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', handler); document.body.style.overflow = '' }
  }, [onClose, images.length])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(20,17,14,0.96)',
        zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '32px', cursor: 'zoom-out', animation: 'fadeIn 0.2s ease',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{ position: 'relative', maxWidth: '1200px', width: '100%', cursor: 'default', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        {/* Close */}
        <button onClick={onClose} style={{
          position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none',
          color: 'rgba(255,255,255,0.65)', cursor: 'pointer', fontFamily: 'Jost, sans-serif',
          fontSize: '12px', letterSpacing: '0.15em', textTransform: 'uppercase',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          Close
        </button>

        {/* Main image */}
        <div style={{ position: 'relative', width: '100%', animation: 'scaleIn 0.25s cubic-bezier(0.16,1,0.3,1)' }}>
          <img
            src={images[current]}
            alt={`${title} — image ${current + 1}`}
            style={{ width: '100%', maxHeight: '75vh', objectFit: 'contain', display: 'block', borderRadius: '2px' }}
          />

          {/* Prev arrow */}
          {current > 0 && (
            <button onClick={() => setCurrent(c => c - 1)} style={{
              position: 'absolute', left: '-20px', top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '50%', width: '44px', height: '44px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
              backdropFilter: 'blur(4px)', transition: 'background 0.15s',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
          )}

          {/* Next arrow */}
          {current < images.length - 1 && (
            <button onClick={() => setCurrent(c => c + 1)} style={{
              position: 'absolute', right: '-20px', top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '50%', width: '44px', height: '44px', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
              backdropFilter: 'blur(4px)', transition: 'background 0.15s',
            }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          )}
        </div>

        {/* Caption + counter */}
        <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '18px', color: 'rgba(255,255,255,0.55)', fontStyle: 'italic' }}>
            {title}
          </div>
          {images.length > 1 && (
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
              {current + 1} / {images.length}
            </div>
          )}
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
            {images.map((img, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                style={{
                  width: '64px', height: '48px', padding: 0, border: 'none', borderRadius: '2px',
                  cursor: 'pointer', overflow: 'hidden',
                  outline: current === i ? '2px solid var(--clay)' : '2px solid transparent',
                  outlineOffset: '2px', opacity: current === i ? 1 : 0.5,
                  transition: 'opacity 0.15s, outline 0.15s',
                }}
              >
                <img src={img} alt={`Thumbnail ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </button>
            ))}
          </div>
        )}

        {/* Keyboard hint */}
        {images.length > 1 && (
          <div style={{ marginTop: '12px', fontSize: '11px', color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
            ← → to navigate
          </div>
        )}
      </div>
    </div>
  )
}

// ── PIN POPUP ──────────────────────────────────────────────────────────────
function PinPopup({ annotation, index, onSave, onDelete, onClose }: {
  annotation: Annotation
  index: number
  onSave: (note: string) => void
  onDelete: () => void
  onClose: () => void
}) {
  const [text, setText] = useState(annotation.note)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 50) }, [])

  const flipX = annotation.x > 55
  const flipY = annotation.y > 60

  return (
    <div
      onClick={e => e.stopPropagation()}
      style={{
        position: 'absolute',
        left: flipX ? 'auto' : 'calc(100% + 10px)',
        right: flipX ? 'calc(100% + 10px)' : 'auto',
        top: flipY ? 'auto' : '0',
        bottom: flipY ? '0' : 'auto',
        width: '220px',
        background: 'white', border: '1px solid var(--border)', borderRadius: '6px',
        boxShadow: '0 8px 32px rgba(44,40,37,0.18)', zIndex: 20, overflow: 'hidden',
        animation: 'scaleIn 0.15s cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      <div style={{
        padding: '10px 12px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid var(--border)', background: 'var(--cream)',
      }}>
        <span style={{ fontSize: '11px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--sienna)', fontWeight: 500 }}>
          Note #{index + 1}
        </span>
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '16px', lineHeight: 1 }}>×</button>
      </div>
      <div style={{ padding: '10px 12px' }}>
        <textarea
          ref={inputRef}
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Add your note here…"
          rows={3}
          style={{
            width: '100%', border: '1px solid var(--border)', borderRadius: '3px',
            padding: '8px 10px', fontFamily: 'Jost, sans-serif', fontSize: '13px',
            fontWeight: 300, color: 'var(--charcoal)', resize: 'none', lineHeight: 1.5,
            outline: 'none', background: '#FDFAF7',
          }}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSave(text) }
            if (e.key === 'Escape') onClose()
          }}
        />
      </div>
      <div style={{ padding: '0 12px 10px', display: 'flex', gap: '6px', justifyContent: 'space-between' }}>
        <button onClick={onDelete} style={{
          background: 'none', border: '1px solid var(--border)', borderRadius: '3px',
          padding: '6px 10px', fontFamily: 'Jost, sans-serif', fontSize: '11px',
          letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--muted)', cursor: 'pointer',
        }}>Delete</button>
        <button onClick={() => onSave(text)} style={{
          background: 'var(--charcoal)', border: 'none', borderRadius: '3px',
          padding: '6px 14px', fontFamily: 'Jost, sans-serif', fontSize: '11px',
          letterSpacing: '0.1em', textTransform: 'uppercase', color: 'white', cursor: 'pointer',
        }}>Save</button>
      </div>
    </div>
  )
}

// ── ANNOTATABLE IMAGE ──────────────────────────────────────────────────────
function AnnotatableImage({ images, title, annotations, onChange, onExpand }: {
  images: string[]
  title: string
  annotations: Annotation[]
  onChange: (annotations: Annotation[]) => void
  onExpand: (index: number) => void
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [annotating, setAnnotating] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const currentAnnotations = annotations.filter(a => a.imageIndex === activeImageIndex)

  const handleImageClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!annotating) return
    if ((e.target as HTMLElement).closest('.pin-btn')) return
    const rect = containerRef.current!.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    const newPin: Annotation = { id: uid(), imageIndex: activeImageIndex, x, y, note: '' }
    onChange([...annotations, newPin])
    setActiveId(newPin.id)
  }, [annotating, annotations, onChange, activeImageIndex])

  const saveNote = (id: string, note: string) => {
    onChange(annotations.map(a => a.id === id ? { ...a, note } : a))
    setActiveId(null)
  }

  const deletePin = (id: string) => {
    onChange(annotations.filter(a => a.id !== id))
    setActiveId(null)
  }

  const totalPins = annotations.filter(a => a.note).length

  return (
    <div>
      {/* Main image with pins */}
      <div
        ref={containerRef}
        onClick={handleImageClick}
        style={{
          position: 'relative', aspectRatio: '4/3',
          background: 'var(--parchment)',
          cursor: annotating ? 'crosshair' : 'default',
          userSelect: 'none', overflow: 'visible',
        }}
      >
        {/* Clipped image layer */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <img
            src={images[activeImageIndex]}
            alt={`${title} — view ${activeImageIndex + 1}`}
            draggable={false}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', pointerEvents: 'none' }}
          />

          {/* Annotating hint */}
          {annotating && currentAnnotations.length === 0 && (
            <div style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(26,23,20,0.32)', pointerEvents: 'none',
            }}>
              <div style={{
                background: 'rgba(255,255,255,0.93)', borderRadius: '6px', padding: '12px 20px',
                fontFamily: 'Jost, sans-serif', fontSize: '13px', color: 'var(--charcoal)',
                letterSpacing: '0.04em', display: 'flex', alignItems: 'center', gap: '8px',
              }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--sienna)" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                </svg>
                Click anywhere to drop a pin
              </div>
            </div>
          )}

          {/* Expand button — always visible, top right */}
          {!annotating && (
            <button
              onClick={e => { e.stopPropagation(); onExpand(activeImageIndex) }}
              style={{
                position: 'absolute', top: '10px', right: '10px',
                background: 'rgba(26,23,20,0.55)', border: 'none', borderRadius: '3px',
                padding: '6px 10px', cursor: 'pointer', color: 'rgba(255,255,255,0.9)',
                display: 'flex', alignItems: 'center', gap: '5px',
                fontFamily: 'Jost, sans-serif', fontSize: '11px', letterSpacing: '0.12em',
                textTransform: 'uppercase', backdropFilter: 'blur(4px)',
                transition: 'background 0.15s',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
              Expand
            </button>
          )}
        </div>

        {/* Pins (outside clip so popups aren't cut) */}
        {currentAnnotations.map((ann, i) => (
          <div
            key={ann.id}
            style={{
              position: 'absolute',
              left: `${ann.x}%`, top: `${ann.y}%`,
              transform: 'translate(-50%, -100%)',
              zIndex: activeId === ann.id ? 21 : 10,
            }}
          >
            <button
              className="pin-btn"
              onClick={e => { e.stopPropagation(); setActiveId(activeId === ann.id ? null : ann.id) }}
              style={{
                width: '26px', height: '26px', borderRadius: '50% 50% 50% 0',
                transform: 'rotate(-45deg)',
                background: ann.note ? 'var(--sienna)' : 'var(--clay)',
                border: '2px solid white', boxShadow: '0 2px 8px rgba(44,40,37,0.35)',
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                outline: activeId === ann.id ? '2px solid var(--sienna)' : 'none',
                outlineOffset: '2px', transition: 'background 0.15s',
              }}
            >
              <span style={{
                transform: 'rotate(45deg)', fontSize: '11px', fontWeight: 600,
                color: 'white', fontFamily: 'Jost, sans-serif', lineHeight: 1,
              }}>
                {annotations.filter(a => a.note || a.id === ann.id).findIndex(a => a.id === ann.id) + 1}
              </span>
            </button>

            {activeId === ann.id && (
              <PinPopup
                annotation={ann}
                index={currentAnnotations.indexOf(ann)}
                onSave={note => saveNote(ann.id, note)}
                onDelete={() => deletePin(ann.id)}
                onClose={() => setActiveId(null)}
              />
            )}
          </div>
        ))}
      </div>

      {/* Thumbnail grid */}
      {images.length > 1 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${Math.min(images.length, 4)}, 1fr)`,
          gap: '4px', padding: '4px', background: 'var(--parchment)',
        }}>
          {images.map((img, i) => {
            const pinCount = annotations.filter(a => a.imageIndex === i && a.note).length
            return (
              <button
                key={i}
                onClick={() => { setActiveImageIndex(i); setActiveId(null) }}
                style={{
                  position: 'relative', aspectRatio: '4/3', padding: 0, border: 'none',
                  borderRadius: '2px', cursor: 'pointer', overflow: 'hidden',
                  outline: activeImageIndex === i ? '2px solid var(--sienna)' : '2px solid transparent',
                  outlineOffset: '1px', opacity: activeImageIndex === i ? 1 : 0.7,
                  transition: 'opacity 0.15s, outline 0.15s',
                }}
              >
                <img src={img} alt={`View ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                {pinCount > 0 && (
                  <div style={{
                    position: 'absolute', bottom: '4px', right: '4px',
                    background: 'var(--sienna)', color: 'white', borderRadius: '10px',
                    fontSize: '10px', fontWeight: 600, fontFamily: 'Jost, sans-serif',
                    padding: '1px 6px', lineHeight: 1.6,
                  }}>{pinCount}</div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Toolbar */}
      <div style={{
        padding: '12px 16px', background: annotating ? 'rgba(158,107,69,0.06)' : 'var(--cream)',
        borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', transition: 'background 0.2s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => { setAnnotating(a => !a); setActiveId(null) }}
            style={{
              display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 14px',
              borderRadius: '3px',
              border: annotating ? '1px solid var(--sienna)' : '1px solid var(--border)',
              background: annotating ? 'rgba(158,107,69,0.1)' : 'white',
              color: annotating ? 'var(--sienna)' : 'var(--charcoal)',
              fontFamily: 'Jost, sans-serif', fontSize: '12px', fontWeight: 500,
              letterSpacing: '0.1em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.15s',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            {annotating ? 'Done adding pins' : 'Add pins'}
          </button>
          {totalPins > 0 && (
            <span style={{ fontSize: '12px', color: 'var(--muted)', letterSpacing: '0.04em' }}>
              {totalPins} {totalPins === 1 ? 'pin' : 'pins'} total
            </span>
          )}
        </div>
        {annotations.length > 0 && (
          <button
            onClick={() => { onChange([]); setActiveId(null) }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px',
              color: 'var(--muted)', fontFamily: 'Jost, sans-serif',
              letterSpacing: '0.06em', textDecoration: 'underline', textUnderlineOffset: '2px',
            }}
          >Clear all pins</button>
        )}
      </div>

      {/* Pin notes summary */}
      {annotations.filter(a => a.note).length > 0 && (
        <div style={{ borderTop: '1px solid var(--border)', padding: '14px 16px', background: '#FDFBF8' }}>
          <div style={{ fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '10px' }}>
            Your Pin Notes
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {annotations.filter(a => a.note).map((ann, i) => (
              <div key={ann.id} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <div style={{
                  width: '20px', height: '20px', borderRadius: '50% 50% 50% 0',
                  transform: 'rotate(-45deg)', background: 'var(--sienna)', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: '1px',
                }}>
                  <span style={{ transform: 'rotate(45deg)', fontSize: '10px', fontWeight: 600, color: 'white', fontFamily: 'Jost, sans-serif' }}>{i + 1}</span>
                </div>
                <div>
                  {images.length > 1 && (
                    <div style={{ fontSize: '10px', color: 'var(--muted)', letterSpacing: '0.08em', marginBottom: '2px' }}>
                      Image {ann.imageIndex + 1}
                    </div>
                  )}
                  <p style={{ fontSize: '13px', color: 'var(--charcoal)', lineHeight: 1.5, margin: 0, fontWeight: 300 }}>{ann.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── DESIGN CARD ────────────────────────────────────────────────────────────
function DesignCard({ designNum, title, images, state, onChange, onExpand }: {
  designNum: 1 | 2
  title: string
  images: string[]
  state: DesignState
  onChange: (updated: Partial<DesignState>) => void
  onExpand: (imageIndex: number) => void
}) {
  const saveFeedback = () => {
    onChange({ feedbackSaved: true })
    setTimeout(() => onChange({ feedbackSaved: false }), 3000)
  }

  return (
    <div style={{
      background: '#FDFAF7',
      border: `1px solid ${state.approved ? '#4A7C59' : 'var(--border)'}`,
      borderRadius: '4px', overflow: 'visible',
      boxShadow: state.approved
        ? '0 0 0 2px rgba(74,124,89,0.15), 0 4px 40px rgba(44,40,37,0.10)'
        : '0 4px 40px rgba(44,40,37,0.07)',
      transition: 'box-shadow 0.3s, border-color 0.3s',
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 24px 16px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', borderBottom: '1px solid var(--border)',
      }}>
        <div>
          <div style={{ fontSize: '11px', letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--muted)' }}>
            Option {designNum === 1 ? 'One' : 'Two'}
          </div>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', fontWeight: 400, color: 'var(--ink)', marginTop: '2px' }}>
            {title}
          </div>
        </div>
        <div style={{
          fontSize: '10px', letterSpacing: '0.12em', textTransform: 'uppercase',
          padding: '5px 12px', borderRadius: '20px', fontWeight: 500,
          background: state.approved ? 'rgba(74,124,89,0.12)' : 'var(--parchment)',
          color: state.approved ? '#4A7C59' : 'var(--muted)', transition: 'all 0.2s',
        }}>
          {state.approved ? 'Approved' : 'Awaiting Review'}
        </div>
      </div>

      <AnnotatableImage
        images={images}
        title={title}
        annotations={state.annotations}
        onChange={annotations => onChange({ annotations })}
        onExpand={onExpand}
      />

      {/* Actions */}
      <div style={{ padding: '16px 24px', display: 'flex', gap: '10px', borderTop: '1px solid var(--border)' }}>
        <button
          onClick={() => onChange({ approved: !state.approved })}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            padding: '10px 20px', borderRadius: '3px', border: 'none', cursor: 'pointer',
            fontFamily: 'Jost, sans-serif', fontSize: '12px', fontWeight: 500,
            letterSpacing: '0.12em', textTransform: 'uppercase', transition: 'all 0.2s',
            background: '#4A7C59', color: 'white',
            boxShadow: state.approved ? '0 0 0 3px rgba(74,124,89,0.25)' : 'none',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          {state.approved ? 'Approved ✓' : 'Approve This Design'}
        </button>
        <button
          onClick={() => onChange({ feedbackOpen: !state.feedbackOpen })}
          style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '7px',
            padding: '10px 20px', borderRadius: '3px', cursor: 'pointer',
            fontFamily: 'Jost, sans-serif', fontSize: '12px', fontWeight: 500,
            letterSpacing: '0.12em', textTransform: 'uppercase', transition: 'all 0.2s',
            background: state.feedbackOpen ? 'var(--parchment)' : 'transparent',
            color: 'var(--charcoal)', border: '1px solid var(--border)',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          Overall Notes
        </button>
      </div>

      {/* Overall feedback */}
      {state.feedbackOpen && (
        <div style={{
          borderTop: '1px solid var(--border)', background: '#FDFBF8',
          padding: '20px 24px', animation: 'slideDown 0.2s ease',
        }}>
          <div style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: '10px' }}>
            Overall Notes on This Design
          </div>
          <textarea
            value={state.overallFeedback}
            onChange={e => onChange({ overallFeedback: e.target.value })}
            placeholder="Any overall impressions — the feel, colour palette, arrangement…"
            style={{
              width: '100%', border: '1px solid var(--border)', background: 'white',
              borderRadius: '3px', padding: '12px 14px', fontFamily: 'Jost, sans-serif',
              fontSize: '14px', fontWeight: 300, color: 'var(--charcoal)', resize: 'vertical',
              minHeight: '88px', lineHeight: 1.6, outline: 'none',
            }}
          />
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {state.feedbackSaved
              ? <span style={{ fontSize: '12px', color: '#4A7C59', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  Saved
                </span>
              : <span />}
            <button onClick={saveFeedback} style={{
              background: 'var(--charcoal)', color: 'var(--cream)', border: 'none',
              borderRadius: '3px', padding: '9px 22px', fontFamily: 'Jost, sans-serif',
              fontSize: '12px', fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', cursor: 'pointer',
            }}>Save</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── MAIN PAGE ──────────────────────────────────────────────────────────────
export default function ApprovePage() {
  const params = useParams()
  const token = params.token as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [lightbox, setLightbox] = useState<{ images: string[]; startIndex: number; title: string } | null>(null)

  const defaultState = (): DesignState => ({
    approved: false, overallFeedback: '', annotations: [],
    activeImageIndex: 0, feedbackOpen: false, feedbackSaved: false,
  })
  const [design1, setDesign1] = useState<DesignState>(defaultState())
  const [design2, setDesign2] = useState<DesignState>(defaultState())

  useEffect(() => {
    if (!token) return
    fetch(`/api/projects?token=${token}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: Project) => {
        // Support both old single-URL format and new array format
        if (!data.design1_image_urls) {
          (data as any).design1_image_urls = [(data as any).design1_image_url].filter(Boolean)
        }
        if (!data.design2_image_urls) {
          (data as any).design2_image_urls = [(data as any).design2_image_url].filter(Boolean)
        }
        setProject(data)
        setLoading(false)
      })
      .catch(() => { setNotFound(true); setLoading(false) })
  }, [token])

  const handleSubmit = async () => {
    if (!project) return
    setSubmitting(true)
    const approvedDesign = design1.approved ? 1 : design2.approved ? 2 : null
    const frameNotes = [
      ...design1.annotations.filter(a => a.note).map(a => ({ design: 1, imageIndex: a.imageIndex, x: a.x, y: a.y, note: a.note })),
      ...design2.annotations.filter(a => a.note).map(a => ({ design: 2, imageIndex: a.imageIndex, x: a.x, y: a.y, note: a.note })),
    ]

    const res = await fetch('/api/approve', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        project_id: project.id,
        approved_design: approvedDesign,
        feedback_design1: design1.overallFeedback,
        feedback_design2: design2.overallFeedback,
        frame_notes: frameNotes,
      }),
    })

    if (res.ok) setSubmitted(true)
    else alert('Something went wrong. Please try again.')
    setSubmitting(false)
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', color: 'var(--muted)', fontStyle: 'italic' }}>Loading your proposals…</div>
    </div>
  )

  if (notFound) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', padding: '48px', textAlign: 'center' }}>
      <div>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '36px', color: 'var(--ink)', marginBottom: '12px' }}>Proposal not found</div>
        <p style={{ color: 'var(--muted)', fontSize: '15px' }}>Please check the link your framer sent you, or get in touch if you need help.</p>
      </div>
    </div>
  )

  if (submitted) return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', padding: '48px', textAlign: 'center' }}>
      <div style={{ width: '64px', height: '64px', background: 'rgba(74,124,89,0.12)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '28px' }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4A7C59" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
      </div>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '42px', fontWeight: 300, color: 'var(--ink)', marginBottom: '16px' }}>
        Response <em style={{ fontStyle: 'italic', color: 'var(--sienna)' }}>received.</em>
      </div>
      <p style={{ fontSize: '15px', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '440px' }}>
        Thank you, {project?.customer_name}! We've got your feedback and will be in touch within one business day.
      </p>
    </div>
  )

  if (project?.status === 'submitted') return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)', padding: '48px', textAlign: 'center' }}>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '36px', color: 'var(--ink)', marginBottom: '12px' }}>Already submitted</div>
      <p style={{ color: 'var(--muted)', fontSize: '15px' }}>We've already received your response for this project. Reach out if you need to make any changes.</p>
    </div>
  )

  return (
    <>
      {lightbox && (
        <Lightbox
          images={lightbox.images}
          startIndex={lightbox.startIndex}
          title={lightbox.title}
          onClose={() => setLightbox(null)}
        />
      )}

      <header style={{
        background: '#FDFAF7', borderBottom: '1px solid var(--border)',
        padding: '0 48px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: '72px',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', fontWeight: 400, letterSpacing: '0.06em', color: 'var(--ink)' }}>
          Frame <span style={{ color: 'var(--sienna)', fontStyle: 'italic' }}>&</span> Form
        </div>
        <div style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--muted)' }}>
          Gallery Wall Approval
        </div>
      </header>

      <div style={{ padding: '64px 48px 40px', maxWidth: '760px' }}>
        <div style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          Your Proposals Are Ready
          <span style={{ display: 'block', height: '1px', width: '40px', background: 'var(--clay)', opacity: 0.5 }} />
        </div>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(32px, 5vw, 50px)', fontWeight: 300, lineHeight: 1.15, color: 'var(--ink)', marginBottom: '20px' }}>
          Hello, <em style={{ fontStyle: 'italic', color: 'var(--sienna)' }}>{project?.customer_name}.</em>
          <br />Here are your gallery wall designs.
        </h1>
        <p style={{ fontSize: '15px', lineHeight: 1.75, color: 'var(--muted)', maxWidth: '560px', marginBottom: project?.customer_note ? '28px' : '0' }}>
          Review each design below. Click <strong style={{ fontWeight: 500, color: 'var(--charcoal)' }}>Expand</strong> for a full-screen view, or <strong style={{ fontWeight: 500, color: 'var(--charcoal)' }}>Add pins</strong> to drop notes directly onto specific areas.
        </p>

        {project?.customer_note && (
          <div style={{
            background: '#FDFAF7', border: '1px solid var(--border)', borderLeft: '3px solid var(--clay)',
            borderRadius: '0 4px 4px 0', padding: '18px 22px', maxWidth: '560px',
          }}>
            <div style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--clay)', marginBottom: '8px', fontWeight: 500 }}>
              A note from your framer
            </div>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--charcoal)', margin: 0, fontWeight: 300 }}>
              {project.customer_note}
            </p>
          </div>
        )}
      </div>

      <section style={{ padding: '0 48px 64px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px' }}>
          <DesignCard
            designNum={1}
            title={project!.design1_name}
            images={project!.design1_image_urls}
            state={design1}
            onChange={updates => setDesign1(prev => ({ ...prev, ...updates }))}
            onExpand={i => setLightbox({ images: project!.design1_image_urls, startIndex: i, title: project!.design1_name })}
          />
          <DesignCard
            designNum={2}
            title={project!.design2_name}
            images={project!.design2_image_urls}
            state={design2}
            onChange={updates => setDesign2(prev => ({ ...prev, ...updates }))}
            onExpand={i => setLightbox({ images: project!.design2_image_urls, startIndex: i, title: project!.design2_name })}
          />
        </div>
      </section>

      <section style={{ padding: '0 48px 80px' }}>
        <div style={{
          background: 'var(--ink)', color: 'var(--cream)', borderRadius: '4px',
          padding: '40px 48px', display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', gap: '32px', flexWrap: 'wrap',
        }}>
          <div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '30px', fontWeight: 300, lineHeight: 1.2, marginBottom: '8px' }}>
              Ready to <em style={{ fontStyle: 'italic', color: 'var(--clay)' }}>send your response?</em>
            </h2>
            <p style={{ fontSize: '14px', color: 'rgba(247,243,238,0.55)', maxWidth: '480px', lineHeight: 1.65 }}>
              Once you submit, your framer will receive your approval and all pin notes and will be in touch within one business day.
            </p>
          </div>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              background: submitting ? 'var(--muted)' : 'var(--clay)', color: 'white', border: 'none',
              borderRadius: '3px', padding: '16px 36px', fontFamily: 'Jost, sans-serif',
              fontSize: '12px', fontWeight: 500, letterSpacing: '0.16em', textTransform: 'uppercase',
              cursor: submitting ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', transition: 'background 0.2s',
            }}
          >
            {submitting ? 'Submitting…' : 'Submit My Response'}
          </button>
        </div>
      </section>
    </>
  )
}
