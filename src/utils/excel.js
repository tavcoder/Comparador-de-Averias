import * as XLSX from 'xlsx'

const MASTER_REQUIRED_COLUMNS = ['ID', 'Proyecto', 'Familia']
export const ESPIRA_COMMENT_KEY = 'Avería en comentarios'

export const DEFAULT_IGNORED_EQUIPMENT_SHEETS = [
  'Llegenda',
  'H. enviar macro lluminositat',
]

export function isEspiraEquipmentFile(fileName) {
  return String(fileName ?? '').toUpperCase().includes('ESPIRA')
}

export function isAsfEquipmentFile(fileName) {
  return String(fileName ?? '').toUpperCase().includes('ASF')
}

export function isPvvEquipmentFile(fileName) {
  return String(fileName ?? '').toUpperCase().includes('PVV')
}

export function normalizeEquipmentSheetName(name) {
  return String(name ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(/\.+$/, '')
    .toUpperCase()
}

function normalizeHeader(name) {
  return String(name ?? '').trim().replace(/\s+/g, ' ').toUpperCase()
}

function validateFile(file) {
  if (!file || file.size === 0) {
    throw new Error('El archivo está vacío.')
  }

  const extension = String(file.name ?? '').split('.').pop()?.toLowerCase()
  if (!['xlsx', 'xls'].includes(extension)) {
    throw new Error('Solo se admiten archivos Excel con extensión .xlsx o .xls.')
  }
}

async function readWorkbook(file) {
  validateFile(file)
  const buffer = await file.arrayBuffer()
  if (buffer.byteLength === 0) {
    throw new Error('El archivo está vacío.')
  }
  return XLSX.read(buffer, { type: 'array' })
}

function getSheetCellValue(sheet, rowIndex, columnIndex) {
  const cell = sheet[XLSX.utils.encode_cell({ r: rowIndex, c: columnIndex })]
  if (cell?.v !== undefined && String(cell.v).trim() !== '') return cell.v

  const mergedRange = sheet['!merges']?.find(({ s, e }) =>
    s.c <= columnIndex && e.c >= columnIndex
    && s.r <= rowIndex && e.r >= rowIndex,
  )
  return mergedRange
    ? sheet[XLSX.utils.encode_cell({ r: mergedRange.s.r, c: mergedRange.s.c })]?.v ?? ''
    : cell?.v ?? ''
}

function getSheetCellAddress(sheet, rowIndex, columnIndex) {
  const mergedRange = sheet['!merges']?.find(({ s, e }) =>
    s.c <= columnIndex && e.c >= columnIndex
    && s.r <= rowIndex && e.r >= rowIndex,
  )
  return XLSX.utils.encode_cell({
    r: mergedRange?.s.r ?? rowIndex,
    c: mergedRange?.s.c ?? columnIndex,
  })
}

function readEquipmentSheet(sheet, sheetName, maxRow = Infinity) {
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    blankrows: true,
    raw: true,
    range: getSheetRangeFromRow(sheet, 1, 0, maxRow),
  })
  const hasContent = matrix.some((row) =>
    row.some((cell) => String(cell ?? '').trim() !== ''),
  )

  if (!hasContent) {
    return { sheetName, isEmpty: true, columns: [], rows: [] }
  }

  const headerRowIndex = matrix.findIndex((row) =>
    row.some((cell) => String(cell ?? '').toUpperCase().includes('PDS')),
  )
  if (headerRowIndex < 0) {
    return { sheetName, isEmpty: false, columns: [], rows: [] }
  }

  const pdsColumns = []
  const usedNames = new Map()

  matrix[headerRowIndex].forEach((header, index) => {
    const columnName = String(header ?? '').trim().replace(/\s+/g, ' ')
    if (!columnName.toUpperCase().includes('PDS')) return

    const occurrence = (usedNames.get(columnName) ?? 0) + 1
    usedNames.set(columnName, occurrence)
    pdsColumns.push({
      index,
      name: occurrence === 1 ? columnName : `${columnName}_${occurrence}`,
    })
  })

  const rows = matrix
    .slice(headerRowIndex + 1)
    .map((row, offset) => ({
      ...Object.fromEntries(pdsColumns.map(({ index, name }) => [name, row[index] ?? ''])),
      equipmentName: getSheetCellValue(
        sheet,
        headerRowIndex + offset + 1,
        2,
      ) || row[2] || '',
      equipmentCellAddress: getSheetCellAddress(sheet, headerRowIndex + offset + 1, 2),
      cellAddresses: Object.fromEntries(pdsColumns.map(({ index, name }) => [
        name,
        XLSX.utils.encode_cell({ r: headerRowIndex + offset + 1, c: index }),
      ])),
    }))
    .filter((row) =>
      pdsColumns.some(({ name }) => String(row[name] ?? '').trim() !== ''),
    )

  return {
    sheetName,
    isEmpty: false,
    columns: pdsColumns.map(({ name }) => name),
    rows,
  }
}

function readEspiraEquipmentSheet(sheet, sheetName) {
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    blankrows: false,
    raw: true,
  })
  const commentKeysByCell = []

  Object.entries(sheet).forEach(([address, cell]) => {
    if (address.startsWith('!') || !Array.isArray(cell?.c)) return

    const keys = cell.c.flatMap((comment) =>
      String(comment?.t ?? '').match(/\d{5,}/g) ?? [],
    )
    if (keys.length === 0) return

    commentKeysByCell.push({
      address,
      keys: [...new Set(keys)],
      position: XLSX.utils.decode_cell(address),
    })
  })
  commentKeysByCell.sort((left, right) =>
    left.position.r - right.position.r || left.position.c - right.position.c,
  )

  const hasContent = matrix.some((row) =>
    row.some((cell) => String(cell ?? '').trim() !== ''),
  ) || commentKeysByCell.length > 0

  if (!hasContent) {
    return { sheetName, isEmpty: true, columns: [], rows: [] }
  }

  const rows = commentKeysByCell.map(({ address, keys, position }) => ({
    [ESPIRA_COMMENT_KEY]: keys.join('/'),
    cellAddress: address,
    equipmentName: getSheetCellValue(sheet, position.r, 2),
    equipmentCellAddress: getSheetCellAddress(sheet, position.r, 2),
  }))

  return {
    sheetName,
    isEmpty: false,
    columns: [ESPIRA_COMMENT_KEY],
    rows,
  }
}

function getSheetRangeFromRow(sheet, startRow, minimumEndColumn = 0, maxRow = Infinity) {
  const sheetRange = sheet['!ref']
    ? XLSX.utils.decode_range(sheet['!ref'])
    : { e: { r: startRow - 1, c: minimumEndColumn } }
  const lastContentColumn = Object.entries(sheet).reduce((lastColumn, [address, cell]) => {
    if (address.startsWith('!') || (String(cell?.v ?? '').trim() === '' && !cell?.f)) {
      return lastColumn
    }
    return Math.max(lastColumn, XLSX.utils.decode_cell(address).c)
  }, minimumEndColumn)

  return {
    s: { r: startRow - 1, c: 0 },
    e: {
      r: Math.max(startRow - 1, Math.min(sheetRange.e.r, maxRow - 1)),
      c: Math.max(minimumEndColumn, Math.min(sheetRange.e.c, lastContentColumn)),
    },
  }
}

function readAsfEquipmentSheet(
  sheet,
  sheetName,
  startRow = 2,
  preserveEmptyRows = false,
  maxRow = Infinity,
) {
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    blankrows: preserveEmptyRows,
    raw: true,
    range: getSheetRangeFromRow(sheet, startRow, 14, maxRow),
  })

  return {
    sheetName,
    rows: matrix.flatMap((row, index) => {
      const equipment = row[2] ?? ''
      if (!preserveEmptyRows && String(equipment).trim() === '') return []
      return [{
        equipment,
        status: row[12] ?? '',
        columnO: row[14] ?? '',
        rowNumber: startRow + index,
      }]
    }),
  }
}

function readAsfComparisonSheet(sheet, sheetName, startRow = 2, preserveEmptyRows = false) {
  const validationMatrix = preserveEmptyRows
    ? XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: '',
      blankrows: false,
      raw: true,
    })
    : null
  const matrix = XLSX.utils.sheet_to_json(sheet, {
    header: 1,
    defval: '',
    blankrows: preserveEmptyRows,
    raw: true,
    range: getSheetRangeFromRow(sheet, startRow, 2),
  })
  const rowsToValidate = validationMatrix ?? matrix
  const hasThreeColumns = rowsToValidate.some((row) => row.length >= 3)
  if (!hasThreeColumns) {
    throw new Error(`La hoja «${sheetName}» del Excel 3 debe contener tres columnas.`)
  }
  const hasExtraColumns = rowsToValidate.some((row) =>
    row.slice(3).some((cell) => String(cell ?? '').trim() !== ''),
  )
  if (hasExtraColumns) {
    throw new Error(`La hoja «${sheetName}» del Excel 3 no puede contener más de tres columnas.`)
  }

  return {
    sheetName,
    rows: matrix.flatMap((row, index) => {
      const equipment = row[0] ?? ''
      const status = row[1] ?? ''
      if (!preserveEmptyRows && String(equipment).trim() === '') return []
      return [{
        equipment,
        status,
        detail: row[2] ?? '',
        rowNumber: startRow + index,
      }]
    }),
  }
}

function readMasterSheet(sheet) {
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: true })
  if (rows.length === 0) {
    throw new Error('El archivo maestro no contiene filas de averías.')
  }

  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))]
  const normalizedColumns = new Set(columns.map(normalizeHeader))
  const missingColumns = MASTER_REQUIRED_COLUMNS.filter(
    (column) => !normalizedColumns.has(normalizeHeader(column)),
  )
  if (missingColumns.length > 0) {
    throw new Error(`El archivo maestro no contiene las columnas obligatorias: ${missingColumns.join(', ')}.`)
  }

  return { columns, rows }
}

export async function readExcelFile(file, { role = 'master' } = {}) {
  const workbook = await readWorkbook(file)
  if (workbook.SheetNames.length === 0) {
    throw new Error('El archivo no contiene hojas.')
  }

  if (role === 'asfReference' || role === 'pvvReference') {
    const isPvvReference = role === 'pvvReference'
    if (isPvvReference && workbook.SheetNames.length < 9) {
      throw new Error('El Excel 3 de PVV debe contener al menos nueve hojas.')
    }
    if (!isPvvReference && workbook.SheetNames.length !== 8) {
      throw new Error('El Excel 3 de ASF debe contener exactamente ocho hojas.')
    }
    const sheets = workbook.SheetNames.map((sheetName) =>
      readAsfComparisonSheet(
        workbook.Sheets[sheetName],
        sheetName,
        2,
        true,
      ),
    )
    return { sheetNames: workbook.SheetNames, sheets }
  }

  if (role === 'master') {
    if (!String(file.name).toUpperCase().includes('ROSMIMAN')) {
      throw new Error('El nombre del archivo maestro debe contener «Rosmiman».')
    }
    if (workbook.SheetNames.length !== 1) {
      throw new Error('El archivo maestro debe contener exactamente una hoja.')
    }

    const sheetName = workbook.SheetNames[0]
    const { columns, rows } = readMasterSheet(workbook.Sheets[sheetName])
    return { sheetName, sheetNames: workbook.SheetNames, columns, rows }
  }

  if (String(file.name).toUpperCase().includes('ROSMIMAN')) {
    throw new Error('Parece que seleccionaste el archivo maestro en el espacio de equipos. Cárgalo en el primer espacio.')
  }

  const defaultIgnoredNames = new Set(
    DEFAULT_IGNORED_EQUIPMENT_SHEETS.map(normalizeEquipmentSheetName),
  )
  const isEspiraFile = isEspiraEquipmentFile(file.name)
  const isPvvFile = isPvvEquipmentFile(file.name)
  const sheets = workbook.SheetNames.map((sheetName, sheetIndex) => {
    if (isPvvFile && sheetIndex >= 8) {
      return { sheetName, isEmpty: true, isDefaultIgnored: true, columns: [], rows: [] }
    }
    if (defaultIgnoredNames.has(normalizeEquipmentSheetName(sheetName))) {
      return { sheetName, isEmpty: false, isDefaultIgnored: true, columns: [], rows: [] }
    }
    if (isEspiraFile) {
      return readEspiraEquipmentSheet(workbook.Sheets[sheetName], sheetName)
    }
    return readEquipmentSheet(
      workbook.Sheets[sheetName],
      sheetName,
      isPvvFile ? 75 : Infinity,
    )
  })
  const columns = [...new Set(sheets.flatMap((sheet) => sheet.columns))]

  return {
    sheetName: sheets.find((sheet) => !sheet.isDefaultIgnored)?.sheetName ?? '',
    sheetNames: workbook.SheetNames,
    defaultIgnoredSheetNames: workbook.SheetNames.filter((sheetName) =>
      defaultIgnoredNames.has(normalizeEquipmentSheetName(sheetName)),
    ).concat(isPvvFile ? workbook.SheetNames.slice(8) : []),
    sheets,
    ...((isAsfEquipmentFile(file.name) || isPvvFile) && {
      communicationSheets: workbook.SheetNames.map((sheetName) =>
        readAsfEquipmentSheet(
          workbook.Sheets[sheetName],
          sheetName,
          isPvvFile ? 15 : 13,
          true,
          isPvvFile ? 75 : Infinity,
        ),
      ),
    }),
    columns,
    rows: [],
  }
}

export function isDefaultIgnoredEquipmentSheet(sheetName) {
  const normalizedName = normalizeEquipmentSheetName(sheetName)
  return DEFAULT_IGNORED_EQUIPMENT_SHEETS.some(
    (name) => normalizeEquipmentSheetName(name) === normalizedName,
  )
}

export function normalizeExcelHeader(name) {
  return normalizeHeader(name)
}
