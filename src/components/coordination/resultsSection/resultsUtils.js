import { equipmentDictionary } from '../../../data/equipmentDictionary.js'
import {
    normalizeEquipmentName,
    normalizeEquipmentNameFromFileB,
} from '../../../utils/comparision.js'

function getEquipmentType(equipmentName) {
    const normalizedName = String(equipmentName ?? '').toUpperCase()
    if (/(^|[^A-Z])PMV([^A-Z]|$)/.test(normalizedName)) return 'PMV'
    if (/(^|[^A-Z])TV([^A-Z]|$)/.test(normalizedName)) return 'TV'
    if (/(^|[^A-Z])(PVV|SLV|SMV)([^A-Z]|$)/.test(normalizedName)) return 'PVV'
    if (/(^|[^A-Z])ASF([^A-Z]|$)/.test(normalizedName)) return 'ASF'
    return ''
}

const equipmentCodesByProjectRoadAndDescription = new Map(
    ['Proyecto 1', 'Proyecto 2'].map((project) => [
        project,
        new Map(Object.entries(equipmentDictionary[project] ?? {}).map(([road, equipmentByDescription]) => [
            normalizeEquipmentName(road),
            new Map(Object.entries(equipmentByDescription).map(([equipmentType, equipmentByName]) => [
                equipmentType,
                new Map(Object.entries(equipmentByName).map(([equipmentName, equipmentCode]) => [
                    normalizeEquipmentName(equipmentName),
                    Array.isArray(equipmentCode) ? equipmentCode : [equipmentCode],
                ])),
            ])),
        ])),
    ]),
)

export function getEquipmentCodesForDifference(difference) {
    const projectRoads = equipmentCodesByProjectRoadAndDescription.get(difference.project)
    const normalizedSheetName = normalizeEquipmentName(difference.equipmentSheetName)
    if (!projectRoads || normalizedSheetName.length < 3) return []

    const equipmentType = getEquipmentType(difference.equipmentName)
    const equipmentName = normalizeEquipmentNameFromFileB(difference.equipmentName)
    const matchingCodes = []

    projectRoads.forEach((types, road) => {
        const roadPrefix = road.slice(0, Math.min(4, road.length))
        if (roadPrefix.length < 3 || !normalizedSheetName.includes(roadPrefix)) return
        matchingCodes.push(...(types.get(equipmentType)?.get(equipmentName) ?? []))
    })

    return [...new Set(matchingCodes)]
}

export function getFailureMasterRowId(failureId) {
    return `failure-master-${encodeURIComponent(String(failureId))}`
}
