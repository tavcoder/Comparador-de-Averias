import Badge from '../../ui/badge/Badge.jsx'
import Button from '../../ui/button/Button.jsx'
import Table from '../../ui/table/Table.jsx'
import './ResultsSection.css'

/**
 * @param {object} props
 * @param {object} props.panel Datos preparados de las diferencias de comunicación.
 * @param {boolean} props.showNotFound Indica si se muestran los equipos no encontrados.
 * @param {(show: boolean) => void} props.onShowNotFoundChange Actualiza el filtro de equipos no encontrados.
 */
function CommunicationResultsPanel({
    panel,
    showNotFound,
    onShowNotFoundChange,
}) {
    return (
        <>
            <div className="results-section__tabs" role="tablist" aria-label="Categorías de nuevas averías">
                <button
                    id="results-tab-new-failures"
                    className="results-section__tab"
                    type="button"
                    role="tab"
                    aria-selected="true"
                    aria-controls="results-tabpanel-new-failures"
                >
                    Nuevas averías <Badge variant="danger">{panel.differences.length}</Badge>
                </button>
            </div>
            <article
                className="results-section__block"
                id="results-tabpanel-new-failures"
                role="tabpanel"
                aria-labelledby="results-tab-new-failures"
                tabIndex={0}
            >
                <h3 className="results-section__subtitle">Nuevas averías</h3>
                {panel.hasMissingEquipmentCodes && (
                    <p className="results-section__notice" role="status">
                        Hay equipos sin código asignado en el diccionario del proyecto correspondiente. Revisa las entradas de «Proyecto 1» o «Proyecto 2» en src/data/equipmentDictionary.json.
                    </p>
                )}
                <label className="results-section__filter">
                    <input
                        type="checkbox"
                        checked={showNotFound}
                        onChange={(event) => onShowNotFoundChange(event.target.checked)}
                    />
                    Mostrar equipos no encontrados
                </label>
                <Table
                    columns={panel.columns}
                    rows={panel.differences}
                    emptyMessage={panel.emptyMessage}
                />
            </article>
        </>
    )
}

/**
 * @param {object} props
 * @param {object} props.presentation Datos preparados para mostrar el estado, las pestañas y sus resultados.
 * @param {boolean} props.showNotFound Indica si se muestran los equipos no encontrados.
 * @param {(show: boolean) => void} props.onShowNotFoundChange Actualiza el filtro de equipos no encontrados.
 * @param {() => void} props.onRecalculate Solicita recalcular la comparación.
 * @param {() => void} props.onDownload Descarga el informe de resultados.
 * @param {() => void} props.onReset Reinicia el comparador.
 * @param {(tabId: string) => void} props.onTabChange Selecciona la pestaña de resultados indicada.
 * @param {(event: KeyboardEvent) => void} props.onTabKeyDown Gestiona la navegación por teclado entre pestañas.
 */
export function ResultsView({
    presentation,
    showNotFound,
    onShowNotFoundChange,
    onRecalculate,
    onDownload,
    onReset,
    onTabChange,
    onTabKeyDown,
}) {
    if (presentation.mode !== 'results') {
        return (
            <section className="results-section">
                {presentation.warnings.map((warning) => (
                    <p className="results-section__notice" role="status" key={warning}>{warning}</p>
                ))}
                <p
                    className="results-section__placeholder"
                    role={presentation.statusMessage?.role}
                >
                    {presentation.statusMessage?.message ?? presentation.placeholderMessage}
                </p>
                {presentation.showCommunication && (
                    <CommunicationResultsPanel
                        panel={presentation.communicationPanel}
                        showNotFound={showNotFound}
                        onShowNotFoundChange={onShowNotFoundChange}
                    />
                )}
            </section>
        )
    }

    const { selectedTab, tabs } = presentation

    return (
        <section className="results-section">
            {presentation.warnings.map((warning) => (
                <p className="results-section__notice" role="status" key={warning}>{warning}</p>
            ))}
            {presentation.missingOptionalColumns.length > 0 && (
                <p className="results-section__notice" role="status">
                    No se encontraron estas columnas opcionales en el maestro: {presentation.missingOptionalColumns.join(', ')}. Se mostrarán solo las disponibles.
                </p>
            )}
            {!presentation.equipmentMatchAvailable && (
                <p className="results-section__notice" role="status">
                    No se puede comprobar que la avería del Excel 2 corresponda al mismo equipo porque falta «Descripción Equipo» en el maestro.
                </p>
            )}
            <header className="results-section__header">
                <h2 className="results-section__title">Resultado de la comparación</h2>
                <div className="results-section__actions">
                    <Button variant="secondary" onClick={onRecalculate}>
                        Recalcular comparación
                    </Button>
                    <Button variant="secondary" onClick={onDownload}>Descargar informe CSV</Button>
                    <Button variant="secondary" onClick={onReset}>Empezar de nuevo</Button>
                </div>
            </header>

            <div
                className="results-section__tabs"
                role="tablist"
                aria-label="Categorías de resultados"
                onKeyDown={onTabKeyDown}
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        id={`results-tab-${tab.id}`}
                        className="results-section__tab"
                        type="button"
                        role="tab"
                        aria-selected={selectedTab.id === tab.id}
                        aria-controls="results-tabpanel"
                        tabIndex={selectedTab.id === tab.id ? 0 : -1}
                        data-tab-id={tab.id}
                        onClick={() => onTabChange(tab.id)}
                    >
                        {tab.label} <Badge variant={tab.variant}>{tab.count}</Badge>
                    </button>
                ))}
            </div>

            <article
                className="results-section__block"
                id="results-tabpanel"
                role="tabpanel"
                aria-labelledby={`results-tab-${selectedTab.id}`}
                tabIndex={0}
            >
                <h3 className="results-section__subtitle">{selectedTab.label}</h3>
                {selectedTab.id === 'new-failures' && (
                    <label className="results-section__filter">
                        <input
                            type="checkbox"
                            checked={showNotFound}
                            onChange={(event) => onShowNotFoundChange(event.target.checked)}
                        />
                        Mostrar equipos no encontrados
                    </label>
                )}
                {selectedTab.id === 'new-failures' && presentation.communicationPanel.hasMissingEquipmentCodes && (
                    <p className="results-section__notice" role="status">
                        Hay equipos sin código asignado en el diccionario del proyecto correspondiente. Revisa las entradas de «Proyecto 1» o «Proyecto 2» en src/data/equipmentDictionary.json.
                    </p>
                )}
                <Table
                    columns={selectedTab.columns}
                    rows={selectedTab.rows}
                    emptyMessage={selectedTab.emptyMessage}
                    rowId={presentation.rowId}
                    rowClassName={presentation.rowClassName}
                />
            </article>
        </section>
    )
}
