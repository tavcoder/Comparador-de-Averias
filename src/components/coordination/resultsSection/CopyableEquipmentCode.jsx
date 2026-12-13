import { useState } from 'react'

export function CopyableEquipmentCode({ code }) {
    const [copyResult, setCopyResult] = useState('')

    const handleCopy = () => {
        if (typeof navigator === 'undefined' || typeof navigator.clipboard?.writeText !== 'function') {
            setCopyResult('unavailable')
            return
        }

        navigator.clipboard.writeText(code).then(
            () => setCopyResult('copied'),
            (error) => {
                console.error('No se pudo copiar el código de equipo.', error)
                setCopyResult('error')
            },
        )
    }

    const feedbackText = copyResult === 'copied'
        ? 'Copiado'
        : copyResult === 'unavailable'
            ? 'Portapapeles no disponible'
            : copyResult === 'error'
                ? 'No se pudo copiar'
                : ''

    return (
        <span className="results-section__copy-code-cell">
            <button
                className="results-section__copy-code"
                type="button"
                onClick={handleCopy}
                aria-label={`Copiar código de equipo: ${code}`}
                title="Copiar código al portapapeles"
            >
                {code}
            </button>
            {feedbackText && (
                <span
                    className={`results-section__copy-feedback${copyResult === 'copied' ? '' : ' results-section__copy-feedback--error'}`}
                    role="status"
                >
                    {feedbackText}
                </span>
            )}
        </span>
    )
}
