import { FileUpload } from '../../ui/fileUpload/FileUpload.jsx'
import { Alert } from '../../ui/feedback/Alert.jsx'
import { EquipmentSheetPicker } from './EquipmentSheetPicker.jsx'
import './UploadView.css'

/**
 * @param {object} props
 * @param {object} props.presentation Contenido preparado para maestro, equipos y comunicaciones.
 * @param {object} props.statuses Estado de carga de cada tipo de archivo.
 * @param {object} props.errors Errores de lectura asociados a cada carga.
 * @param {object} props.onFileSelected Callbacks para iniciar la carga de cada tipo de archivo.
 * @param {(sheetName: string, shouldIgnore: boolean) => void} props.onIgnoredSheetChange
 * Callback para comunicar cambios en la selección de hojas ignoradas.
 */
export function UploadView({
    presentation,
    statuses,
    errors,
    onFileSelected,
    onIgnoredSheetChange,
}) {
    const { master, equipment, communication } = presentation

    return (
        <section className="upload-section">
            <div className="upload-section__grid">
                <div className="upload-section__column">
                    <FileUpload
                        title={master.title}
                        description={master.description}
                        status={statuses.master}
                        fileName={master.fileName}
                        error={errors.master}
                        onFile={onFileSelected.master}
                    />
                    {master.rowCountText && (
                        <p className="upload-section__meta">{master.rowCountText}</p>
                    )}
                </div>

                <div className="upload-section__column">
                    <FileUpload
                        title={equipment.title}
                        description={equipment.description}
                        status={statuses.equipment}
                        fileName={equipment.fileName}
                        error={errors.equipment}
                        onFile={onFileSelected.equipment}
                    />

                    <p className="upload-section__sheet-help" role="status">
                        {equipment.helpText}
                    </p>
                    {equipment.alerts.map((alert, index) => (
                        <Alert
                            key={`${alert.kind}-${index}`}
                            type={alert.kind}
                            message={alert.text}
                        />
                    ))}

                    {equipment.showSheetPicker && (
                        <EquipmentSheetPicker
                            sheetOptions={equipment.sheetOptions}
                            onIgnoredSheetChange={onIgnoredSheetChange}
                        />
                    )}
                </div>

                {communication && (
                    <div className="upload-section__column">
                        <FileUpload
                            title={communication.title}
                            description={communication.description}
                            status={statuses.communication}
                            fileName={communication.fileName}
                            error={errors.communication}
                            onFile={onFileSelected.communication}
                        />
                        {communication.rowCountText && (
                            <p className="upload-section__meta">{communication.rowCountText}</p>
                        )}
                    </div>
                )}
            </div>
        </section>
    )
}
