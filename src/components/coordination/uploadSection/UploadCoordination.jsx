import { useCallback } from 'react'
import { useComparisonStore } from '../../../context/useComparisonStore.js'
import { UploadCoordinator } from './UploadCoordinator.jsx'

const EMPTY_IGNORED_SHEET_NAMES = []

// Conecta el store de comparación con el flujo de carga sin leer ni presentar archivos.
export function UploadCoordination() {
    const { state, dispatch } = useComparisonStore()
    // Evita reemplazar la lista por un array nuevo cuando todavía no hay hojas ignoradas.
    const ignoredSheetNames = state.ignoredSheetNames ?? EMPTY_IGNORED_SHEET_NAMES

    // Guarda los resultados de lectura en la ranura del archivo correspondiente.
    const onMasterFileLoaded = useCallback(
        (data) => dispatch({ type: 'SET_MASTER_FILE', payload: data }),
        [dispatch],
    )
    const onEquipmentFileLoaded = useCallback(
        (data) => dispatch({ type: 'SET_EQUIPMENT_FILE', payload: data }),
        [dispatch],
    )
    const onCommunicationFileLoaded = useCallback(
        (data) => dispatch({ type: 'SET_COMMUNICATION_FILE', payload: data }),
        [dispatch],
    )

    // Publica por separado el estado de carga de cada archivo.
    const onMasterStatusChange = useCallback(
        (status) => dispatch({ type: 'SET_UPLOAD_STATUS', payload: { file: 'master', status } }),
        [dispatch],
    )
    const onEquipmentStatusChange = useCallback(
        (status) => dispatch({ type: 'SET_UPLOAD_STATUS', payload: { file: 'equipment', status } }),
        [dispatch],
    )
    const onCommunicationStatusChange = useCallback(
        (status) => dispatch({ type: 'SET_UPLOAD_STATUS', payload: { file: 'communication', status } }),
        [dispatch],
    )

    // Descarta los datos anteriores al empezar una nueva lectura.
    const onMasterFileReadStart = useCallback(
        () => dispatch({ type: 'SET_MASTER_FILE', payload: null }),
        [dispatch],
    )
    const onEquipmentFileReadStart = useCallback(
        () => dispatch({ type: 'SET_EQUIPMENT_FILE', payload: null }),
        [dispatch],
    )
    const onCommunicationFileReadStart = useCallback(
        () => dispatch({ type: 'SET_COMMUNICATION_FILE', payload: null }),
        [dispatch],
    )

    // Actualiza la lista global de hojas ignoradas sin duplicar nombres.
    const onIgnoredSheetChange = useCallback((sheetName, shouldIgnore) => {
        const ignored = new Set(ignoredSheetNames)
        if (shouldIgnore) ignored.add(sheetName)
        else ignored.delete(sheetName)
        dispatch({ type: 'SET_IGNORED_SHEETS', payload: [...ignored] })
    }, [dispatch, ignoredSheetNames])

    // Entrega el estado y sus acciones al coordinador, que se ocupa del proceso de carga.
    return (
        <UploadCoordinator
            masterFile={state.masterFile}
            equipmentFile={state.equipmentFile}
            communicationFile={state.communicationFile}
            masterUploadStatus={state.masterUploadStatus}
            equipmentUploadStatus={state.equipmentUploadStatus}
            communicationUploadStatus={state.communicationUploadStatus}
            ignoredSheetNames={ignoredSheetNames}
            onMasterFileLoaded={onMasterFileLoaded}
            onEquipmentFileLoaded={onEquipmentFileLoaded}
            onCommunicationFileLoaded={onCommunicationFileLoaded}
            onMasterStatusChange={onMasterStatusChange}
            onEquipmentStatusChange={onEquipmentStatusChange}
            onCommunicationStatusChange={onCommunicationStatusChange}
            onMasterFileReadStart={onMasterFileReadStart}
            onEquipmentFileReadStart={onEquipmentFileReadStart}
            onCommunicationFileReadStart={onCommunicationFileReadStart}
            onIgnoredSheetChange={onIgnoredSheetChange}
        />
    )
}
