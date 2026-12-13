import { downloadCsv } from '../../../utils/csv.js'

export function exportComparisonCsv(rows) {
    downloadCsv('comparacion-averias.csv', rows)
}
