import './Select.css'

export  function Select({ label, value, options = [], onChange, disabled = false }) {
    return (
        <label className="select">
            <span className="select__label">{label}</span>
            <select
                className="select__control"
                value={value}
                disabled={disabled}
                onChange={(e) => onChange(e.target.value)}
            >
                <option value="" disabled>
                    {disabled ? 'Sube primero el archivo…' : 'Selecciona una columna…'}
                </option>
                {options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                ))}
            </select>
        </label>
    )
}