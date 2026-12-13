import { useMemo } from 'react'
import { calculateDatasetComparison } from '../utils/ComparisonEngine.js'

/**
 * Deriva las diferencias a partir de los archivos y las hojas seleccionadas.
 */
export function useComparison(state) {
  return useMemo(() => {
    return calculateDatasetComparison(state)
  // The revision intentionally invalidates this memo on a manual recalculation.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.masterFile,
    state.equipmentFile,
    state.comparisonRevision,
    state.ignoredSheetNames,
    state.zone,
  ])
}
