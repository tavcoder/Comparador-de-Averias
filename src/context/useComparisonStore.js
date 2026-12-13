import { useContext } from 'react'
import { ComparisonContext } from './comparisonContext.js'

export function useComparisonStore() {
  const ctx = useContext(ComparisonContext)
  if (!ctx) throw new Error('useComparisonStore debe usarse dentro de <ComparisonProvider>')
  return ctx
}
