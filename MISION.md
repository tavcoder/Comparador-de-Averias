# Misión

_Define la razón de ser del proyecto. Es la referencia que decide si una feature "encaja" o no._

## Qué construimos

Una aplicación web para que el personal operador de mantenimiento compare el informe de equipos con el maestro de averías y detecte diferencias entre ambos. También permite comprobar fallos automáticos en los equipos, dentro de las verificaciones que admite actualmente la infraestructura.

1. **Comparación de averías** — identifica averías presentes solo en el informe de equipos o solo en el maestro.
2. **Comprobaciones automáticas** — detecta problemas de comunicación en PVV, PANELES y ASF, y de luminosidad en PMV y PVV.
3. **Presentación de diferencias** — muestra los resultados para facilitar su revisión por el personal de mantenimiento.

## Para quién

- Personal operador de mantenimiento que necesita revisar la correspondencia entre los informes de equipos y el maestro de averías, y detectar fallos automáticos.
- No hay un perfil secundario confirmado.

## Principios

- **Resultados fiables** — aplicar las reglas definidas para cada tipo de archivo y comprobación, sin alterar los datos originales.
- **Transparencia** — comunicar errores, datos insuficientes y condiciones que impidan comparar, en lugar de presentarlos como resultados válidos.
- **Apoyo a la revisión** — mostrar claramente las diferencias para que el personal pueda comprobarlas y actuar según sus procedimientos.
- **Alcance explícito** — limitar las comprobaciones automáticas a las familias y tipos de fallo que admite la infraestructura actual; ampliar esa cobertura solo cuando se desarrolle y verifique.

## Qué NO es

- No modifica los archivos Excel originales.
- No gestiona reparaciones ni órdenes de trabajo.
- No sustituye al sistema maestro.
