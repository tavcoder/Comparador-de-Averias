import './Table.css'

/**
 * Tabla genérica. columns: [{ key, header, render?: (row) => ReactNode }]
 * rows: cualquier array de objetos (usamos el índice como key: es un reporte estático).
 */
export default function Table({
    columns,
    rows,
    emptyMessage = 'Sin datos',
    rowId,
    rowClassName,
}) {
    if (rows.length === 0) return <p className="table__empty">{emptyMessage}</p>
    return (
        <div className="table__wrapper">
            <table className="table">
                <thead>
                    <tr>
                        {columns.map((col) => <th key={col.key} scope="col">{col.header}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr
                            key={i}
                            id={rowId ? rowId(row) : undefined}
                            className={rowClassName ? rowClassName(row) : undefined}
                            tabIndex={rowId ? -1 : undefined}
                        >
                            {columns.map((col) => (
                                <td key={col.key}>
                                    {col.render ? col.render(row) : String(row[col.key] ?? '')}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}