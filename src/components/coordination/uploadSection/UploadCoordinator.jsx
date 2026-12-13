import { useExcelFile } from '../../../hooks/useExcelFile.js'
import { getFileFormatConfig } from './fileFormatConfig.js'
import { presentEquipmentFile } from './EquipmentFilePresenter.js'
import { prepareUploadPresentation } from './UploadPresenter.js'
import { UploadView } from './UploadView.jsx'

/**
 * @param {object} props
 * @param {object|null} props.masterFile Datos procesados del Excel maestro, si ya se cargó.
 * @param {object|null} props.equipmentFile Datos procesados del Excel de equipos, si ya se cargó.
 * @param {object|null} props.communicationFile Datos procesados del Excel de comunicaciones, si ya se cargó.
 * @param {string} props.masterUploadStatus Estado de lectura del archivo maestro.
 * @param {string} props.equipmentUploadStatus Estado de lectura del archivo de equipos.
 * @param {string} props.communicationUploadStatus Estado de lectura del archivo de comunicaciones.
 * @param {string[]} props.ignoredSheetNames Hojas del Excel de equipos excluidas por el usuario.
 * @param {(data: object) => void} props.onMasterFileLoaded Guarda los datos procesados del archivo maestro.
 * @param {(data: object) => void} props.onEquipmentFileLoaded Guarda los datos procesados del archivo de equipos.
 * @param {(data: object) => void} props.onCommunicationFileLoaded Guarda los datos procesados del archivo de comunicaciones.
 * @param {(status: string) => void} props.onMasterStatusChange Actualiza el estado de carga del archivo maestro.
 * @param {(status: string) => void} props.onEquipmentStatusChange Actualiza el estado de carga del archivo de equipos.
 * @param {(status: string) => void} props.onCommunicationStatusChange Actualiza el estado de carga del archivo de comunicaciones.
 * @param {() => void} props.onMasterFileReadStart Limpia los datos anteriores antes de leer el maestro.
 * @param {() => void} props.onEquipmentFileReadStart Limpia los datos anteriores antes de leer equipos.
 * @param {() => void} props.onCommunicationFileReadStart Limpia los datos anteriores antes de leer comunicaciones.
 * @param {(sheetName: string, shouldIgnore: boolean) => void} props.onIgnoredSheetChange
 * Actualiza si una hoja de equipos debe excluirse.
 */
export function UploadCoordinator({
    masterFile,
    equipmentFile,
    communicationFile,
    masterUploadStatus,
    equipmentUploadStatus,
    communicationUploadStatus,
    ignoredSheetNames,
    onMasterFileLoaded,
    onEquipmentFileLoaded,
    onCommunicationFileLoaded,
    onMasterStatusChange,
    onEquipmentStatusChange,
    onCommunicationStatusChange,
    onMasterFileReadStart,
    onEquipmentFileReadStart,
    onCommunicationFileReadStart,
    onIgnoredSheetChange,
}) {
    const format = getFileFormatConfig(equipmentFile?.name)
    const masterUpload = useExcelFile(onMasterFileLoaded, {
        role: 'master',
        onStatusChange: onMasterStatusChange,
    })
    const equipmentUpload = useExcelFile(onEquipmentFileLoaded, {
        role: 'equipment',
        onStatusChange: onEquipmentStatusChange,
    })
    const communicationUpload = useExcelFile(onCommunicationFileLoaded, {
        role: format.communicationReferenceRole,
        onStatusChange: onCommunicationStatusChange,
    })
    const equipmentPresentation = presentEquipmentFile(equipmentFile, ignoredSheetNames)
    const presentation = prepareUploadPresentation({
        masterFile,
        equipmentFile,
        communicationFile,
        format,
        equipmentPresentation,
    })

    const handleMasterFile = (file) => {
        onMasterFileReadStart()
        return masterUpload.readFile(file)
    }
    const handleEquipmentFile = (file) => {
        onEquipmentFileReadStart()
        return equipmentUpload.readFile(file)
    }
    const handleCommunicationFile = (file) => {
        onCommunicationFileReadStart()
        return communicationUpload.readFile(file)
    }

    return (
        <UploadView
            presentation={presentation}
            statuses={{
                master: masterUploadStatus,
                equipment: equipmentUploadStatus,
                communication: communicationUploadStatus,
            }}
            errors={{
                master: masterUpload.error,
                equipment: equipmentUpload.error,
                communication: communicationUpload.error,
            }}
            onFileSelected={{
                master: handleMasterFile,
                equipment: handleEquipmentFile,
                communication: handleCommunicationFile,
            }}
            onIgnoredSheetChange={onIgnoredSheetChange}
        />
    )
}
