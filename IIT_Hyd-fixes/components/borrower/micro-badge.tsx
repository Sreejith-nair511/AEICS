import { RiskRating, getRiskColor } from '@/lib/data'

interface MicroBadgeProps {
  rating: RiskRating
  size?: 'sm' | 'md' | 'lg'
}

export function MicroBadge({ rating, size = 'md' }: MicroBadgeProps) {
  const color = getRiskColor(rating)
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-12 h-12 text-base',
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-bold border-2 flex-shrink-0`}
      style={{
        backgroundColor: `${color}20`,
        borderColor: color,
        color: color,
      }}
    >
      {rating}
    </div>
  )
}
