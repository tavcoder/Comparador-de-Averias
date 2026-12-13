function normalizeColumnName(name) {
    return String(name ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function getRowValue(row, columnName) {
    const matchingColumn = Object.keys(row).find(
        (name) => normalizeColumnName(name) === normalizeColumnName(columnName),
    )
    return matchingColumn ? String(row[matchingColumn] ?? '') : ''
}

export function formatExcelDateTime(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
        const day = String(value.getDate()).padStart(2, '0')
        const month = String(value.getMonth() + 1).padStart(2, '0')
        const year = String(value.getFullYear()).padStart(4, '0')
        const hours = String(value.getHours()).padStart(2, '0')
        const minutes = String(value.getMinutes()).padStart(2, '0')
        return `${day}/${month}/${year} ${hours}:${minutes}`
    }

    const text = String(value ?? '').trim()
    if (!text) return ''

    if (!/^\d+(?:[.,]\d+)?$/.test(text)) return text

    const serial = Number(text.replace(',', '.'))
    if (!Number.isFinite(serial)) return text

    const wholeDays = Math.floor(serial)
    const fraction = serial - wholeDays
    const millisecondsPerDay = 24 * 60 * 60 * 1000
    const excelEpoch = Date.UTC(1899, 11, 30)
    const date = new Date(excelEpoch + wholeDays * millisecondsPerDay)
    const totalMinutes = Math.round(fraction * 24 * 60)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60

    const day = String(date.getUTCDate()).padStart(2, '0')
    const month = String(date.getUTCMonth() + 1).padStart(2, '0')
    const year = String(date.getUTCFullYear()).padStart(4, '0')
    return `${day}/${month}/${year} ${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

function normalizeIdentifier(value) {
    return String(value ?? '')
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .trim()
        .replace(/\s+/g, ' ')
        .toUpperCase()
}

function getEruNumber(equipmentName) {
    const normalizedName = String(equipmentName ?? '').trim()
    const nameMatch = normalizedName.match(/^(\d{1,3})(?:[-\s]|$)/)
    if (nameMatch) return String(Number(nameMatch[1]))

    const eruMatch = normalizedName.match(/\b(?:ERU|SW\s+ERU)\s*[.-]?(\d{1,3})/i)
    if (eruMatch) return String(Number(eruMatch[1]))

    return ''
}

export function getRosmimanFailureIds(
    masterFile,
    equipmentCodes,
    equipmentNames = [],
    project = '',
    road = '',
) {
    if (!masterFile?.columns?.length || !Array.isArray(masterFile.rows)) return []

    const codeColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'CODIGO EQUIPO'
        || normalizeIdentifier(column) === 'CODIGO'
    )
    const idColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'ID'
    )
    if (!codeColumn || !idColumn) return []

    const normalizedCodes = new Set(equipmentCodes.map(normalizeIdentifier).filter(Boolean))
    const normalizedProject = normalizeIdentifier(project).replace(/^PROYECTO\s*/, '')
    const eruNumbers = new Set(equipmentNames.map(getEruNumber).filter(Boolean))
    if (normalizedCodes.size === 0 && eruNumbers.size === 0) return []

    const familyColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'FAMILIA'
    )
    const equipmentColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'DESCRIPCION EQUIPO'
    )
    const projectColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'PROYECTO'
    )
    const roadColumn = masterFile.columns.find((column) =>
        normalizeIdentifier(column) === 'CARRETERA'
    )
    const normalizedRoad = normalizeIdentifier(road)

    return [...new Set(masterFile.rows
        .filter((row) => {
            const rowCodes = String(row[codeColumn] ?? '')
                .split('/')
                .map(normalizeIdentifier)
                .filter(Boolean)
            if (rowCodes.some((code) => normalizedCodes.has(code))) return true

            if (eruNumbers.size === 0) return false
            if (normalizedProject
                && projectColumn
                && normalizeIdentifier(row[projectColumn]).replace(/^PROYECTO\s*/, '') !== normalizedProject) {
                return false
            }
            if (normalizedRoad
                && roadColumn
                && normalizeIdentifier(row[roadColumn]) !== normalizedRoad) {
                return false
            }

            const family = normalizeIdentifier(row[familyColumn] ?? '')
            if (!family.includes('ERU') && !family.includes('SW')) return false

            const rowEquipmentName = String(row[equipmentColumn] ?? '')
            const rowEruNumber = getEruNumber(rowEquipmentName)
            return Boolean(rowEruNumber && eruNumbers.has(rowEruNumber))
        })
        .map((row) => String(row[idColumn] ?? '').trim())
        .filter(Boolean))]
}

export function getBracketedLetters(value) {
    return [...String(value ?? '').matchAll(/\[([^\]]*)\]/g)]
        .map(([, content]) => content.replace(/[^\p{L}]/gu, ''))
        .filter(Boolean)
        .join(' ')
}

function getDescriptionPriority(row) {
    const description = getRowValue(row, 'Descripción Equipo').toUpperCase()
    if (description.includes('ED')) return 0
    if (description.includes('SD')) return 1
    return 2
}

export function compareMasterOnlyRows(left, right) {
    const roadOrder = getRowValue(left.rowA, 'Carretera').localeCompare(
        getRowValue(right.rowA, 'Carretera'),
        'es',
        { numeric: true, sensitivity: 'base' },
    )
    if (roadOrder !== 0) return roadOrder

    const descriptionOrder = getDescriptionPriority(left.rowA) - getDescriptionPriority(right.rowA)
    if (descriptionOrder !== 0) return descriptionOrder

    return getRowValue(left.rowA, 'Descripción Equipo').localeCompare(
        getRowValue(right.rowA, 'Descripción Equipo'),
        'es',
        { sensitivity: 'base' },
    )
}

