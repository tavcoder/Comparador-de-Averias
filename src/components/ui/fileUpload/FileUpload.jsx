import { useId, useRef, useState } from 'react'
import './FileUpload.css'

const STATUS_LABELS = {
    idle: 'Arrastra el archivo aquí o haz clic para seleccionarlo',
    reading: 'Leyendo archivo…',
    success: 'Archivo cargado correctamente',
    error: 'Error al leer el archivo',
}

/**
 * @param {object} props
 * @param {string} props.title Nombre accesible del control de carga.
 * @param {string} props.description Instrucciones asociadas al control.
 * @param {'idle' | 'reading' | 'success' | 'error'} [props.status='idle'] Estado actual de la carga.
 * @param {string} [props.fileName=''] Nombre del archivo cargado correctamente.
 * @param {string} [props.error] Mensaje de error que se muestra cuando el estado es `error`.
 * @param {(file?: File) => void} props.onFile Callback que recibe el archivo seleccionado o soltado.
 */
export function FileUpload({ title, description, status = 'idle', fileName = '', error, onFile }) {
    const inputRef = useRef(null)
    const descriptionId = useId()
    const [dragOver, setDragOver] = useState(false)

    const handleFileChange = (event) => {
        onFile(event.target.files[0])
        event.target.value = ''
    }

    const handleDrop = (e) => {
        e.preventDefault()
        setDragOver(false)
        onFile(e.dataTransfer.files[0])
    }

    const handleDragOver = (event) => {
        event.preventDefault()
        setDragOver(true)
    }

    const isError = status === 'error'
    const isSuccess = status === 'success'

    return (
        <>
        <button
            type="button"
            className={[
                'file-upload',
                dragOver && 'file-upload--drag',
                isError && 'file-upload--error',
                isSuccess && 'file-upload--success',
            ].filter(Boolean).join(' ')}
            aria-describedby={descriptionId}
            aria-label={title}
            onDragOver={handleDragOver}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
        >
            <span className="file-upload__title">{title}</span>
            <span id={descriptionId} className="file-upload__description">{description}</span>
            {status !== 'reading' && (
                <span className={`file-upload__status file-upload__status--${status}`} role="status">
                    {isError ? error : STATUS_LABELS[status]}
                </span>
            )}
            {isSuccess && <span className="file-upload__file-name">{fileName}</span>}
        </button>
        <input
            ref={inputRef}
            className="file-upload__input"
            type="file"
            accept=".xlsx,.xls"
            tabIndex={-1}
            aria-hidden="true"
            onChange={handleFileChange}
        />
        </>
    )
}