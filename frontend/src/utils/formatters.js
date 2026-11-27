export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatEnumLabel(value) {
  if (!value) return '—'
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export function scoreColorClass(score) {
  if (score == null) return 'text-slate-500 bg-slate-100 border-slate-200'
  if (score >= 75) return 'text-emerald-700 bg-emerald-50 border-emerald-200'
  if (score >= 50) return 'text-amber-700 bg-amber-50 border-amber-200'
  return 'text-rose-700 bg-rose-50 border-rose-200'
}

export function remarkColorClass(remarks, status) {
  const text = (remarks || '').trim().toLowerCase()
  if (
    /\bnot\s+shortlisted\b/.test(text) ||
    /\bnot\s+selected\b/.test(text) ||
    /\brejected\b/.test(text) ||
    /\bdeclined\b/.test(text) ||
    status === 'REJECTED'
  ) {
    return 'bg-rose-50 text-rose-700 border-rose-200 font-medium'
  }
  if (
    /\bshortlisted\b/.test(text) ||
    /\bselected\b/.test(text) ||
    /\baccepted\b/.test(text) ||
    status === 'SHORTLISTED' ||
    status === 'SELECTED'
  ) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 font-medium'
  }
  return 'bg-slate-50 text-slate-700 border-slate-100'
}
