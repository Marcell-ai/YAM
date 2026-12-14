import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp } from 'lucide-react'
import { cn } from '@/lib/format'
import { Skeleton } from './ui'

export function Table({ children }: { children: ReactNode }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-left text-sm">{children}</table>
    </div>
  )
}

export function Th({ children, sort, dir, onSort, className }: { children?: ReactNode; sort?: boolean; dir?: 'asc' | 'desc' | null; onSort?: () => void; className?: string }) {
  return (
    <th scope="col" className={cn('border-b border-line px-5 py-3 text-xs font-semibold tracking-wide whitespace-nowrap text-ink-muted', className)} aria-sort={dir === 'asc' ? 'ascending' : dir === 'desc' ? 'descending' : undefined}>
      {sort ? (
        <button onClick={onSort} className="inline-flex items-center gap-1 hover:text-ink">
          {children}
          {dir === 'asc' ? <ArrowUp className="size-3" /> : dir === 'desc' ? <ArrowDown className="size-3" /> : null}
        </button>
      ) : (
        children
      )}
    </th>
  )
}

export function Tr({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) {
  return (
    <tr
      onClick={onClick}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => onClick && (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick())}
      className={cn('border-b border-line/60 transition-colors last:border-0', onClick && 'cursor-pointer hover:bg-surface-2/50 focus-visible:bg-surface-2/50', className)}
    >
      {children}
    </tr>
  )
}

export const Td = ({ children, className }: { children?: ReactNode; className?: string }) => <td className={cn('px-5 py-3.5 align-middle', className)}>{children}</td>

/** Stacked cards replacing the table below md. */
export function MobileList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line md:hidden">{children}</ul>
}
export function MobileItem({ onClick, children }: { onClick?: () => void; children: ReactNode }) {
  return (
    <li>
      <button onClick={onClick} className="w-full px-5 py-4 text-left hover:bg-surface-2/50">
        {children}
      </button>
    </li>
  )
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  )
}
