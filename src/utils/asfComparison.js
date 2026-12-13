function normalizeKey(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ').toUpperCase()
}

function roundLikeCInt(value) {
  const lower = Math.floor(value)
  const fraction = value - lower
  if (fraction < 0.5) return lower
  if (fraction > 0.5) return lower + 1
  return lower % 2 === 0 ? lower : lower + 1
}

export function convertAsfEquipmentFormat(equipment, sheetName) {
  const equipmentText = String(equipment ?? '').trim().replace(/\s+/g, ' ')
  const normalizedEquipment = equipmentText.match(
    /^(?:(?:[A-Z]+-\d+)(?:\s+[A-Z]\d*)?\s+)?(\d{1,2})-([A-Z]+)\s+([A-Z]+)-(\d+)$/i,
  )

  if (normalizedEquipment) {
    const [, section, family, equipmentType, number] = normalizedEquipment
    const normalizedSection = section.padStart(2, '0')
    return `${normalizedSection}-${normalizedSection}-${family}-${equipmentType}-${number.padStart(2, '0')}`
  }

  const sheetPrefix = String(sheetName ?? '').trim().slice(0, 3).toUpperCase()
  const parts = equipmentText.split('-')
  if (parts.length < 5) return String(equipment ?? '').trim()

  const prefix = sheetPrefix
  const roadByPrefix = {
    'B-2': 'B-23',
    'AP-': 'AP-7',
    'C-3': 'C-31 S',
  }
  const road = roadByPrefix[prefix] ?? 'DESCONOCIDA'
  const finalPart = parts[4].trim()
  const finalNumber = Number(finalPart)
  if (finalPart === '') return equipmentText
  if (!Number.isFinite(finalNumber)) return equipmentText

  return `${road} ${parts[1].trim()}-${parts[2].trim()} ${parts[3].trim()}-${roundLikeCInt(finalNumber)}`
}

export function compareAsfCommunications(equipmentSheets = [], referenceSheets = [], zone = 'norte') {
  const differences = []
  const referenceStartIndex = zone === 'sur' ? 0 : 6
  const referenceEndIndex = zone === 'sur' ? 6 : 8
  referenceSheets.slice(referenceStartIndex, referenceEndIndex).forEach((sheet, zoneSheetIndex) => {
    const equipmentIndex = zoneSheetIndex
    const isProjectOneSheet = zone === 'norte'

    const equipmentRows = equipmentSheets[equipmentIndex]?.rows ?? []
    sheet.rows.forEach((row, rowIndex) => {
      const referenceHasNc = normalizeKey(row.status).includes('N.C.')
      if (!referenceHasNc) return

      const equipmentRow = equipmentRows[rowIndex]
      const equipmentFound = Boolean(String(equipmentRow?.equipment ?? '').trim())
      const equipmentHasNc = equipmentFound
        && normalizeKey(equipmentRow.status) === 'NC'
      const equipmentOkWithColumnO = equipmentFound
        && normalizeKey(equipmentRow.status) === 'OK'
        && String(equipmentRow.columnO ?? '').trim() !== ''
      if (equipmentOkWithColumnO) return
      if (equipmentHasNc) return

      differences.push({
        project: isProjectOneSheet ? 'Proyecto 1' : 'Proyecto 2',
        sheetName: sheet.sheetName,
        equipmentSheetName: equipmentSheets[equipmentIndex]?.sheetName ?? '',
        referenceEquipment: String(row.equipment ?? '').trim(),
        equipmentName: String(equipmentRow?.equipment ?? '').trim(),
        referenceDetail: String(row.detail ?? '').trim(),
        referenceStatus: String(row.status ?? '').trim(),
        equipmentStatus: equipmentFound
          ? String(equipmentRow.status ?? '').trim() || 'Estado vacío'
          : 'Equipo no encontrado',
        referenceRow: row.rowNumber,
      })
    })
  })

  return differences
}

export function comparePvvCommunications(equipmentSheets = [], referenceSheets = [], zone = 'norte') {
  const differences = []

  referenceSheets.forEach((sheet, sheetIndex) => {
    const isProjectOneSheet = sheetIndex === 8
    if (isProjectOneSheet ? zone !== 'norte' : zone !== 'sur') return

    const equipmentRows = equipmentSheets[sheetIndex]?.rows ?? []

    sheet.rows.forEach((row, rowIndex) => {
      if (!normalizeKey(row.detail).includes('NO COMUNICA')) return

      const equipmentRow = equipmentRows[rowIndex]
      if (!equipmentRow || String(equipmentRow.status ?? '').trim() !== '') return

      differences.push({
        project: isProjectOneSheet ? 'Proyecto 1' : 'Proyecto 2',
        sheetName: row.sheetName ?? sheet.sheetName ?? '',
        equipmentSheetName: equipmentSheets[sheetIndex]?.sheetName ?? '',
        referenceEquipment: String(row.equipment ?? '').trim(),
        equipmentName: String(equipmentRow.equipment ?? '').trim(),
        referenceDetail: String(row.status ?? '').trim(),
        referenceStatus: String(row.detail ?? '').trim(),
        equipmentStatus: 'Estado vacío',
        referenceRow: row.rowNumber,
      })
    })
  })

  return differences
}
