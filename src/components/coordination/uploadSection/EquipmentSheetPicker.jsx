/**
 * @param {object} props
 * @param {Array<object>} props.sheetOptions Opciones preparadas para mostrar el estado de cada hoja.
 * @param {(sheetName: string, shouldIgnore: boolean) => void} props.onIgnoredSheetChange
 * Callback que comunica el cambio de exclusión de una hoja.
 */
export function EquipmentSheetPicker({ sheetOptions, onIgnoredSheetChange }) {
    return (
        <>
            <fieldset className="upload-section__sheet-picker">
                <legend>Hojas que se ignorarán</legend>
                <p className="upload-section__sheet-help">
                    Las hojas predeterminadas se ignoran automáticamente. Puedes añadir otras;
                    los resultados se actualizan al cambiar la selección.
                </p>
                <div className="upload-section__sheet-list">
                    {sheetOptions.map((option) => (
                        <label className="upload-section__sheet-option" key={option.sheetName}>
                            <input
                                type="checkbox"
                                checked={option.isIgnored}
                                disabled={option.isDefaultIgnored}
                                onChange={(event) =>
                                    onIgnoredSheetChange(option.sheetName, event.target.checked)
                                }
                            />
                            <span>{option.sheetName}</span>
                            {option.isDefaultIgnored && (
                                <span className="upload-section__sheet-default">Predeterminada</span>
                            )}
                        </label>
                    ))}
                </div>
            </fieldset>
        </>
    )
}
