import {
    isDefaultIgnoredEquipmentSheet,
    normalizeEquipmentSheetName,
} from '../../../utils/excel.js'

function isUserIgnored(sheetName, ignoredSheetNames) {
    const normalizedSheetName = normalizeEquipmentSheetName(sheetName)
    return ignoredSheetNames.some((name) =>
        normalizeEquipmentSheetName(name) === normalizedSheetName,
    )
}

export function presentEquipmentFile(equipmentFile, ignoredSheetNames = []) {
    if (!equipmentFile) {
        return {
            activeSheetCount: 0,
            emptySheets: [],
            hasPdsColumns: false,
            sheetOptions: [],
        }
    }

    const activeSheets = equipmentFile.sheets.filter((sheet) =>
        !sheet.isDefaultIgnored
        && !isDefaultIgnoredEquipmentSheet(sheet.sheetName)
        && !isUserIgnored(sheet.sheetName, ignoredSheetNames),
    )
    const availableSheets = equipmentFile.sheets.filter((sheet) =>
        !sheet.isDefaultIgnored
        && !isDefaultIgnoredEquipmentSheet(sheet.sheetName),
    )
    const emptySheets = availableSheets.filter((sheet) =>
        sheet.isEmpty || (sheet.columns.length > 0 && sheet.rows.length === 0),
    )
    const sheetByName = new Map(equipmentFile.sheets.map((sheet) => [sheet.sheetName, sheet]))

    return {
        activeSheetCount: activeSheets.length,
        emptySheets,
        hasPdsColumns: activeSheets.some((sheet) =>
            sheet.columns.some((column) => String(column).toUpperCase().includes('PDS')),
        ),
        sheetOptions: equipmentFile.sheetNames.map((sheetName) => {
            const sheet = sheetByName.get(sheetName)
            const isDefaultIgnored = isDefaultIgnoredEquipmentSheet(sheetName)
                || Boolean(sheet?.isDefaultIgnored)
            return {
                sheetName,
                isDefaultIgnored,
                isIgnored: isDefaultIgnored || isUserIgnored(sheetName, ignoredSheetNames),
            }
        }),
    }
}
