import { useCallback, useState } from 'react'
import { readExcelFile } from '../utils/excel.js'

/**
 * Encapsula el ciclo de vida de lectura de UN archivo Excel:
 * idle → reading → success | error
 *
 * onSuccess recibe { name, sheetName, columns, rows }
 */
export function useExcelFile(onSuccess, options = {}) {
  const { role = 'master', onStatusChange } = options
  const [status, setStatus] = useState('idle') // idle | reading | success | error
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState(null)

  const readFile = useCallback(async (file) => {
    if (!file) return
    setStatus('reading')
    onStatusChange?.('reading')
    setError(null)
    setFileName(file.name)
    try {
      const data = await readExcelFile(file, { role })
      setStatus('success')
      onStatusChange?.('success')
      onSuccess({ name: file.name, ...data })
      return true
    } catch (cause) {
      setStatus('error')
      onStatusChange?.('error')
      setError(cause instanceof Error ? cause.message : 'No se pudo leer el archivo Excel.')
      return false
    }
  }, [role, onSuccess, onStatusChange])

  return { status, fileName, error, readFile }
}