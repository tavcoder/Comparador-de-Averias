export function rowsToCsv(rows) {
    if (rows.length === 0) return ''
    const headers = Object.keys(rows[0])
    const escape = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`
    const lines = [headers.map(escape).join(',')]
    rows.forEach((row) => lines.push(headers.map((h) => escape(row[h])).join(',')))
    return lines.join('\r\n')
}

export function downloadCsv(filename, rows) {
    const blob = new Blob(['﻿' + rowsToCsv(rows)], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}