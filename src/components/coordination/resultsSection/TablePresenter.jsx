import { CopyableEquipmentCode } from './CopyableEquipmentCode.jsx'
import {
    compareMasterOnlyRows,
    formatExcelDateTime,
    getBracketedLetters,
    getRosmimanFailureIds,
    getRowValue,
} from './resultsHelpers.js'
import {
    getEquipmentCodesForDifference,
    getFailureMasterRowId,
} from './resultsUtils.js'

const COMMUNICATION_COLUMNS = [
    { key: 'equipmentSheetName', header: 'Hoja Excel 2' },
    { key: 'referenceEquipment', header: 'Equipos excel 3' },
    { key: 'equipmentName', header: 'Equipo Excel 2' },
    { key: 'referenceDetail', header: 'Luminosidad' },
    { key: 'equipmentStatus', header: 'Estado M Excel 2' },
]

function getCommunicationColumns(masterFile, onFailureNavigation) {
    return [
        ...COMMUNICATION_COLUMNS,
        {
            key: 'rosmimanFailureIds',
            header: 'Avería en Rosmiman',
            render: (difference) => {
                const codes = getEquipmentCodesForDifference(difference)
                const failureIds = getRosmimanFailureIds(
                    masterFile,
                    codes,
                    [difference.equipmentName],
                    difference.project,
                    difference.equipmentSheetName,
                )
                if (failureIds.length === 0) return ''
                return (
                    <span className="results-section__failure-links">
                        {failureIds.map((failureId, index) => (
                            <span key={failureId}>
                                {index > 0 && ' / '}
                                <a
                                    className="results-section__failure-link"
                                    href={`#${getFailureMasterRowId(failureId)}`}
                                    onClick={(event) => {
                                        event.preventDefault()
                                        onFailureNavigation(failureId)
                                    }}
                                >
                                    {failureId}
                                </a>
                            </span>
                        ))}
                    </span>
                )
            },
        },
        {
            key: 'masterEquipmentCode',
            header: 'Código Equipo',
            render: (difference) => {
                const code = getEquipmentCodesForDifference(difference).join(' / ')
                return code ? <CopyableEquipmentCode code={code} /> : ''
            },
        },
    ]
}

function getStatusMessage(comparison) {
    switch (comparison?.status) {
        case 'id-column-missing':
            return {
                role: 'alert',
                message: 'No se encontró la columna «ID» en el archivo maestro. No se realizó la comparación.',
            }
        case 'project-column-missing':
            return {
                role: 'alert',
                message: `No se encontró la columna «Proyecto» en el archivo maestro. No se pudo filtrar el proyecto ${comparison.projectNumber}.`,
            }
        case 'project-not-found':
            return {
                role: 'alert',
                message: `No hay averías del proyecto ${comparison.projectNumber} en el archivo maestro. No es posible realizar la comparación.`,
            }
        case 'family-column-missing':
            return {
                role: 'alert',
                message: 'No se encontró la columna «Familia» en el archivo maestro. No se realizó la comparación.',
            }
        case 'family-not-found':
            return {
                role: 'status',
                message: `No se ha encontrado ninguna familia en el archivo maestro que contenga «${comparison.familyPrefix}» (familias esperadas: ${(comparison.familyNames ?? []).join(', ')}).`,
            }
        case 'pds-column-missing':
            return {
                role: 'alert',
                message: 'Ninguna hoja disponible contiene columnas con «PDS». No se realizó la comparación.',
            }
        case 'equipment-no-data':
            return {
                role: 'alert',
                message: 'No hay filas utilizables en las hojas de equipos seleccionadas. No se realizó la comparación.',
            }
        case 'no-active-sheets':
            return {
                role: 'alert',
                message: 'Todas las hojas del archivo de equipos están excluidas. Selecciona al menos una hoja para comparar.',
            }
        default:
            return undefined
    }
}

function getMasterOptionalColumns(masterFile) {
    const normalizedMasterColumns = new Set(
        (masterFile?.columns ?? []).map((column) =>
            String(column).trim().replace(/\s+/g, ' ').toLowerCase()),
    )
    return [
        { key: 'status', header: 'Estado', source: 'Estado', render: (row) => getBracketedLetters(getRowValue(row.rowA, 'Estado')) },
        { key: 'description-general', header: 'Descripción', source: 'Descripción', render: (row) => getRowValue(row.rowA, 'Descripción') },
        { key: 'description', header: 'Descripción Equipo', source: 'Descripción Equipo', render: (row) => getRowValue(row.rowA, 'Descripción Equipo') },
        { key: 'road', header: 'Carretera', source: 'Carretera', render: (row) => getRowValue(row.rowA, 'Carretera') },
        { key: 'start-notice', header: 'FH.Aviso Inicio', source: 'FH.Aviso Inicio', render: (row) => formatExcelDateTime(getRowValue(row.rowA, 'FH.Aviso Inicio')) },
    ].filter((column) =>
        normalizedMasterColumns.has(column.source.toLowerCase()),
    )
}

export function prepareTablePresentation({
    comparison,
    masterFile,
    isEspiraFile,
    isCommunicationFile,
    communicationPresentation,
    activeTab,
    targetFailureId,
    onFailureNavigation,
}) {
    const communicationColumns = getCommunicationColumns(masterFile, onFailureNavigation)
    const communicationPanel = {
        differences: communicationPresentation.differences,
        emptyMessage: communicationPresentation.emptyMessage,
        hasMissingEquipmentCodes: communicationPresentation.hasMissingEquipmentCodes,
        columns: communicationColumns,
    }
    const common = {
        communicationPanel,
        showCommunication: isCommunicationFile,
        warnings: comparison?.warnings ?? [],
    }

    if (!comparison) {
        return {
            ...common,
            mode: 'waiting',
            placeholderMessage: isEspiraFile
                ? 'Carga ambos archivos para comparar las averías detectadas en los comentarios del archivo ESPIRA.'
                : 'Carga ambos archivos para comparar automáticamente todas las columnas PDS del archivo de equipos.',
        }
    }

    const statusMessage = getStatusMessage(comparison)
    if (statusMessage) {
        return { ...common, mode: 'status', statusMessage }
    }

    const { onlyInA, onlyInB, equipmentMismatches } = comparison
    const sortedOnlyInA = [...onlyInA].sort(compareMasterOnlyRows)
    const keyLabelB = comparison.keyLabelB
    const masterOptionalColumns = getMasterOptionalColumns(masterFile)
    const onlyAColumns = [
        { key: 'key', header: 'ID', render: (row) => row.key },
        ...masterOptionalColumns,
    ]
    const onlyBColumns = [
        { key: 'sheet', header: 'Hoja en equipos', render: (row) => row.sheetName },
        { key: 'value', header: `Valor en «${keyLabelB}»`, render: (row) => row.key },
        { key: 'cell', header: 'Celda', render: (row) => row.cellAddress },
    ]
    const equipmentMismatchColumns = [
        { key: 'key', header: 'ID avería', render: (row) => row.key },
        { key: 'equipmentNameB', header: 'Equipo Excel 2' },
        { key: 'equipmentNameA', header: 'Equipo maestro' },
        { key: 'sheetName', header: 'Hoja en equipos', render: (row) => row.sheetName },
        { key: 'cellAddress', header: 'Celda avería', render: (row) => row.cellAddress },
        { key: 'equipmentCellAddress', header: 'Celda equipo', render: (row) => row.equipmentCellAddress },
    ]
    const allTabs = [
        {
            id: 'only-in-master',
            label: 'Solo en el maestro',
            count: onlyInA.length,
            variant: 'warning',
            columns: onlyAColumns,
            rows: sortedOnlyInA,
            emptyMessage: 'No hay averías del maestro que falten en el archivo de equipos.',
        },
        {
            id: 'only-in-equipment',
            label: 'Solo en equipos',
            count: onlyInB.length,
            variant: 'danger',
            columns: onlyBColumns,
            rows: onlyInB,
            emptyMessage: 'No hay claves del archivo de equipos que falten en el maestro.',
        },
        {
            id: 'equipment-mismatches',
            label: 'Equipo no coincide',
            count: equipmentMismatches.length,
            variant: equipmentMismatches.length > 0 ? 'danger' : 'warning',
            columns: equipmentMismatchColumns,
            rows: equipmentMismatches,
            emptyMessage: comparison.equipmentMatchAvailable
                ? 'No hay averías asociadas a un equipo diferente.'
                : 'No se pudo comprobar: falta la columna «Descripción Equipo» en el maestro.',
        },
        {
            id: 'new-failures',
            label: 'Nuevas averías',
            count: communicationPanel.differences.length,
            variant: 'danger',
            columns: communicationColumns,
            rows: communicationPanel.differences,
            emptyMessage: !isCommunicationFile
                ? 'Esta comparación está disponible cuando el nombre del Excel 2 contiene «ASF» o «PVV».'
                : communicationPanel.emptyMessage,
        },
    ]
    const tabs = isEspiraFile
        ? allTabs.filter((tab) => !['equipment-mismatches', 'new-failures'].includes(tab.id))
        : allTabs
    const selectedTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]

    return {
        ...common,
        mode: 'results',
        missingOptionalColumns: comparison.missingOptionalColumns,
        equipmentMatchAvailable: comparison.equipmentMatchAvailable,
        masterOptionalColumns,
        tabs,
        selectedTab,
        rowId: selectedTab.id === 'only-in-master'
            ? (row) => getFailureMasterRowId(row.key)
            : undefined,
        rowClassName: selectedTab.id === 'only-in-master'
            ? (row) => String(row.key) === targetFailureId
                ? 'results-section__master-row--target'
                : ''
            : undefined,
    }
}
