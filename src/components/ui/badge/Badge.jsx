import './Badge.css'

const VARIANTS = ['success', 'danger', 'warning', 'neutral']

export default function Badge({ variant = 'neutral', children }) {
    const safeVariant = VARIANTS.includes(variant) ? variant : 'neutral'
    return <span className={`badge badge--${safeVariant}`}>{children}</span>
}