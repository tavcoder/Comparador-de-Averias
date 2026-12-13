import {
  compareDatasets,
  filterRowsByFamily,
  filterRowsByProject,
  getFamilyNamesForFile,
  getFamilyPrefixForFile,
  shouldFilterByFamily,
} from './comparision.js'
import {
  ESPIRA_COMMENT_KEY,
  isAsfEquipmentFile,
  isEspiraEquipmentFile,
  isPvvEquipmentFile,
  isDefaultIgnoredEquipmentSheet,
  normalizeEquipmentSheetName,
  normalizeExcelHeader,
} from './excel.js'
import {
  compareAsfCommunications,
  comparePvvCommunications,
} from './asfComparison.js'

const SPECIAL_FAMILY_MATCHES = ['ERU', 'SW', 'AC', 'NODE']

function findColumn(columns, name) {
  const normalizedName = normalizeExcelHeader(name)
  return columns.find((column) => normalizeExcelHeader(column) === normalizedName)
}

function excludeA2ForAsfOrPvv({ rows, columns, familyNames }) {
  const excludedFamilies = familyNames
    .map(normalizeExcelHeader)
    .filter((family) => family.includes('ASF') || family.includes('PVV'))
  if (excludedFamilies.length === 0) return rows

  const roadColumn = findColumn(columns, 'Carretera')
  if (!roadColumn) return rows

  return rows.filter((row) =>
    normalizeExcelHeader(row[roadColumn]) !== 'A-2',
  )
}

export function calculateDatasetComparison(state) {
  if (!state.masterFile || !state.equipmentFile) return null

  const isEspiraFile = isEspiraEquipmentFile(state.equipmentFile.name)

  const keyA = findColumn(state.masterFile.columns, 'ID')
  if (!keyA) return { status: 'id-column-missing' }

  const projectNumber = state.zone === 'sur' ? 2 : 1
  const project = filterRowsByProject({
    rows: state.masterFile.rows,
    columns: state.masterFile.columns,
    projectNumber,
  })
  if (!project.columnFound) return { status: 'project-column-missing', projectNumber }
  if (project.rows.length === 0) return { status: 'project-not-found', projectNumber }

  let family = project
  let rowsForMatchingA = project.rows
  let rowsForOnlyA = project.rows
  if (shouldFilterByFamily(state.equipmentFile.name)) {
    const familyNames = getFamilyNamesForFile(state.equipmentFile.name)
    const familyPrefix = getFamilyPrefixForFile(state.equipmentFile.name)
    family = filterRowsByFamily({
      rows: project.rows,
      columns: state.masterFile.columns,
      familyNames,
    })
    if (!family.columnFound) return { status: 'family-column-missing', familyNames }
    const specialFamilies = filterRowsByFamily({
      rows: project.rows,
      columns: state.masterFile.columns,
      familyNames: [],
      matchFamilyContains: SPECIAL_FAMILY_MATCHES,
    })
    const eruAndSwitchFamilies = filterRowsByFamily({
      rows: project.rows,
      columns: state.masterFile.columns,
      familyNames: [],
      matchFamilyContains: ['ERU', 'SW'],
    })
    rowsForMatchingA = [...new Set([...family.rows, ...specialFamilies.rows])]
    if (rowsForMatchingA.length === 0) {
      return { status: 'family-not-found', familyNames, familyPrefix }
    }
    const familyRowsForOnlyA = excludeA2ForAsfOrPvv({
      rows: family.rows,
      columns: state.masterFile.columns,
      familyNames,
    })
    rowsForOnlyA = eruAndSwitchFamilies.columnFound
      ? [...new Set([...familyRowsForOnlyA, ...eruAndSwitchFamilies.rows])]
      : familyRowsForOnlyA
    if (familyNames.some((familyName) =>
      normalizeExcelHeader(familyName).includes('ASF')
      || normalizeExcelHeader(familyName).includes('PVV')
    )) {
      rowsForOnlyA = excludeA2ForAsfOrPvv({
        rows: rowsForOnlyA,
        columns: state.masterFile.columns,
        familyNames,
      })
    }
  }

  const ignoredSheetNames = new Set(
    state.ignoredSheetNames.map(normalizeEquipmentSheetName),
  )
  const isAsfOrPvvFile = /(?:ASF|PVV)/i.test(state.equipmentFile.name)
  const activeSheets = state.equipmentFile.sheets.filter((sheet) =>
    !sheet.isDefaultIgnored
    && !isDefaultIgnoredEquipmentSheet(sheet.sheetName)
    && !ignoredSheetNames.has(normalizeEquipmentSheetName(sheet.sheetName))
    && (!isAsfOrPvvFile
      || !normalizeEquipmentSheetName(sheet.sheetName).includes('A-2'))
  )
  if (activeSheets.length === 0) {
    return { status: 'no-active-sheets' }
  }

  const warnings = []
  const matchingSheets = []

  activeSheets.forEach((sheet) => {
    if (sheet.isEmpty || (sheet.columns.length > 0 && sheet.rows.length === 0)) {
      warnings.push(`La hoja «${sheet.sheetName}» está vacía y se omitió.`)
      return
    }

    const matchingColumns = isEspiraFile
      ? sheet.columns.filter((column) =>
        normalizeExcelHeader(column) === normalizeExcelHeader(ESPIRA_COMMENT_KEY),
      )
      : sheet.columns.filter((column) => String(column).toUpperCase().includes('PDS'))
    if (matchingColumns.length > 0) matchingSheets.push({ ...sheet, matchingColumns })
  })

  if (matchingSheets.length === 0) {
    return {
      status: isEspiraFile ? 'equipment-no-data' : 'pds-column-missing',
      warnings,
    }
  }

  const rowsB = []
  const sheetNamesByRowB = []
  matchingSheets.forEach((sheet) => {
    sheet.rows.forEach((row) => {
      rowsB.push({
        ...Object.fromEntries(sheet.matchingColumns.map((column) => [
          column,
          row[column] ?? '',
        ])),
        equipmentName: row.equipmentName ?? '',
        equipmentCellAddress: row.equipmentCellAddress ?? '',
        cellAddresses: Object.fromEntries(sheet.matchingColumns.map((column) => [
          column,
          row.cellAddresses?.[column] ?? row.cellAddress ?? '',
        ])),
      })
      sheetNamesByRowB.push(sheet.sheetName)
    })
  })

  if (rowsB.length === 0) {
    return { status: 'equipment-no-data', warnings }
  }

  const optionalColumns = ['Estado', 'Descripción', 'Carretera']
  const missingOptionalColumns = optionalColumns.filter(
    (column) => !findColumn(state.masterFile.columns, column),
  )
  const equipmentDescriptionColumn = findColumn(
    state.masterFile.columns,
    'Descripción Equipo',
  )
  const masterDescriptionColumn = findColumn(state.masterFile.columns, 'Descripción')
  const masterRoadColumn = findColumn(state.masterFile.columns, 'Carretera')
  const matchingColumnsB = [
    ...new Set(matchingSheets.flatMap((sheet) => sheet.matchingColumns)),
  ]

  return {
    ...compareDatasets({
      rowsA: rowsForOnlyA,
      rowsForMatchingA,
      rowsB,
      keyA,
      equipmentColumnA: equipmentDescriptionColumn,
      roadColumnA: masterRoadColumn,
      matchingColumnsB,
      sheetNamesByRowB,
      excludeFromOnlyA: (row) =>
        String(row[equipmentDescriptionColumn] ?? '').toUpperCase().includes('ETDV'),
      excludeFromEquipmentMismatch: (row) =>
        String(row[masterDescriptionColumn] ?? '')
          .toUpperCase()
          .replace(/\s+/g, ' ')
          .includes('TOT EL PÒRTIC'),
    }),
    keyLabelB: isEspiraFile ? ESPIRA_COMMENT_KEY : 'columnas PDS',
    warnings,
    missingOptionalColumns,
    equipmentMatchAvailable: Boolean(equipmentDescriptionColumn),
  }
}

export function calculateCommunicationDifferences({
  equipmentFile,
  communicationFile,
  zone,
}) {
  const isAsfFile = isAsfEquipmentFile(equipmentFile?.name)
  const isPvvFile = isPvvEquipmentFile(equipmentFile?.name)
  if ((!isAsfFile && !isPvvFile) || !communicationFile) {
    return { allDifferences: [] }
  }

  const equipmentSheets = equipmentFile.communicationSheets ?? equipmentFile.asfSheets ?? []
  const allDifferences = isPvvFile
    ? comparePvvCommunications(equipmentSheets, communicationFile.sheets, zone)
    : compareAsfCommunications(equipmentSheets, communicationFile.sheets, zone)

  return { allDifferences }
}
