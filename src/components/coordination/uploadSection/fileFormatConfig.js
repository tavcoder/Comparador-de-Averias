import {
    isAsfEquipmentFile,
    isEspiraEquipmentFile,
    isPvvEquipmentFile,
} from '../../../utils/excel.js'

export function getFileFormatConfig(equipmentFileName) {
    const isEspira = isEspiraEquipmentFile(equipmentFileName)
    const isAsf = isAsfEquipmentFile(equipmentFileName)
    const isPvv = isPvvEquipmentFile(equipmentFileName)

    return {
        isEspira,
        isAsf,
        isPvv,
        hasCommunicationReference: isAsf || isPvv,
        communicationReferenceRole: isPvv ? 'pvvReference' : 'asfReference',
    }
}
