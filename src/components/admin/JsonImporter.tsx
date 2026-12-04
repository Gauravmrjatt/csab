'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  IMPORTER_CONFIGS,
  blockImportability,
  buildAiPrompt,
  buildJsonSkeleton,
  normalizeRichTextFields,
  validateImportPayload,
} from './importerConfig'
import type { ImporterConfig } from './importerConfig'

type SelectOption = {
  id: string
  name: string
}

const inputStyles: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '4px',
  border: '1px solid var(--theme-elevation-300)',
  background: 'var(--theme-input-bg)',
  color: 'var(--theme-text)',
  fontFamily: 'var(--font-mono)',
  fontSize: '0.85rem',
  lineHeight: '1.5',
  boxSizing: 'border-box',
}

const buttonStyles: React.CSSProperties = {
  padding: '0.5rem 1.25rem',
  borderRadius: '4px',
  border: 'none',
  fontWeight: 600,
  cursor: 'pointer',
  fontSize: '0.85rem',
  color: '#fff',
  background: 'var(--theme-elevation-500)',
  whiteSpace: 'nowrap',
}

const hintStyles: React.CSSProperties = {
  margin: '0 0 0.75rem',
  fontSize: '0.8rem',
  color: 'var(--theme-elevation-600)',
  lineHeight: 1.5,
}

export const JsonImporter: React.FC<{ configKey: string }> = ({ configKey }) => {
  const config: ImporterConfig = IMPORTER_CONFIGS[configKey]

  const [selected, setSelected] = useState<string[]>(() =>
    config.defaultBlocks.filter((type) =>
      config.blocks.some((b) => b.type === type && blockImportability(b).importable),
    ),
  )
  const [copiedKey, setCopiedKey] = useState<'prompt' | 'skeleton' | null>(null)
  const [jsonText, setJsonText] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')
  const [selectValue, setSelectValue] = useState('')
  const [options, setOptions] = useState<SelectOption[]>([])
  const [optionsError, setOptionsError] = useState(false)
  const [saveAsDraft, setSaveAsDraft] = useState(true)

  const skeleton = useMemo(() => buildJsonSkeleton(config, selected), [config, selected])
  const prompt = useMemo(() => buildAiPrompt(config, selected), [config, selected])

  useEffect(() => {
    if (!config.requireSelect) return
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch(config.requireSelect!.apiPath, { credentials: 'include' })
        const data = await res.json()
        if (!cancelled) setOptions((data.docs || []).map((d: any) => ({ id: d.id, name: d.name })))
      } catch {
        if (!cancelled) setOptionsError(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [config.requireSelect])

  const toggleBlock = (type: string) => {
    setSelected((current) =>
      current.includes(type) ? current.filter((t) => t !== type) : [...current, type],
    )
  }

  const copy = async (text: string, key: 'prompt' | 'skeleton') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {
      const el = document.getElementById(
        key === 'prompt' ? 'ai-prompt-preview' : 'json-structure-preview',
      ) as HTMLTextAreaElement | null
      if (el) {
        el.focus()
        el.select()
        try {
          document.execCommand('copy')
          setCopiedKey(key)
          setTimeout(() => setCopiedKey(null), 2000)
        } catch {}
      }
    }
  }

  const handleImport = async () => {
    setStatus('loading')
    setMessage('')

    let data: any
    try {
      data = JSON.parse(jsonText)
    } catch {
      setStatus('error')
      setMessage('Invalid JSON format. Check your syntax.')
      return
    }

    const missing = config.requiredFields.filter((f) => !data[f])
    if (missing.length > 0) {
      setStatus('error')
      setMessage(`Missing required field${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}.`)
      return
    }

    const blockError = validateImportPayload(config, data)
    if (blockError) {
      setStatus('error')
      setMessage(blockError)
      return
    }

    if (config.requireSelect) {
      if (!selectValue) {
        setStatus('error')
        setMessage(`Select a ${config.requireSelect.label} before importing.`)
        return
      }
      data[config.requireSelect.field] = selectValue
    }

    if (config.h1BlockTypes.length > 0) {
      const h1Blocks = (data[config.blocksField] || []).filter((b: any) =>
        config.h1BlockTypes.includes(b?.blockType),
      )
      if (h1Blocks.length > 1) {
        setStatus('error')
        setMessage(
          `Found ${h1Blocks.length} ${h1Blocks[0].blockType} block(s). A ${config.entityNoun} must have at most ONE for a single H1 (SEO).`,
        )
        return
      }
    }

    if (!data.slug && data.title) {
      data.slug = data.title
        .toLowerCase()
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    }

    if (saveAsDraft) {
      data.status = 'draft'
      if (config.hasDrafts) data._status = 'draft'
    }

    if (data.seo?.keywords && Array.isArray(data.seo.keywords)) {
      if (typeof data.seo.keywords[0] === 'string') {
        data.seo.keywords = data.seo.keywords.map((kw: string) => ({ keyword: kw }))
      }
    }

    // Payload's rich text editor crashes on plain-string values, so convert them
    // to Lexical (or drop them) before anything is stored.
    normalizeRichTextFields(config, data)

    try {
      const res = await fetch(`/api/${config.apiSlug}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        let errMsg = `Error ${res.status}`
        try {
          const errRes = await res.json()
          errMsg = errRes.errors?.[0]?.message || errRes.message || errMsg
        } catch {}
        throw new Error(errMsg)
      }

      const doc = await res.json()
      const docId = doc.doc?.id || doc.id

      if (docId) {
        window.location.href = `/admin/collections/${config.apiSlug}/${docId}`
      } else {
        setStatus('success')
        setMessage(`${config.entityNoun} created!`)
      }
    } catch (e: any) {
      setStatus('error')
      setMessage(e.message)
    }
  }

  const sectionLabel = config.apiSlug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  const importable = config.blocks.filter((b) => blockImportability(b).importable)
  const allSelected = selected.length === importable.length

  return (
    <div
      style={{
        marginBottom: '1.5rem',
        border: '1px solid var(--theme-elevation-200)',
        borderRadius: '4px',
        overflow: 'hidden',
      }}
    >
      <details>
        <summary
          style={{
            padding: '0.75rem 1rem',
            cursor: 'pointer',
            fontWeight: 600,
            fontSize: '0.95rem',
            background: 'var(--theme-elevation-50)',
            borderBottom: '1px solid var(--theme-elevation-200)',
            userSelect: 'none',
          }}
        >
          Import {sectionLabel} from JSON
        </summary>
        <div style={{ padding: '1rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              marginBottom: '0.5rem',
            }}
          >
            <strong style={{ fontSize: '0.85rem' }}>
              Blocks to include ({selected.length} of {importable.length})
            </strong>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() =>
                  setSelected(
                    allSelected ? [] : importable.map((b) => b.type),
                  )
                }
                style={{
                  ...buttonStyles,
                  padding: '0.25rem 0.6rem',
                  fontSize: '0.75rem',
                  background: 'var(--theme-elevation-150)',
                  color: 'var(--theme-text)',
                }}
              >
                {allSelected ? 'Clear all' : 'Select all'}
              </button>
            </div>
          </div>

          <p style={hintStyles}>
            Only the ticked blocks are written into the AI prompt and the JSON skeleton. Blocks
            that need media uploads or existing document links are not offered — add those in the
            admin panel after importing.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '0.35rem 1rem',
              marginBottom: '1rem',
            }}
          >
            {config.blocks.map((block) => {
              const { importable: canImport, reason } = blockImportability(block)
              const checked = canImport && selected.includes(block.type)
              return (
                <label
                  key={block.type}
                  title={canImport ? `${block.description} ${block.guidance}` : reason}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '0.4rem',
                    fontSize: '0.8rem',
                    cursor: canImport ? 'pointer' : 'not-allowed',
                    opacity: canImport ? 1 : 0.55,
                    lineHeight: 1.4,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={!canImport}
                    onChange={() => toggleBlock(block.type)}
                    style={{ marginTop: '0.15rem' }}
                  />
                  <span>
                    {block.label}
                    <br />
                    <code style={{ fontSize: '0.72rem', opacity: 0.75 }}>{block.type}</code>
                    {!canImport && (
                      <em style={{ display: 'block', fontSize: '0.7rem', opacity: 0.9 }}>
                        not importable: {reason}
                      </em>
                    )}
                  </span>
                </label>
              )
            })}
          </div>

          <details style={{ marginBottom: '0.75rem' }}>
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                marginBottom: '0.5rem',
                userSelect: 'none',
              }}
            >
              Copy AI prompt (writes these {selected.length} block type
              {selected.length === 1 ? '' : 's'})
            </summary>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <textarea
                id="ai-prompt-preview"
                readOnly
                value={prompt}
                rows={10}
                style={{ ...inputStyles, resize: 'vertical', flex: '1 1 auto' }}
              />
              <button
                onClick={() => copy(prompt, 'prompt')}
                type="button"
                style={buttonStyles}
              >
                {copiedKey === 'prompt' ? 'Copied ✓' : 'Copy AI Prompt'}
              </button>
            </div>
          </details>

          <details style={{ marginBottom: '1rem' }}>
            <summary
              style={{
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                marginBottom: '0.5rem',
                userSelect: 'none',
              }}
            >
              Copy JSON structure
            </summary>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
              <textarea
                id="json-structure-preview"
                readOnly
                value={skeleton}
                rows={10}
                style={{ ...inputStyles, resize: 'vertical', flex: '1 1 auto' }}
              />
              <button
                onClick={() => copy(skeleton, 'skeleton')}
                type="button"
                style={buttonStyles}
              >
                {copiedKey === 'skeleton' ? 'Copied ✓' : 'Copy JSON Structure'}
              </button>
            </div>
          </details>

          <p style={{ ...hintStyles, marginBottom: '1rem' }}>
            Paste a {config.entityNoun} JSON blob below to auto-create it.{' '}
            {config.requiredFields.join(', ')} is required. Slug is auto-generated from title if
            omitted. SEO keywords can be a flat array — they will be converted automatically.
            Rich text fields accept Markdown and are converted to Lexical on import. Unknown
            blocks and unknown fields are rejected before anything is created.
          </p>

          {config.requireSelect && (
            <div style={{ marginBottom: '0.75rem' }}>
              <select
                value={selectValue}
                onChange={(e) => setSelectValue(e.target.value)}
                disabled={options.length === 0}
                style={{ ...inputStyles, fontFamily: 'var(--font-body)' }}
              >
                <option value="">
                  {optionsError
                    ? `Could not load ${config.requireSelect.label}s`
                    : options.length === 0
                      ? `Loading ${config.requireSelect.label}s…`
                      : `Select ${config.requireSelect.label}…`}
                </option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <textarea
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            placeholder={`{\n  "title": "My ${sectionLabel}",\n  "slug": "my-${config.apiSlug}",\n  "status": "published",\n  "${config.blocksField}": [...],\n  "seo": { ... }\n}`}
            rows={8}
            style={{ ...inputStyles, resize: 'vertical', marginBottom: '0.75rem' }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '0.75rem',
              fontSize: '0.85rem',
              color: 'var(--theme-text)',
            }}
          >
            <input
              id="save-as-draft"
              type="checkbox"
              checked={saveAsDraft}
              onChange={(e) => setSaveAsDraft(e.target.checked)}
              style={{ margin: 0 }}
            />
            <label htmlFor="save-as-draft" style={{ cursor: 'pointer' }}>
              Save as draft
            </label>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={handleImport}
              disabled={!jsonText.trim() || status === 'loading'}
              type="button"
              style={{
                ...buttonStyles,
                background:
                  !jsonText.trim() || status === 'loading'
                    ? 'var(--theme-elevation-200)'
                    : 'var(--theme-success-500)',
                color:
                  !jsonText.trim() || status === 'loading' ? 'var(--theme-elevation-400)' : '#fff',
                cursor: !jsonText.trim() || status === 'loading' ? 'not-allowed' : 'pointer',
              }}
            >
              {status === 'loading' ? 'Creating…' : `Create ${sectionLabel}`}
            </button>

            {status === 'error' && (
              <span style={{ color: 'var(--theme-error-500)', fontSize: '0.85rem' }}>
                {message}
              </span>
            )}

            {status === 'success' && (
              <span style={{ color: 'var(--theme-success-500)', fontSize: '0.85rem' }}>
                {message}
              </span>
            )}
          </div>
        </div>
      </details>
    </div>
  )
}
