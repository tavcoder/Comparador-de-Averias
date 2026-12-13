/** Normaliza un valor para comparar: sin espacios laterales y en mayúsculas. */
export function normalizeValue(value) {
  return String(value ?? '').trim().toUpperCase()
}

export function splitKeys(value) {
  return String(value ?? '')
    .split('/')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function normalizeComparisonKey(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return String(value ?? '').trim()
}

export function normalizeEquipmentName(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .toUpperCase()
}

export function normalizeEquipmentNameFromFileB(value) {
  return normalizeEquipmentName(value)
    .replace(/\bPVV-EDL\b/g, 'SLV-ED')
    .replace(/\bPVV-SDL\b/g, 'SLV-SD')
    .replace(/^T2-/, 'AT02-')
}

export function getEruNumberFromEquipmentName(value) {
  const match = String(value ?? '').trim().match(/^(\d{1,3})(?:[-\s]|$)/)
  if (!match) return ''
  return String(Number(match[1]))
}

export function isMatchingEruEquipment(equipmentNameB, equipmentNameA) {
  const eruNumberB = getEruNumberFromEquipmentName(equipmentNameB)
  if (!eruNumberB) return false

  const eruMatchA = String(equipmentNameA ?? '').trim()
    .match(/^ERU\s*(\d{1,3})(?:[A-Z])?$/i)
  if (!eruMatchA) return false

  return String(Number(eruMatchA[1])) === eruNumberB
}

export function roadMatchesEquipmentSheet(road, sheetName) {
  const normalizedRoad = normalizeEquipmentName(road)
  const normalizedSheetName = normalizeEquipmentName(sheetName)
  if (!normalizedRoad || normalizedSheetName.length < 3) return false

  const prefixLength = normalizedRoad.length < 4 ? 3 : 4
  const roadPrefix = normalizedRoad.slice(0, prefixLength)
  return roadPrefix.length >= 3 && normalizedSheetName.includes(roadPrefix)
}

const FAMILY_PREFIX_ALIASES = {
  ASF: ['ASF'],
  PANELL: ['PMV'],
  CAM: ['TV'],
  ESPIRA: ['ETD', 'Detectors', 'SMD', 'SMS', 'Espira'],
  PVV: ['SLV', 'PVV', 'SMV'],
}

export function getFamilyNamesForFile(fileName) {
  const prefix = getFamilyPrefixForFile(fileName)
  return FAMILY_PREFIX_ALIASES[prefix] ?? [prefix]
}

export function getFamilyPrefixForFile(fileName) {
  const baseName = String(fileName ?? '').replace(/\.[^.]+$/, '').trim()
  const normalizedName = normalizeValue(baseName)
  return Object.keys(FAMILY_PREFIX_ALIASES).find((item) =>
    normalizedName.includes(item),
  ) ?? baseName
}

export function shouldFilterByFamily(fileName) {
  const normalizedName = normalizeValue(fileName)
  return !normalizedName.includes('CAM') && !normalizedName.includes('PANELL')
}

export function filterRowsByFamily({
  rows,
  columns,
  familyNames,
  sheetNamesByRow = [],
  matchFamilyContains = [],
}) {
  const familyColumn = columns.find((column) => normalizeValue(column) === 'FAMILIA')
  if (!familyColumn) {
    return { columnFound: false, rows: [], sheetNames: [] }
  }

  const normalizedFamilies = new Set(familyNames.map(normalizeValue))
  const normalizedFamilyContains = matchFamilyContains.map(normalizeValue)
  const matches = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => {
      const family = normalizeValue(row[familyColumn])
      return [...normalizedFamilies].some((name) => family.includes(name))
        || normalizedFamilyContains.some((name) => family.includes(name))
    })

  return {
    columnFound: true,
    rows: matches.map(({ row }) => row),
    sheetNames: matches.map(({ index }) => sheetNamesByRow[index] ?? ''),
  }
}

export function filterRowsByProject({ rows, columns, projectNumber, sheetNamesByRow = [] }) {
  const projectColumn = columns.find(
    (column) => normalizeValue(column).replace(/\s+/g, ' ') === 'PROYECTO',
  )
  if (!projectColumn) {
    return { columnFound: false, rows: [], sheetNames: [] }
  }

  const projectPattern = new RegExp(`(^|\\D)${projectNumber}(?!\\d)`)
  const matches = rows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => projectPattern.test(String(row[projectColumn] ?? '')))

  return {
    columnFound: true,
    rows: matches.map(({ row }) => row),
    sheetNames: matches.map(({ index }) => sheetNamesByRow[index] ?? ''),
  }
}

/**
 * Compara las averías del archivo de equipos (B) contra el archivo
 * maestro (A), comprobando todas las columnas clave de equipos indicadas.
 *
 * Una clave del maestro puede coincidir con varias filas del archivo de equipos.
 */
export function compareDatasets({
  rowsA,
  rowsForMatchingA = rowsA,
  rowsB,
  keyA,
  equipmentColumnA,
  roadColumnA,
  matchingColumnsB = [],
  sheetNamesByRowB = [],
  excludeFromOnlyA = () => false,
  excludeFromEquipmentMismatch = () => false,
}) {
  const masterByKey = new Map()

  rowsForMatchingA.forEach((row, index) => {
    const key = normalizeComparisonKey(row[keyA])
    if (key && !masterByKey.has(key)) masterByKey.set(key, { key, row, index })
  })

  const onlyInMasterByKey = new Map()
  rowsA.forEach((row, index) => {
    const key = normalizeComparisonKey(row[keyA])
    if (key && !onlyInMasterByKey.has(key) && !excludeFromOnlyA(row)) {
      onlyInMasterByKey.set(key, { key, row, index })
    }
  })

  const matchedKeys = new Set()
  const onlyInB = []
  const equipmentMismatches = []
  const emittedDifferences = new Set()
  const emittedEquipmentMismatches = new Set()
  rowsB.forEach((rowB, indexB) => {
    matchingColumnsB.forEach((column) => {
      splitKeys(rowB[column]).forEach((key) => {
        const normalizedKey = normalizeComparisonKey(key)
        if (normalizedKey && masterByKey.has(normalizedKey)) {
          matchedKeys.add(normalizedKey)
          const masterMatch = masterByKey.get(normalizedKey)
          const sheetName = sheetNamesByRowB[indexB] ?? ''
          if (
            equipmentColumnA
            && !excludeFromEquipmentMismatch(masterMatch.row)
            && !(
              roadColumnA
              && roadMatchesEquipmentSheet(masterMatch.row[roadColumnA], sheetName)
              && isMatchingEruEquipment(rowB.equipmentName, masterMatch.row[equipmentColumnA])
            )
            && normalizeEquipmentName(masterMatch.row[equipmentColumnA])
              !== normalizeEquipmentNameFromFileB(rowB.equipmentName)
          ) {
            const cellAddress = rowB.cellAddresses?.[column] ?? rowB.cellAddress ?? ''
            const uniqueOccurrence = `${normalizedKey}\u0000${sheetName}\u0000${cellAddress}`
            if (!emittedEquipmentMismatches.has(uniqueOccurrence)) {
              emittedEquipmentMismatches.add(uniqueOccurrence)
              equipmentMismatches.push({
                key,
                rowA: masterMatch.row,
                equipmentNameA: String(masterMatch.row[equipmentColumnA] ?? '').trim(),
                equipmentNameB: String(rowB.equipmentName ?? '').trim(),
                sheetName,
                cellAddress,
                equipmentCellAddress: rowB.equipmentCellAddress ?? '',
              })
            }
          }
        } else if (normalizedKey) {
          const sheetName = sheetNamesByRowB[indexB] ?? ''
          const cellAddress = rowB.cellAddresses?.[column] ?? rowB.cellAddress ?? ''
          const uniqueOccurrence = `${normalizedKey}\u0000${sheetName}\u0000${cellAddress}`
          if (!emittedDifferences.has(uniqueOccurrence)) {
            emittedDifferences.add(uniqueOccurrence)
            onlyInB.push({ key, rowB, indexB, sheetName, cellAddress })
          }
        }
      })
    })
  })

  const onlyInA = [...onlyInMasterByKey.entries()]
    .filter(([key]) => !matchedKeys.has(key))
    .map(([, match]) => ({ key: match.key, rowA: match.row, index: match.index }))

  return { onlyInA, onlyInB, equipmentMismatches }
}