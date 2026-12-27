import { Icon } from './Icon'

const iconByEmoji: Record<string, string> = {
  '✨': 'sparkles',
  '😌': 'smile',
  '🎧': 'music',
  '♪': 'music',
  '💬': 'message',
  '◌': 'message',
  '🌙': 'moon',
  '☾': 'moon',
  '❤️': 'heart',
  '❤': 'heart',
  '😂': 'smile',
  '🔥': 'flame',
  '👏': 'users',
  '🐾': 'paw',
  '❄': 'snow',
  '▣': 'briefcase',
  '🍽': 'utensils',
  '▤': 'book',
  '⊘': 'ban',
  '🌱': 'leaf',
  '🚲': 'car',
  '🚗': 'car',
  '⚡': 'bolt',
  '👑': 'crown',
}

export function EmojiIcon({ value, size = 20, className = '' }: { value: string; size?: number; className?: string }) {
  const normalized = value.replace(/\uFE0F/g, '')
  const icon = iconByEmoji[value] || iconByEmoji[normalized]
  if (!icon) return <span className={`inline-block ${className}`} aria-hidden="true">{value}</span>
  return <Icon name={icon} size={size} className={`inline-block ${className}`} />
}
