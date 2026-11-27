export default function ScoreGauge({ score, size = 'md', label = 'Match Score' }) {
  const numeric = typeof score === 'number' ? Math.round(score) : 0
  const color =
    score == null
      ? 'text-slate-400 stroke-slate-300'
      : numeric >= 75
      ? 'text-emerald-600 stroke-emerald-500'
      : numeric >= 50
      ? 'text-amber-600 stroke-amber-500'
      : 'text-rose-600 stroke-rose-500'

  const dims = size === 'lg' ? 112 : size === 'sm' ? 56 : 80
  const strokeWidth = size === 'lg' ? 9 : size === 'sm' ? 5 : 7
  const radius = (dims - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = score == null ? circumference : circumference - (numeric / 100) * circumference

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative flex items-center justify-center" style={{ width: dims, height: dims }}>
        <svg width={dims} height={dims} className="-rotate-90">
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            className="stroke-slate-100"
          />
          <circle
            cx={dims / 2}
            cy={dims / 2}
            r={radius}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            className={`transition-all duration-700 ${color}`}
          />
        </svg>
        <span
          className={`absolute font-bold ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-xs' : 'text-lg'
          } ${score == null ? 'text-slate-400' : 'text-slate-900'}`}
        >
          {score == null ? 'N/A' : `${numeric}%`}
        </span>
      </div>
      {label && <span className="mt-1.5 text-xs font-medium text-slate-500">{label}</span>}
    </div>
  )
}
