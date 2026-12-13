import { ComparisonProvider } from '../context/ComparisionContext.jsx'
import { useComparisonStore } from '../context/useComparisonStore.js'
import { persistComparisonZone } from '../utils/comparisonZone.js'
import { LoadingOverlay } from '../components/ui/feedback/LoadingOverlay.jsx'
import { UploadCoordination } from '../components/coordination/uploadSection/UploadCoordination.jsx'
import { ResultsCoordinator } from '../components/coordination/resultsSection/ResultsCoordinator.jsx'
import './ComparatorPage.css'

function ComparatorContent() {
    const { state, dispatch } = useComparisonStore()
    const isReadingFile = state.masterUploadStatus === 'reading'
        || state.equipmentUploadStatus === 'reading'
        || state.communicationUploadStatus === 'reading'
    const handleZoneChange = (zone) => {
        persistComparisonZone(zone)
        dispatch({ type: 'SET_ZONE', payload: zone })
    }

    return (
        <>
            <div className="comparator-page" inert={isReadingFile}>
                <header className="comparator-page__header">
                    <div className="comparator-page__heading">
                        <h1 className="comparator-page__title">Comparador de averías</h1>
                        <fieldset className="comparator-page__zone">
                            <legend>Zona de comprobación</legend>
                            <label>
                                <input
                                    type="radio"
                                    name="comparison-zone"
                                    value="norte"
                                    checked={state.zone === 'norte'}
                                    onChange={() => handleZoneChange('norte')}
                                />
                                Norte
                            </label>
                            <label>
                                <input
                                    type="radio"
                                    name="comparison-zone"
                                    value="sur"
                                    checked={state.zone === 'sur'}
                                    onChange={() => handleZoneChange('sur')}
                                />
                                Sur
                            </label>
                        </fieldset>
                    </div>
                    <p className="comparator-page__subtitle">
                        Cruza el archivo de equipos contra el histórico maestro de averías en la zona seleccionada.
                    </p>
                </header>
                <main className="comparator-page__main">
                    <UploadCoordination />
                    <ResultsCoordinator />
                </main>
            </div>
            {isReadingFile && <LoadingOverlay />}
        </>
    )
}

export function ComparatorPage() {
    return (
        <ComparisonProvider>
            <ComparatorContent />
        </ComparisonProvider>
    )
}