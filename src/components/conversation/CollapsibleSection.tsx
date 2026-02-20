import { useState } from 'react'
import { ChevronRight, ChevronDown } from 'lucide-react'

interface Props {
  title: string
  defaultOpen?: boolean
  className?: string
  titleClassName?: string
  children: React.ReactNode
}

export default function CollapsibleSection({ title, defaultOpen = false, className = '', titleClassName = '', children }: Props) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={className}>
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open) }}
        className={`flex items-center gap-1 text-xs font-medium hover:opacity-80 transition-opacity ${titleClassName || 'text-gray-500'}`}
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {title}
      </button>
      {open && <div className="mt-1">{children}</div>}
    </div>
  )
}
