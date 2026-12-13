import { useEffect } from 'react'
import { getFailureMasterRowId } from './resultsUtils.js'

export function ResultsNavigation({ activeTab, targetFailureId }) {
    useEffect(() => {
        if (activeTab !== 'only-in-master' || !targetFailureId) return undefined

        const frameId = window.requestAnimationFrame(() => {
            const row = document.getElementById(getFailureMasterRowId(targetFailureId))
            if (!row) return
            row.scrollIntoView({ behavior: 'smooth', block: 'center' })
            row.focus({ preventScroll: true })
        })

        return () => window.cancelAnimationFrame(frameId)
    }, [activeTab, targetFailureId])

    return null
}
