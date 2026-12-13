import { normalizeEquipmentName } from '../../../utils/comparision.js'
import { getEquipmentCodesForDifference } from './resultsUtils.js'

export function prepareCommunicationPresentation({
    allDifferences,
    communicationFile,
    isPvvFile,
    showNotFound,
}) {
    const differences = (showNotFound
        ? allDifferences
        : allDifferences.filter((difference) =>
            difference.equipmentStatus !== 'Equipo no encontrado'))
        .filter((difference) =>
            !normalizeEquipmentName(difference.equipmentSheetName).includes('A-2'),
        )
    const emptyMessage = !communicationFile
        ? `Carga el Excel 3 para comparar los equipos ${isPvvFile ? 'PVV' : 'ASF'}.`
        : allDifferences.length > 0 && differences.length === 0
            ? 'No hay diferencias que mostrar con el filtro actual.'
            : isPvvFile
                ? 'No se encontraron diferencias: las filas con «NO COMUNICA» en la columna C del Excel 3 tienen contenido en la columna M del Excel 2.'
                : 'No se encontraron diferencias: todos los equipos con N.C. en el Excel 3 también tienen NC en la columna M del Excel 2.'

    return {
        differences,
        emptyMessage,
        hasMissingEquipmentCodes: differences.length > 0
            && differences.some((difference) =>
                getEquipmentCodesForDifference(difference).length === 0),
    }
}
