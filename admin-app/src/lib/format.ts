const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
const nf = new Intl.NumberFormat('pt-BR')

export const num = (n: number | null | undefined) => (n == null ? '—' : nf.format(n))

export function timeAgo(iso: string | number): string {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000
  const steps: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60],
  ]
  for (const [unit, secs] of steps) {
    if (Math.abs(diff) >= secs) return rtf.format(Math.round(diff / secs), unit)
  }
  return 'agora mesmo'
}

export function duration(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return m ? `${m}min ${s}s` : `${s}s`
}
