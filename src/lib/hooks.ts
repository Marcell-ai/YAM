import { useEffect, useState } from 'react'

/** Brief skeleton on first mount so the loading state is visible in the prototype. */
export function useFakeLoading(ms = 400) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms)
    return () => clearTimeout(t)
  }, [ms])
  return loading
}

export function usePaged<T>(items: T[], size = 10, resetKey = '') {
  const [page, setPage] = useState(1)
  useEffect(() => setPage(1), [resetKey])
  const pages = Math.max(1, Math.ceil(items.length / size))
  const safe = Math.min(page, pages)
  return { page: safe, pages, setPage, slice: items.slice((safe - 1) * size, safe * size) }
}
