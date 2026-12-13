import {
    compareMasterOnlyRows,
    formatExcelDateTime,
    getBracketedLetters,
    getRowValue,
} from './resultsHelpers.js'

export function prepareExportRows({ comparison, masterOptionalColumns }) {
    const {
        onlyInA,
        onlyInB,
        equipmentMismatches = [],
        keyLabelB,
    } = comparison
    const sortedOnlyInA = [...onlyInA].sort(compareMasterOnlyRows)
    const equipmentValueHeader = `Valor en «${keyLabelB}»`
    const optionalHeaders = masterOptionalColumns.map((column) => column.header)
    const headers = [
        'Resultado',
        'ID',
        ...optionalHeaders,
        'Hoja en equipos',
        equipmentValueHeader,
        'Equipo en Excel 2',
        'Equipo en maestro',
        'Celda',
        'Celda equipo',
    ]

    return [
        ...sortedOnlyInA.map((match) => ({
            Resultado: 'Solo en el maestro',
            ID: match.key,
            ...Object.fromEntries(masterOptionalColumns.map((column) => [
                column.header,
                column.source === 'Estado'
                    ? getBracketedLetters(getRowValue(match.rowA, column.source))
                    : column.source === 'FH.Aviso Inicio'
                        ? formatExcelDateTime(getRowValue(match.rowA, column.source))
                        : getRowValue(match.rowA, column.source),
            ])),
            'Hoja en equipos': '',
            [equipmentValueHeader]: '',
            'Equipo en Excel 2': '',
            'Equipo en maestro': '',
            Celda: '',
            'Celda equipo': '',
        })),
        ...onlyInB.map((match) => ({
            Resultado: 'Solo en equipos',
            ID: '',
            ...Object.fromEntries(optionalHeaders.map((header) => [header, ''])),
            'Hoja en equipos': match.sheetName,
            [equipmentValueHeader]: match.key,
            'Equipo en Excel 2': '',
            'Equipo en maestro': '',
            Celda: match.cellAddress,
            'Celda equipo': '',
        })),
        ...equipmentMismatches.map((match) => ({
            Resultado: 'Avería asociada a otro equipo',
            ID: match.key,
            ...Object.fromEntries(optionalHeaders.map((header) => [
                header,
                header === 'Descripción Equipo' ? match.equipmentNameA : '',
            ])),
            'Hoja en equipos': match.sheetName,
            [equipmentValueHeader]: match.key,
            'Equipo en Excel 2': match.equipmentNameB,
            'Equipo en maestro': match.equipmentNameA,
            Celda: match.cellAddress,
            'Celda equipo': match.equipmentCellAddress,
        })),
    ].map((row) => Object.fromEntries(headers.map((header) => [header, row[header] ?? ''])))
}
