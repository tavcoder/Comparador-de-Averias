import { useState } from 'react'
import { useComparison } from '../../../hooks/useComparision.js'
import { useComparisonStore } from '../../../context/useComparisonStore.js'
import { calculateCommunicationDifferences } from '../../../utils/ComparisonEngine.js'
import {
    isAsfEquipmentFile,
    isEspiraEquipmentFile,
    isPvvEquipmentFile,
} from '../../../utils/excel.js'
import { prepareCommunicationPresentation } from './CommunicationPresenter.js'
import { exportComparisonCsv } from './ComparisonExporter.js'
import { prepareExportRows } from './ExportPresenter.js'
import { ResultsNavigation } from './ResultsNavigation.jsx'
import { prepareTablePresentation } from './TablePresenter.jsx'
import { ResultsView } from './ResultsView.jsx'

export function ResultsCoordinator() {
    const { state, dispatch } = useComparisonStore()
    const comparison = useComparison(state)
    const [activeTab, setActiveTab] = useState('only-in-master')
    const [targetFailureId, setTargetFailureId] = useState('')
    const [showNotFound, setShowNotFound] = useState(true)
    const isEspiraFile = isEspiraEquipmentFile(state.equipmentFile?.name)
    const isPvvFile = isPvvEquipmentFile(state.equipmentFile?.name)
    const isCommunicationFile = isAsfEquipmentFile(state.equipmentFile?.name) || isPvvFile
    const { allDifferences } = calculateCommunicationDifferences({
        equipmentFile: state.equipmentFile,
        communicationFile: state.communicationFile,
        zone: state.zone,
    })
    const communicationPresentation = prepareCommunicationPresentation({
        allDifferences,
        communicationFile: state.communicationFile,
        isPvvFile,
        showNotFound,
    })

    const handleFailureNavigation = (failureId) => {
        setTargetFailureId(String(failureId))
        setActiveTab('only-in-master')
    }
    const presentation = prepareTablePresentation({
        comparison,
        masterFile: state.masterFile,
        isEspiraFile,
        isCommunicationFile,
        communicationPresentation,
        activeTab,
        targetFailureId,
        onFailureNavigation: handleFailureNavigation,
    })
    const handleTabKeyDown = (event) => {
        const { tabs, selectedTab } = presentation
        if (!tabs || !selectedTab) return

        const currentIndex = tabs.findIndex((tab) => tab.id === selectedTab.id)
        let nextIndex
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % tabs.length
        else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
        else if (event.key === 'Home') nextIndex = 0
        else if (event.key === 'End') nextIndex = tabs.length - 1
        else return

        event.preventDefault()
        setActiveTab(tabs[nextIndex].id)
        event.currentTarget
            .querySelector(`[data-tab-id="${tabs[nextIndex].id}"]`)
            ?.focus()
    }
    const handleDownload = () => {
        const rows = prepareExportRows({
            comparison,
            masterOptionalColumns: presentation.masterOptionalColumns,
        })
        exportComparisonCsv(rows)
    }

    return (
        <>
            <ResultsNavigation
                activeTab={activeTab}
                targetFailureId={targetFailureId}
            />
            <ResultsView
                presentation={presentation}
                showNotFound={showNotFound}
                onShowNotFoundChange={setShowNotFound}
                onRecalculate={() => dispatch({ type: 'RECALCULATE_COMPARISON' })}
                onDownload={handleDownload}
                onReset={() => dispatch({ type: 'RESET' })}
                onTabChange={setActiveTab}
                onTabKeyDown={handleTabKeyDown}
            />
        </>
    )
}
