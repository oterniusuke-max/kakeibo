import { getCategoryById, type CategoryId } from '../types'

interface CategoryBadgeProps {
  categoryId: CategoryId
  size?: 'sm' | 'md'
}

export default function CategoryBadge({ categoryId, size = 'sm' }: CategoryBadgeProps) {
  const cat = getCategoryById(categoryId)
  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-3 py-1'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium ${sizeClasses}`}
      style={{ backgroundColor: cat.color + '20', color: cat.color }}
    >
      <span>{cat.icon}</span>
      <span>{cat.label}</span>
    </span>
  )
}
