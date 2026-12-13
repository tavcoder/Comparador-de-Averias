## Comparador de averías

Aplicación web para detectar diferencias entre el informe de equipos y el maestro de averías: averías que aparecen solo en uno de los archivos. También busca detectar fallos automáticos; actualmente la infraestructura permite comprobar la comunicación de PVV, PANELES y ASF, y la luminosidad de PMV y PVV.

## Stack
- **Lenguaje:** JavaScript con JSX; el proyecto no está configurado con TypeScript.
- **Framework / runtime:** React 19 + Vite 8. La versión de Node.js no está fijada; Node se usa para desarrollo y compilación.
- **Base de datos:** No se observa una base de datos configurada. La aplicación procesa archivos Excel en el navegador con `xlsx`.
- **Tests:** No hay archivos de tests ni comando de test configurado. El flujo previsto para incorporarlos es `spec → tests rojos → implementación`.

## Comandos
- `npm run dev` — arranca el servidor local de Vite.
- **Test:** no hay comando configurado.
- `npm run lint` — ejecuta ESLint.
- `npm run build` — compila para producción.
- `npm run preview` — sirve localmente la compilación.

## Estructura del proyecto
- `src/components/` — componentes organizados por funcionalidad y componentes de UI; cada componente debe tener su carpeta con su JSX y CSS.
- `src/context/` — contexto y estado compartido.
- `src/hooks/` — hooks compartidos por más de un componente; los hooks exclusivos pueden vivir junto al componente que los usa.
- `src/pages/` — páginas que coordinan las secciones de la aplicación.
- `src/utils/` — lógica pura y utilidades.
- `spec/` — ubicación prevista para las especificaciones y tests, junto a `src/`.
- `AGENTS.md` — instrucciones previstas en la raíz del proyecto.

## Convenciones
- Usar **exportaciones con nombre**, no exportaciones por defecto.
- Organizar los tests dentro de la carpeta del componente correspondiente; `spec/` queda junto a `src/`.
- Seguir **mobile first**, metodología **BEM** y usar `clamp()` para la tipografía.
- Mantener los estilos generales y tokens en `src/index.css`, en este orden: tokens base, tokens semánticos y componentes.
- Usar una paleta semántica con estados `hover`, `pressed` y `disabled`. Todo elemento con `hover` debe tener también estado `focus`.
- Aplicar el modo oscuro mediante una clase en `body`.
- Separar componentes de presentación —que solo renderizan— de componentes de composición —que coordinan y usan hooks—.
- Extraer la lógica cuando represente una responsabilidad independiente del renderizado.
- Mantener los commits atómicos y redactarlos en inglés, siguiendo Conventional Commits.

## No hagas
- No elimines código aparentemente muerto sin consultarlo; puede que se quiera conservar como `TODO`.
- No uses números mágicos en CSS: utiliza las variables definidas en `src/index.css`.
- No uses estilos inline.
- No des por ejecutados tests: actualmente no hay tests ni comando para correrlos.

## Flujo de trabajo
- Antes de una tarea no trivial, propón un plan y espera mi aprobación.
- Trabaja en una tarea a la vez; al terminar, indica qué cambiaste para que lo revise.
- Si no estás seguro al menos en un 80 %, pregunta antes de asumir.

## Documentación
- `README.md` todavía contiene el texto inicial de la plantilla de React/Vite.
- `REQUISITOS_Y_FORMATOS_DE_PLANIFICACION.md` contiene requisitos funcionales y formatos de planificación.
