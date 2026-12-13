import { useReducer } from 'react'
import { ComparisonContext } from './comparisonContext.js'
import { getStoredComparisonZone } from '../utils/comparisonZone.js'

const initialState = {
    masterFile: null,
    equipmentFile: null,
    communicationFile: null,
    comparisonRevision: 0,
    ignoredSheetNames: [],
    zone: getStoredComparisonZone(),
    masterUploadStatus: 'idle',
    equipmentUploadStatus: 'idle',
    communicationUploadStatus: 'idle',
}

function comparisonReducer(state, action) {
    switch (action.type) {
        case 'SET_MASTER_FILE':
            return { ...state, masterFile: action.payload }
        case 'SET_EQUIPMENT_FILE':
            return {
                ...state,
                equipmentFile: action.payload,
                communicationFile: null,
                communicationUploadStatus: 'idle',
                ignoredSheetNames: action.payload?.defaultIgnoredSheetNames ?? [],
            }
        case 'SET_COMMUNICATION_FILE':
            return { ...state, communicationFile: action.payload }
        case 'SET_IGNORED_SHEETS':
            return { ...state, ignoredSheetNames: action.payload }
        case 'RECALCULATE_COMPARISON':
            return { ...state, comparisonRevision: state.comparisonRevision + 1 }
        case 'SET_ZONE':
            return { ...state, zone: action.payload }
        case 'SET_UPLOAD_STATUS':
            if (action.payload.file === 'master') {
                return { ...state, masterUploadStatus: action.payload.status }
            }
            if (action.payload.file === 'equipment') {
                return { ...state, equipmentUploadStatus: action.payload.status }
            }
            return { ...state, communicationUploadStatus: action.payload.status }
        case 'RESET':
            return {
                ...initialState,
                masterFile: state.masterFile,
                masterUploadStatus: state.masterUploadStatus,
                zone: state.zone,
            }
        default:
            return state
    }
}

export function ComparisonProvider({ children }) {
    const [state, dispatch] = useReducer(comparisonReducer, initialState)
    return (
        <ComparisonContext.Provider value={{ state, dispatch }}>
            {children}
        </ComparisonContext.Provider>
    )
}
