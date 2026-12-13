import './Alert.css'

const ALERT_PRESENTATION = {
    alert: {
        role: 'alert',
        className: 'user-feedback__alert user-feedback__alert--alert',
    },
    info: {
        role: 'status',
        className: 'user-feedback__alert user-feedback__alert--info',
    },
}

export function Alert({ type, message }) {
    const presentation = Object.prototype.hasOwnProperty.call(ALERT_PRESENTATION, type)
        ? ALERT_PRESENTATION[type]
        : null
    if (!presentation || typeof message !== 'string' || !message.trim()) return null

    return (
        <p className={presentation.className} role={presentation.role}>
            {message}
        </p>
    )
}
