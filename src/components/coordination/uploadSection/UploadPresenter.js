function formatSheetNames(sheetNames = []) {
    return sheetNames.map((name) => `«${name}»`).join(', ')
}

function getEquipmentAlerts(equipmentFile, format, equipmentPresentation) {
    if (!equipmentFile) return []

    const alerts = []
    if (equipmentPresentation.activeSheetCount === 0) {
        alerts.push({
            kind: 'alert',
            text: 'Todas las hojas del archivo están excluidas. No hay hojas disponibles para comparar.',
        })
    }
    if (!format.isEspira
        && equipmentPresentation.activeSheetCount > 0
        && !equipmentPresentation.hasPdsColumns) {
        alerts.push({
            kind: 'alert',
            text: 'No se encontraron columnas con «PDS» en las hojas incluidas.',
        })
    }
    if (!format.isEspira && equipmentPresentation.emptySheets.length > 0) {
        alerts.push({
            kind: 'info',
            text: `Hojas vacías que se omitirán: ${formatSheetNames(
                equipmentPresentation.emptySheets.map((sheet) => sheet.sheetName),
            )}.`,
        })
    }

    return alerts
}

export function prepareUploadPresentation({
    masterFile,
    equipmentFile,
    communicationFile,
    format,
    equipmentPresentation,
}) {
    return {
        master: {
            title: '1 · Todas las averías',
            description: 'Excel maestro Rosmiman con averías activas.',
            fileName: masterFile?.name ?? '',
            rowCountText: masterFile
                ? `${masterFile.rows.length} filas · hoja «${masterFile.sheetName}»`
                : '',
        },
        equipment: {
            title: '2 · Averías por equipos',
            description: format.isEspira
                ? 'Excel ESPIRA: las averías se detectan en los comentarios.'
                : 'Excel con los equipos y las columnas PDS.',
            helpText: format.isEspira
                ? 'Se buscarán automáticamente en los comentarios los números de avería de 5 cifras o más.'
                : 'La comparación se hará automáticamente con todas las columnas que contengan «PDS».',
            fileName: equipmentFile?.name ?? '',
            showSheetPicker: Boolean(equipmentFile),
            sheetOptions: equipmentPresentation.sheetOptions,
            alerts: getEquipmentAlerts(equipmentFile, format, equipmentPresentation),
        },
        communication: format.hasCommunicationReference
            ? {
                title: `3 · Comunicaciones ${format.isPvv ? 'PVV' : 'ASF'}`,
                description: format.isPvv
                    ? 'Excel con nueve hojas; se compara por posición buscando «NO COMUNICA» en la columna C.'
                    : 'Excel con ocho hojas; datos desde la fila 2, comparados con el Excel 2 desde la fila 13.',
                fileName: communicationFile?.name ?? '',
                rowCountText: communicationFile
                    ? `${communicationFile.sheets.reduce((count, sheet) => count + sheet.rows.length, 0)} filas · ${
                        format.isPvv
                            ? 'hojas relacionadas por posición de proyecto y zona'
                            : 'hojas 1–6: Sur · hojas 7–8: Norte'
                    }`
                    : '',
            }
            : null,
    }
}
