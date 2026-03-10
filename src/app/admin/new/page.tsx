'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

// ── TYPES ──────────────────────────────────────────────────────────────────
type UploadedImage = {
  file: File
  previewUrl: string
  uploadedUrl: string | null
  uploading: boolean
  error: string | null
}

// ── IMAGE UPLOADER ─────────────────────────────────────────────────────────
function ImageUploader({ designNum, images, onChange }: {
  designNum: 1 | 2
  images: UploadedImage[]
  onChange: (images: UploadedImage[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const uploadToSupabase = async (file: File): Promise<string | null> => {
    const ext = file.name.split('.').pop()
    const filename = `design${designNum}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage.from('designs').upload(filename, file, { upsert: false })
    if (error) { console.error('Upload error:', error); return null }
    const { data } = supabase.storage.from('designs').getPublicUrl(filename)
    return data.publicUrl
  }

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const newImages: UploadedImage[] = Array.from(files).map(file => ({
      file,
      previewUrl: URL.createObjectURL(file),
      uploadedUrl: null,
      uploading: true,
      error: null,
    }))
    onChange([...images, ...newImages])

    // Upload each file
    const uploaded = await Promise.all(
      newImages.map(async (img) => {
        const url = await uploadToSupabase(img.file)
        return { ...img, uploadedUrl: url, uploading: false, error: url ? null : 'Upload failed' }
      })
    )

    onChange([...images, ...uploaded])
  }

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index)
    onChange(updated)
  }

  const moveImage = (from: number, to: number) => {
    const updated = [...images]
    const [moved] = updated.splice(from, 1)
    updated.splice(to, 0, moved)
    onChange(updated)
  }

  return (
    <div>
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer.files) }}
        style={{
          border: `2px dashed ${dragging ? 'var(--sienna)' : 'var(--border)'}`,
          borderRadius: '4px', padding: '32px 24px', textAlign: 'center', cursor: 'pointer',
          background: dragging ? 'rgba(158,107,69,0.05)' : 'var(--cream)',
          transition: 'all 0.2s',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={e => handleFiles(e.target.files)}
        />
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--clay)" strokeWidth="1.5" style={{ margin: '0 auto 12px' }}>
          <rect x="3" y="3" width="18" height="18" rx="2"/><path d="m3 9 5-5 4 4 3-3 6 6"/><circle cx="8.5" cy="7.5" r="1.5"/>
        </svg>
        <div style={{ fontFamily: 'Jost, sans-serif', fontSize: '13px', color: 'var(--charcoal)', marginBottom: '4px' }}>
          Drop images here or <span style={{ color: 'var(--sienna)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>browse</span>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--muted)', letterSpacing: '0.04em' }}>
          JPG, PNG — multiple files supported
        </div>
      </div>

      {/* Image previews */}
      {images.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '8px', marginTop: '12px' }}>
          {images.map((img, i) => (
            <div
              key={i}
              style={{
                position: 'relative', aspectRatio: '4/3', borderRadius: '3px',
                overflow: 'hidden', background: 'var(--parchment)',
                border: '1px solid var(--border)',
              }}
            >
              <img
                src={img.previewUrl}
                alt={`Upload ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />

              {/* Uploading spinner */}
              {img.uploading && (
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(26,23,20,0.5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <div style={{
                    width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', borderRadius: '50%',
                    animation: 'spin 0.7s linear infinite',
                  }} />
                </div>
              )}

              {/* Error */}
              {img.error && (
                <div style={{
                  position: 'absolute', inset: 0, background: 'rgba(180,40,40,0.7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', color: 'white', padding: '4px',
                }}>
                  Failed
                </div>
              )}

              {/* Success indicator */}
              {img.uploadedUrl && !img.uploading && (
                <div style={{
                  position: 'absolute', top: '4px', left: '4px', background: 'rgba(74,124,89,0.9)',
                  borderRadius: '50%', width: '18px', height: '18px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                </div>
              )}

              {/* Order badge */}
              <div style={{
                position: 'absolute', bottom: '4px', left: '4px',
                background: 'rgba(26,23,20,0.65)', color: 'white',
                borderRadius: '3px', fontSize: '10px', fontFamily: 'Jost, sans-serif',
                fontWeight: 500, padding: '1px 5px',
              }}>{i + 1}</div>

              {/* Controls */}
              <div style={{
                position: 'absolute', top: '4px', right: '4px',
                display: 'flex', flexDirection: 'column', gap: '3px',
              }}>
                {i > 0 && (
                  <button
                    onClick={() => moveImage(i, i - 1)}
                    title="Move left"
                    style={{
                      width: '20px', height: '20px', background: 'rgba(26,23,20,0.65)',
                      border: 'none', borderRadius: '3px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                    }}
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
                  </button>
                )}
                <button
                  onClick={() => removeImage(i)}
                  title="Remove"
                  style={{
                    width: '20px', height: '20px', background: 'rgba(180,40,40,0.75)',
                    border: 'none', borderRadius: '3px', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                  }}
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

// ── FORM FIELD ─────────────────────────────────────────────────────────────
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <label style={{
        display: 'block', fontSize: '11px', letterSpacing: '0.16em',
        textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: hint ? '4px' : '10px', fontWeight: 500,
      }}>{label}</label>
      {hint && <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '10px', lineHeight: 1.5 }}>{hint}</p>}
      {children}
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--border)', background: 'white',
  borderRadius: '3px', padding: '11px 14px', fontFamily: 'Jost, sans-serif',
  fontSize: '14px', fontWeight: 300, color: 'var(--charcoal)', outline: 'none',
  transition: 'border-color 0.2s',
}

// ── SUCCESS SCREEN ─────────────────────────────────────────────────────────
function SuccessScreen({ customerName, approvalUrl, onCreateAnother }: {
  customerName: string
  approvalUrl: string
  onCreateAnother: () => void
}) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(approvalUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <div style={{ maxWidth: '560px', margin: '80px auto', padding: '0 24px', textAlign: 'center' }}>
      <div style={{
        width: '64px', height: '64px', background: 'rgba(74,124,89,0.12)', borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px',
      }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#4A7C59" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
      </div>

      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '38px', fontWeight: 300, color: 'var(--ink)', marginBottom: '12px' }}>
        Proposal <em style={{ fontStyle: 'italic', color: 'var(--sienna)' }}>created.</em>
      </div>
      <p style={{ fontSize: '15px', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '40px' }}>
        The proposal for <strong style={{ color: 'var(--charcoal)', fontWeight: 500 }}>{customerName}</strong> is ready. Copy the approval link below and send it to them.
      </p>

      {/* Link box */}
      <div style={{
        background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px',
        padding: '20px 24px', marginBottom: '24px', textAlign: 'left',
      }}>
        <div style={{ fontSize: '10px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '10px' }}>
          Customer Approval Link
        </div>
        <div style={{
          fontFamily: 'Jost, sans-serif', fontSize: '13px', color: 'var(--charcoal)',
          wordBreak: 'break-all', lineHeight: 1.5, marginBottom: '14px',
        }}>
          {approvalUrl}
        </div>
        <button
          onClick={copy}
          style={{
            display: 'flex', alignItems: 'center', gap: '7px', width: '100%',
            justifyContent: 'center', padding: '11px', borderRadius: '3px',
            border: 'none', cursor: 'pointer', fontFamily: 'Jost, sans-serif',
            fontSize: '12px', fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
            background: copied ? '#4A7C59' : 'var(--ink)', color: 'white', transition: 'background 0.2s',
          }}
        >
          {copied
            ? <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied to clipboard!</>
            : <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy Link</>
          }
        </button>
      </div>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button
          onClick={onCreateAnother}
          style={{
            padding: '11px 24px', borderRadius: '3px', border: '1px solid var(--border)',
            background: 'white', fontFamily: 'Jost, sans-serif', fontSize: '12px',
            fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
            cursor: 'pointer', color: 'var(--charcoal)',
          }}
        >Create Another</button>
        <Link href="/admin" style={{
          padding: '11px 24px', borderRadius: '3px', border: 'none',
          background: 'var(--parchment)', fontFamily: 'Jost, sans-serif', fontSize: '12px',
          fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase',
          cursor: 'pointer', color: 'var(--charcoal)', textDecoration: 'none',
          display: 'inline-block',
        }}>View All Projects</Link>
      </div>
    </div>
  )
}

// ── MAIN FORM PAGE ─────────────────────────────────────────────────────────
export default function NewProposalPage() {
  const router = useRouter()

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_note: '',
    design1_name: '',
    design2_name: '',
  })
  const [design1Images, setDesign1Images] = useState<UploadedImage[]>([])
  const [design2Images, setDesign2Images] = useState<UploadedImage[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ customerName: string; approvalUrl: string } | null>(null)

  const set = (field: string, value: string) => setForm(prev => ({ ...prev, [field]: value }))

  const isUploading = [...design1Images, ...design2Images].some(img => img.uploading)
  const hasUploadErrors = [...design1Images, ...design2Images].some(img => img.error)

  const handleSubmit = async () => {
    setError(null)

    if (!form.customer_name || !form.customer_email || !form.design1_name || !form.design2_name) {
      setError('Please fill in all required fields.')
      return
    }
    if (isUploading) {
      setError('Please wait for all images to finish uploading.')
      return
    }
    if (hasUploadErrors) {
      setError('Some images failed to upload. Please remove them and try again.')
      return
    }

    setSubmitting(true)

    const design1_image_urls = design1Images.map(img => img.uploadedUrl).filter(Boolean) as string[]
    const design2_image_urls = design2Images.map(img => img.uploadedUrl).filter(Boolean) as string[]

    const res = await fetch('/api/admin/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        design1_image_urls,
        design2_image_urls,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Something went wrong. Please try again.')
      setSubmitting(false)
      return
    }

    const baseUrl = window.location.origin
    setSuccess({
      customerName: form.customer_name,
      approvalUrl: `${baseUrl}/approve/${data.token}`,
    })
    setSubmitting(false)
  }

  const resetForm = () => {
    setForm({ customer_name: '', customer_email: '', customer_note: '', design1_name: '', design2_name: '' })
    setDesign1Images([])
    setDesign2Images([])
    setSuccess(null)
    setError(null)
  }

  if (success) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <header style={{
        background: '#FDFAF7', borderBottom: '1px solid var(--border)',
        padding: '0 48px', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', height: '72px',
      }}>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', fontWeight: 400, letterSpacing: '0.06em', color: 'var(--ink)' }}>
          Frame <span style={{ color: 'var(--sienna)', fontStyle: 'italic' }}>&</span> Form
          <span style={{ fontFamily: 'Jost, sans-serif', fontSize: '12px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)', marginLeft: '16px', fontWeight: 400 }}>Internal</span>
        </div>
        <Link href="/admin" style={{ fontSize: '12px', color: 'var(--muted)', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none' }}>
          ← All Projects
        </Link>
      </header>
      <SuccessScreen
        customerName={success.customerName}
        approvalUrl={success.approvalUrl}
        onCreateAnother={resetForm}
      />
    </div>
  )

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
        <Link href="/admin" style={{ fontSize: '12px', color: 'var(--muted)', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em', textTransform: 'uppercase', textDecoration: 'none' }}>
          ← All Projects
        </Link>
      </header>

      <div style={{ maxWidth: '760px', margin: '0 auto', padding: '56px 48px 80px' }}>
        {/* Title */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--sienna)', marginBottom: '12px' }}>
            New Proposal
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '40px', fontWeight: 300, color: 'var(--ink)', lineHeight: 1.15 }}>
            Create a gallery wall proposal
          </h1>
        </div>

        {/* ── SECTION: Customer ── */}
        <div style={{ marginBottom: '48px', paddingBottom: '48px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: '13px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--charcoal)', marginBottom: '24px', fontWeight: 500 }}>
            Customer Details
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <Field label="Customer Name *">
              <input
                style={inputStyle}
                placeholder="Sarah Johnson"
                value={form.customer_name}
                onChange={e => set('customer_name', e.target.value)}
              />
            </Field>
            <Field label="Customer Email *">
              <input
                style={inputStyle}
                type="email"
                placeholder="sarah@example.com"
                value={form.customer_email}
                onChange={e => set('customer_email', e.target.value)}
              />
            </Field>
          </div>

          <Field
            label="Note to Customer"
            hint="This message will appear at the top of the customer's approval page, above the designs."
          >
            <textarea
              style={{ ...inputStyle, minHeight: '100px', resize: 'vertical', lineHeight: 1.6 }}
              placeholder="Hi Sarah! We loved working on your space. Here are two directions we think would work beautifully…"
              value={form.customer_note}
              onChange={e => set('customer_note', e.target.value)}
            />
          </Field>
        </div>

        {/* ── SECTION: Designs ── */}
        <div style={{ marginBottom: '48px' }}>
          <div style={{ fontSize: '13px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--charcoal)', marginBottom: '24px', fontWeight: 500 }}>
            Design Proposals
          </div>

          {/* Design 1 */}
          <div style={{
            background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px',
            padding: '28px', marginBottom: '20px',
          }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '4px' }}>Option One</div>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', color: 'var(--ink)', marginBottom: '20px' }}>Design 1</div>

            <Field label="Design Name *">
              <input
                style={inputStyle}
                placeholder="e.g. The Symmetrical Edit"
                value={form.design1_name}
                onChange={e => set('design1_name', e.target.value)}
              />
            </Field>

            <Field label="Design Images" hint="Upload one or more images for this design. The first image will be shown by default.">
              <ImageUploader
                designNum={1}
                images={design1Images}
                onChange={setDesign1Images}
              />
            </Field>
          </div>

          {/* Design 2 */}
          <div style={{
            background: '#FDFAF7', border: '1px solid var(--border)', borderRadius: '4px',
            padding: '28px',
          }}>
            <div style={{ fontSize: '11px', letterSpacing: '0.16em', textTransform: 'uppercase', color: 'var(--muted)', marginBottom: '4px' }}>Option Two</div>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '22px', color: 'var(--ink)', marginBottom: '20px' }}>Design 2</div>

            <Field label="Design Name *">
              <input
                style={inputStyle}
                placeholder="e.g. The Organic Cluster"
                value={form.design2_name}
                onChange={e => set('design2_name', e.target.value)}
              />
            </Field>

            <Field label="Design Images" hint="Upload one or more images for this design. The first image will be shown by default.">
              <ImageUploader
                designNum={2}
                images={design2Images}
                onChange={setDesign2Images}
              />
            </Field>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: 'rgba(180,40,40,0.08)', border: '1px solid rgba(180,40,40,0.2)',
            borderRadius: '3px', padding: '12px 16px', marginBottom: '20px',
            fontSize: '13px', color: '#b42828', fontFamily: 'Jost, sans-serif',
          }}>
            {error}
          </div>
        )}

        {/* Submit */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Link href="/admin" style={{ fontSize: '13px', color: 'var(--muted)', fontFamily: 'Jost, sans-serif', textDecoration: 'none', letterSpacing: '0.04em' }}>
            Cancel
          </Link>
          <button
            onClick={handleSubmit}
            disabled={submitting || isUploading}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: submitting || isUploading ? 'var(--muted)' : 'var(--ink)',
              color: 'white', border: 'none', borderRadius: '3px',
              padding: '14px 36px', fontFamily: 'Jost, sans-serif',
              fontSize: '12px', fontWeight: 500, letterSpacing: '0.16em',
              textTransform: 'uppercase', cursor: submitting || isUploading ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {isUploading
              ? 'Uploading images…'
              : submitting
              ? 'Creating proposal…'
              : 'Create Proposal'
            }
          </button>
        </div>
      </div>
    </div>
  )
}
