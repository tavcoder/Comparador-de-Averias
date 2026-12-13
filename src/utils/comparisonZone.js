const ZONE_STORAGE_KEY = 'averias-comparator-zone'

export function getStoredComparisonZone() {
  const savedZone = window.localStorage.getItem(ZONE_STORAGE_KEY)
  return savedZone === 'sur' ? 'sur' : 'norte'
}

export function persistComparisonZone(zone) {
  window.localStorage.setItem(ZONE_STORAGE_KEY, zone)
}
