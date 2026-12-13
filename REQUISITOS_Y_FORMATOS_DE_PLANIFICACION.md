# Requisitos y formatos de planificación

Este documento reúne la descripción de requisitos inicial y tres formas alternativas de organizarla. Las cuatro versiones describen el mismo comparador; cambia el nivel de detalle y el uso previsto.

## Diferencias entre las versiones

| Versión | Organización | Útil para | Enfoque |
|---|---|---|---|
| 1. Requisitos por tareas | Tareas funcionales con requisito, restricciones y aceptación | Entender el alcance y revisar qué debe hacer el producto | Qué hace el sistema |
| 2. Backlog estilo Jira | Épicas y tickets priorizables con criterios verificables | Planificar entregas y asignar trabajo | Qué se desarrolla y en qué orden |
| 3. Checklist de desarrollo | Lista de comprobaciones técnicas y funcionales | Ejecutar y revisar la implementación | Qué hay que completar |
| 4. Épicas e historias de usuario | Necesidades expresadas desde el punto de vista de las personas usuarias | Alinear producto, diseño y desarrollo | Para quién y para qué |

Las versiones 2, 3 y 4 no agregan funcionalidades al alcance de la versión 1: presentan los mismos requisitos con formatos distintos.

## Decisiones funcionales confirmadas

Esta sección consolida las decisiones confirmadas para el producto y prevalece sobre cualquier resumen abreviado de las versiones siguientes si hubiera diferencias.

### Archivos y flujo de trabajo

- El archivo maestro contiene todas las averías activas y debe ser un Excel `.xlsx` o `.xls` de una sola hoja. Su nombre debe contener `Rosmiman`, sin distinguir mayúsculas y minúsculas. El maestro contiene cada ID una sola vez.
- El archivo B contiene los equipos y puede tener varias hojas. Un ID del maestro puede aparecer en varias filas de B porque una avería puede afectar a varios equipos; una celda de B puede contener varios IDs.
- Si se carga el maestro en el espacio del archivo B, o un archivo que no cumple la validación del maestro en su espacio, se debe informar del error al usuario. Un archivo vacío también produce un error explícito.
- El orden del flujo es: importar los archivos, elegir la columna clave de B (excepto ESPIRA, cuya clave se detecta automáticamente en los comentarios) y revisar las hojas que se excluirán. Los nombres de las hojas se detectan al importar para poder ofrecer la selección. Las exclusiones por defecto se aplican automáticamente, sin exigir una acción adicional para continuar.
- La comparación se ejecuta automáticamente cuando ambos archivos son válidos, hay una columna clave seleccionada en B y se aplican las exclusiones vigentes. Si cambia la selección de hojas excluidas, se actualizan los resultados sin borrar los archivos cargados ni la clave elegida.
- Al cambiar el archivo B se debe volver a elegir su clave. «Empezar de nuevo» limpia los archivos y la clave seleccionada; la única configuración que persiste es la zona.
- Se aceptan por ahora únicamente archivos `.xlsx` y `.xls`.

### Hojas del archivo B

- Las hojas excluidas por defecto son `Llegenda` y `H. enviar macro lluminositat`.
- La detección de estos nombres no distingue mayúsculas, espacios ni un punto final. Si el archivo contiene una de esas hojas, se ignora automáticamente; la opción no se puede desmarcar.
- El archivo puede contener solo una de ellas o ninguna. La persona usuaria también puede seleccionar manualmente otras hojas para ignorar si tienen otro nombre o formato.
- La lista de exclusión se aplica a todas las hojas antes de comparar. Si un mismo encabezado PDS aparece en varias hojas, se elige una sola vez y se aplica a todas.
- Si una hoja no contiene la columna seleccionada, se omite esa hoja y se informa al usuario. Una hoja vacía se informa y se omite, pero no impide procesar las otras hojas.
- Si después de excluir hojas no queda ninguna hoja procesable, no se compara y se comunica el motivo.

### Comparación adicional de ASF

- Si el nombre del archivo B contiene `ASF`, se puede cargar un Excel 3 con exactamente ocho hojas; cada hoja contiene equipo en la columna 1, estado en la columna 2 y un dato auxiliar en la columna 3. Se omite la primera fila como encabezado.
- En «Nuevas averías» se comparan las hojas y filas en la misma posición entre el Excel 2 y el Excel 3. La lectura empieza en la fila 13 del Excel 2 y en la fila 2 del Excel 3; por tanto, la primera fila de datos de cada archivo se compara entre sí. Se muestran los equipos cuya columna 2 del Excel 3 contiene `N.C.`, pero cuyo equipo correspondiente en la columna C del Excel 2 no tiene `NC` en la columna M. Si no hay equipo en esa posición, también se informa como diferencia. Excepción: no se muestra si en la fila coincidente del Excel 2 la columna M es `OK` y la columna O no está vacía.
- Para ASF, el Excel 3 debe tener exactamente ocho hojas: las hojas 1–6 son de zona Sur y las hojas 7–8 de zona Norte. Según la zona seleccionada, las hojas de esa zona se comparan por posición con las hojas del Excel 2 cargado para esa zona. Por ejemplo, Excel 3 hojas 7 y 8 se comparan con Excel 2 hojas 1 y 2 en zona Norte.
- En ASF, dentro de cada pareja de hojas se comparan equipos por posición de fila; no se usan los nombres de equipo para cruzar registros. La primera fila de datos del Excel 2 (fila 13) corresponde a la primera fila de datos del Excel 3 (fila 2), la segunda a la segunda, etc.
- Para archivos B cuyo nombre contiene `PVV`, se procesan las filas hasta la 75 y todas las hojas por su orden. Los equipos del Excel 3 se comparan por posición en la misma hoja, sin normalizar ni comparar sus nombres: la lectura empieza en la fila 15 de B y en la fila 2 del Excel 3, manteniendo las filas vacías para conservar la correspondencia. Solo se comparan las hojas que existen en ambos archivos; por tanto, la hoja 9 del Excel 3 se compara con la hoja 9 de B si esta existe. Las hojas 1–8 del Excel 3 pertenecen al Proyecto 2 (Sur); la hoja 9 pertenece al Proyecto 1 (Norte).
- Para PVV, se revisa la columna C del Excel 3 y se consideran las filas cuyo contenido contiene `NO COMUNICA`; estas se comparan por posición con la columna M del equipo correspondiente en Excel 2, y solo se muestran si dicha celda está vacía. En «Equipo Excel 2» se muestra el contenido de la columna C del Excel 2, sin normalizar; en «Luminosidad» se muestra el valor de la columna 2 del Excel 3. «Empezar de nuevo» conserva el Excel maestro (Excel 1) y reinicia los demás archivos.
- Las hojas 1–6 del Excel 3 se etiquetan como Proyecto 2; las hojas 7–8, como Proyecto 1. Al cambiar el archivo B se descarta el Excel 3 previamente cargado.

### Claves y reglas de comparación

- La clave del maestro es siempre la columna `ID`; no se solicita al usuario que la elija.
- En B, las opciones de clave son las columnas cuyo encabezado contiene `PDS`. El encabezado puede estar en distintas filas según el archivo; se identifica buscando la palabra `PDS`. Si el mismo encabezado está en varias hojas, se selecciona una vez y se usa en todas. Excepción: si el nombre del archivo contiene `ESPIRA`, se extraen de los comentarios los números de avería de cinco cifras o más y se comparan automáticamente contra `ID`; no se exige una columna PDS.
- Las claves compuestas solo se esperan en B. Cada parte separada por `/` es una clave independiente: por ejemplo, `12/13` representa dos claves. Se compara cada parte por separado y se clasifica cada una como coincidente o no coincidente.
- Las claves vacías se ignoran. Solo cuentan valores de clave únicos para la clasificación, sin duplicar un ID porque aparezca más de una vez.
- Además de comprobar si los IDs existen en ambos archivos, se comprueba la asignación del equipo: para cada ID presente en ambos, se compara el equipo de la columna C de la fila del Excel 2 con `Descripción Equipo` del registro del maestro. La comparación ignora mayúsculas/minúsculas y diferencias de espacios repetidos o laterales. Si el ID existe pero los equipos no coinciden (incluido un equipo vacío en Excel 2), se muestra en «Equipo no coincide» sin cambiar su clasificación de existencia. La pestaña y el CSV indican ambos equipos y las celdas de origen.
- Antes de comparar los nombres de equipo se normalizan estas equivalencias, sin distinguir mayúsculas/minúsculas: `PVV-EDL` → `SLV-ED` y `PVV-SDL` → `SLV-SD`, conservando el resto del nombre; para equipos Excel 2 que empiezan por `T2-`, solo se cambia el prefijo a `AT02-`, conservando todos los demás segmentos y su relleno con ceros (por ejemplo, `T2-21-PVV-ED-02` → `AT02-21-PVV-ED-02`).
- En «Equipo no coincide» no se incluyen los IDs cuyo registro maestro tenga en `Descripción` el texto `tot el pòrtic` en cualquier parte del contenido. Esta excepción solo afecta a la comprobación de correspondencia del equipo.
- Si el maestro no contiene `Descripción Equipo`, la comparación de existencia continúa, pero no se realiza la comprobación de equipos; se informa de esta limitación.
- La comparación distingue números de texto alfanumérico y no extrae números de valores que contienen letras. Un valor numérico de Excel `123` equivale al texto `"123"`; se ignoran espacios al inicio o al final. No se aplica conversión de separadores de miles; los IDs del maestro no contienen puntos.
- El mismo ID de B puede aparecer en diferentes filas u hojas. Si queda como diferencia, cada aparición se conserva como una fila independiente en los resultados, con su hoja correspondiente. Si solo una parte de una clave compuesta no coincide, se muestra únicamente esa parte en el resultado de B.
- Las coincidencias se usan internamente para determinar diferencias, pero no se muestran: el usuario solo necesita las listas de diferencias. No se calculan totales generales ni porcentajes de coincidencia. Los contadores de las pestañas, si se muestran, solo cuentan las filas de diferencias de esa pestaña.

### Zona, familias y errores de comparación

- El proyecto se fija en el código: Norte corresponde al proyecto `1` y Sur al proyecto `2`. La zona Norte es la selección inicial; el usuario puede cambiar entre Norte y Sur.
- La zona y la familia se usan para reducir las filas del maestro antes de comparar. La zona filtra el proyecto y la familia se deriva del nombre del archivo B. Las equivalencias son:
  - `ASF` → `ASF`
  - `PANELL` → `PMV`
  - `CAMERES` → `TV`
  - `ESPIRA` → `ETD`, `Detectors`, `SMD` o `SMS`
  - `PVV` → `SLV` o `PVV`
- Cuando se aplica el filtro de familia, las equivalencias sirven únicamente para filtrar la columna Familia del maestro según el nombre del archivo B; no se comparan familias entre sí. Cada alias debe estar contenido en el valor de Familia del maestro (sin distinguir mayúsculas y minúsculas); no se requiere coincidencia exacta ni que el alias aparezca al principio. Por ejemplo, el alias `PMV` también coincide con `PMV ...`.
- Para «Solo en equipos», también se consideran coincidencias de IDs del mismo proyecto cuya familia contenga `ERU`, `SW`, `AC` o `NODE`, sin importar la familia indicada por el nombre del archivo. Esta excepción no amplía «Solo en el maestro» y permite comparar aunque no haya filas de la familia principal si existen filas de estas familias especiales.
- Para archivos `ESPIRA`, los alias (`ETD`, `Detectors`, `SMD` o `SMS`) también se buscan como texto contenido en cualquier parte del valor de `Familia` del maestro.
- Las filas del maestro cuya columna `Descripción Equipo` contenga `ETDV` se excluyen de «Solo en el maestro»; esta regla no cambia la detección de discrepancias de «Solo en equipos».
- Excepción prioritaria: si el nombre del archivo B contiene `CAM` o `PANELL` (sin distinguir mayúsculas), se omite por completo el filtro de familia y se comparan todas las filas del proyecto seleccionado. En estos casos no es necesario que el maestro tenga la columna `Familia`. Esta excepción prevalece sobre las equivalencias `CAMERES` → `TV` y `PANELL` → `PMV`.
- Si no existe en el maestro ninguna familia correspondiente al prefijo del archivo B, no se compara y se informa, por ejemplo: «No se ha encontrado ninguna familia en el archivo maestro que contenga “ASF”». Esto indica que no hay averías activas de esa familia en el histórico.
- Si no hay ninguna fila del proyecto seleccionado en el maestro, se avisa que no se puede realizar la comparación. Es un caso distinto de no encontrar una familia concreta.
- El maestro representa averías que permanecen activas; no se deben incluir averías cerradas. La columna `Estado` comunica al usuario el nivel al que está asignada actualmente la avería (por ejemplo, OT u OS) y no es un criterio adicional de comparación.

### Resultados y exportación

- Las pestañas muestran listas de diferencias:
  - «Solo en el maestro»: `ID`, `Estado`, `Descripción`, `Descripción Equipo` y `Carretera`.
  - «Solo en equipos»: `Hoja en equipos`, el valor no coincidente de la clave, su celda de origen (por ejemplo, `O21`) y, para claves PDS, un encabezado como `Valor en «PDS»`.
- «Equipo no coincide» muestra el ID de avería, el equipo de la fila del Excel 2, el `Descripción Equipo` del maestro, la hoja y las celdas de origen.
- «Nuevas averías» muestra también `Código Equipo`, buscando primero por proyecto. Una carretera del diccionario coincide si la hoja de Excel 2 contiene sus primeros cuatro caracteres normalizados, o sus tres primeros cuando la carretera tiene solo tres; después compara tipo de equipo y `Descripción Equipo` (el valor de «Equipo Excel 2») en `src/data/equipmentDictionary.json`. Se muestran los códigos distintos encontrados, separados por ` / `. Los tipos son `PMV`, `TV`, `PVV`, `ASF` o `""` para los demás; `SLV` y `SMV` se clasifican como `PVV` según las equivalencias de familia existentes. Cada carretera contiene las cinco secciones de tipo, aunque alguna esté vacía.
- Los campos descriptivos del maestro, como `Estado`, `Descripción`, `Descripción Equipo` y `Carretera`, no son obligatorios. Si alguno falta, se omite esa columna y se informa al usuario; su ausencia no bloquea la comparación.
- Si falta `Descripción Equipo`, no se puede realizar la comprobación de correspondencia entre equipos; se comunica en resultados sin bloquear las demás comparaciones.
- Si un ID de B aparece en dos hojas y es una diferencia, se muestran dos filas, una por hoja.
- La descarga genera un único archivo CSV que incluye las filas de diferencias de todas las pestañas; debe representar los resultados visibles, no incluir filas coincidentes.

---

## Versión 1 — Requisitos organizados por tareas

### Tarea 1: Cargar y leer archivos Excel

**Requisitos**
- Permitir cargar dos archivos: el archivo A es el histórico maestro y el archivo B contiene averías por equipo.
- Leer filas, columnas y nombres de hoja necesarios para comparar.
- En el archivo B, detectar primero los nombres de hoja, permitir elegir la clave y revisar las exclusiones antes de comparar. Las hojas ignoradas por defecto se excluyen automáticamente; el usuario puede agregar otras exclusiones.
- Mostrar el nombre de cada archivo, el número de filas y la información de hojas disponible.

**Restricciones**
- Los errores de lectura o de formato deben comunicarse claramente.
- La lectura no debe bloquear de forma ambigua la interfaz.
- Las exclusiones predeterminadas deben mantenerse activas; la selección del usuario permite añadir excepciones, no quitar las predeterminadas.

**Criterios de aceptación**
- Al cargar correctamente cada archivo se muestra su nombre y sus datos básicos.
- Tras importar los archivos y elegir la clave de B, el usuario puede revisar y ampliar las exclusiones de hojas; las exclusiones predeterminadas ya se aplican.
- Si falla la lectura, se presenta un mensaje de error y no se inicia la comparación con datos incompletos.

### Tarea 2: Seleccionar la zona

**Requisitos**
- Permitir elegir entre Norte y Sur.
- Usar el proyecto 1 para Norte y el proyecto 2 para Sur.
- Persistir la zona elegida.

**Restricciones**
- Un cambio de zona debe recalcular la comparación.
- Al reiniciar, se conserva la zona y se limpian los archivos y selecciones.

**Criterios de aceptación**
- La zona activa determina el proyecto que se filtra.
- Si no hay filas del proyecto seleccionado, se informa al usuario y no se presentan resultados como si la comparación se hubiera realizado.

### Tarea 3: Validar columnas necesarias

**Requisitos**
- Comprobar que el archivo maestro incluya las columnas `ID`, `Proyecto` y `Familia`.
- Usar siempre `ID` como clave del maestro.
- Permitir seleccionar en B únicamente una columna cuyo encabezado contenga `PDS`.
- Validar que el nombre del archivo maestro contenga `Rosmiman` y que sea un `.xlsx` o `.xls` de una sola hoja.

**Restricciones**
- La búsqueda de columnas debe ignorar diferencias de mayúsculas y minúsculas.
- Los errores por columnas ausentes deben impedir la comparación.

**Criterios de aceptación**
- Si falta una columna requerida, se identifica cuál falta y se explica que no se realizó la comparación.
- La interfaz permite escoger la clave del archivo B entre las columnas detectadas que contienen `PDS`; los encabezados pueden encontrarse en filas diferentes.

### Tarea 4: Filtrar por proyecto y familia

**Requisitos**
- Filtrar las filas del maestro por el proyecto correspondiente a la zona.
- Aplicar el filtro de familia deducido del nombre del archivo B, excepto si su nombre contiene `CAM` o `PANELL`; en esos dos casos, comparar todas las filas del proyecto sin filtro de familia.
- Para determinar «Solo en equipos», aceptar también coincidencias del maestro dentro del mismo proyecto para familias que contengan `ERU`, `SW`, `AC` o `NODE`; no ampliar con esta excepción «Solo en el maestro».
- Reconocer las equivalencias configuradas para las familias ASF, PANELL, CAMERES, ESPIRA y PVV.

**Restricciones**
- La comparación debe detenerse si falta una columna necesaria para los filtros aplicables o no se encuentran filas que cumplan esos filtros.
- Los alias de familia deben buscarse como texto contenido en el valor de `Familia` del maestro, sin distinguir mayúsculas y minúsculas; no se exige coincidencia exacta ni posición inicial.

**Criterios de aceptación**
- Solo se comparan las filas del proyecto seleccionado y, cuando corresponde, de la familia aplicable.
- Los nombres de B que contienen `CAM` o `PANELL` no requieren la columna Familia.
- Si no se encuentra el proyecto o una familia filtrada, se muestra un mensaje específico.

### Tarea 5: Comparar las claves

**Requisitos**
- Comparar las claves del maestro con las del archivo de equipos.
- Usar las coincidencias internamente y presentar únicamente las claves diferentes: solo en el maestro y solo en equipos.

**Restricciones**
- Tratar cada parte separada por `/` en B como una clave independiente; ignorar claves vacías y clasificar valores únicos.
- Considerar equivalentes el número Excel `123` y el texto `"123"`; no extraer números de valores que contienen letras.
- No modificar los datos originales de los archivos.

**Criterios de aceptación**
- El resultado expone únicamente las listas de diferencias: claves del maestro ausentes en B y claves de B ausentes en el maestro.

### Tarea 6: Presentar y exportar resultados

**Requisitos**
- Presentar las categorías «Solo en el maestro», «Solo en equipos», «Equipo no coincide» y «Nuevas averías», con sus contadores.
- En «Solo en el maestro», mostrar `ID`, `Estado`, `Descripción`, `Descripción Equipo` y `Carretera` cuando esas columnas estén disponibles.
- En «Solo en equipos», mostrar `Hoja en equipos` y solo la parte no coincidente del valor PDS seleccionado.
- Permitir descargar un único CSV con las diferencias de todas las pestañas y empezar una comparación nueva.

**Restricciones**
- La navegación por pestañas debe poder realizarse con teclado.
- Cada categoría debe tener un mensaje apropiado cuando no contiene filas.

**Criterios de aceptación**
- Cambiar de pestaña actualiza la tabla y su encabezado.
- «Equipo no coincide» identifica averías presentes en ambos archivos cuyo equipo del Excel 2 columna C no coincide con `Descripción Equipo` del maestro, ignorando mayúsculas/minúsculas y espacios repetidos o laterales.
- El CSV único incluye las filas de diferencias de todas las pestañas y no incluye coincidencias.
- «Empezar de nuevo» limpia la comparación y conserva la zona seleccionada.

### Tarea 7: Gestionar carga, errores y estado

**Requisitos**
- Centralizar el estado de los archivos, la clave elegida, la zona y el estado de carga.
- Mostrar un indicador de lectura y evitar interacciones incompatibles mientras se leen los archivos.
- Mantener mensajes comprensibles ante errores o datos insuficientes.

**Restricciones**
- No ejecutar la comparación hasta que estén disponibles los datos requeridos y la clave del archivo B.
- Ejecutar automáticamente cuando ambos archivos y la clave de B estén disponibles; recalcular al cambiar la selección de hojas sin borrar archivos ni clave.
- Los estados de error no deben confundirse con resultados válidos vacíos.

**Criterios de aceptación**
- La pantalla comunica que se están leyendo archivos.
- La comparación solo aparece cuando el estado contiene los datos necesarios.
- Los errores y los casos sin resultados se distinguen visualmente y mediante mensajes.

---

## Versión 2 — Backlog estilo Jira

Los elementos están agrupados en épicas y tickets. La prioridad sugerida es relativa: P0 es imprescindible para el flujo básico, P1 completa el uso y P2 mejora la claridad y robustez. No indica que algo esté ya implementado o desplegado.

### Épica: Preparar los datos de comparación

**CO-1 — Cargar el Excel maestro (P0)**
- Como persona usuaria, quiero cargar el histórico maestro para usarlo como referencia.
- Criterios de aceptación:
  - Se lee el archivo y se muestran el nombre, las filas y la hoja.
  - Se valida que el nombre contenga `Rosmiman` y que sea un Excel de una sola hoja; si se carga el archivo de equipos en este espacio, se informa del error.
  - Un error de lectura se muestra explícitamente.
- Restricción: no usar datos incompletos para una comparación.

**CO-2 — Cargar el Excel de equipos (P0)**
- Como persona usuaria, quiero cargar el archivo de equipos para compararlo con el maestro.
- Criterios de aceptación:
  - Se detectan las hojas, y se pueden revisar las exclusiones después de elegir la clave y antes de comparar.
  - `Llegenda` y `H. enviar macro lluminositat` se excluyen automáticamente, ignorando mayúsculas, espacios y punto final; también se pueden agregar otras hojas a la exclusión.
  - Las hojas vacías o sin la columna PDS elegida se omiten con aviso y se procesan las demás.
  - Se muestran el nombre del archivo, las filas y las hojas leídas.
- Restricciones: mantener disponibles los nombres de hoja para contextualizar resultados; nunca permitir incluir las hojas excluidas por defecto cuando coincidan con esos nombres.

**CO-3 — Seleccionar columna clave del archivo de equipos (P0)**
- Como persona usuaria, quiero elegir la columna que contiene las claves que se compararán entre los encabezados que contienen `PDS`.
- Criterios de aceptación:
  - El selector muestra encabezados que contienen `PDS`, aunque estén en filas distintas.
  - Una misma selección se aplica a todas las hojas de B.
  - La selección se reinicia al cargar otro archivo B.

### Épica: Determinar el conjunto comparable

**CO-4 — Seleccionar zona y proyecto (P0)**
- Como persona usuaria, quiero elegir Norte o Sur para comparar el proyecto correspondiente.
- Criterios de aceptación:
  - Norte selecciona proyecto 1 y Sur selecciona proyecto 2.
  - Cambiar la zona recalcula el resultado.
  - La zona se conserva al reiniciar la comparación.

**CO-5 — Validar columnas obligatorias del maestro (P0)**
- Como persona usuaria, quiero saber si faltan datos estructurales antes de comparar.
- Criterios de aceptación:
  - Se validan `ID`, `Proyecto` y `Familia`.
  - Si falta una columna, se indica cuál y no se calcula un resultado.
- Restricción: ignorar mayúsculas/minúsculas al reconocer los encabezados.

**CO-6 — Filtrar maestro por proyecto y familia (P0)**
- Como persona usuaria, quiero comparar solo los registros de la zona y familia adecuadas.
- Criterios de aceptación:
  - Se filtra por proyecto; se aplica después el filtro de familia salvo cuando el nombre de B contiene `CAM` o `PANELL`.
  - Para archivos B con `CAM` o `PANELL` en el nombre no se requiere la columna Familia.
  - Se aplican los aliases configurados para ASF, PANELL, CAMERES, ESPIRA y PVV.
  - La ausencia de filas produce un mensaje específico.
- Restricción: una lista filtrada vacía no debe presentarse como una comparación completa.

### Épica: Comparar y revisar resultados

**CO-7 — Clasificar claves (P0)**
- Como persona usuaria, quiero identificar coincidencias y diferencias entre los archivos.
- Criterios de aceptación:
  - Se determinan internamente las coincidencias y se exponen solo las diferencias: solo en maestro y solo en equipos.
  - Cada parte separada por `/` se compara independientemente; las claves vacías se ignoran y se clasifican claves únicas.
- Restricción: un número Excel `123` equivale al texto `"123"`; no se extraen números de cadenas con letras.

**CO-8 — Consultar resultados en tablas (P1)**
- Como persona usuaria, quiero revisar las diferencias por categoría y con su contexto.
- Criterios de aceptación:
  - Hay pestañas y contadores para «Solo en el maestro» y «Solo en equipos».
  - Se muestran los campos contextuales disponibles y mensajes para categorías vacías.
  - Las pestañas se operan con teclado.

**CO-9 — Descargar informe CSV (P1)**
- Como persona usuaria, quiero conservar los resultados fuera de la aplicación.
- Criterios de aceptación:
  - La acción descarga un único CSV con las diferencias de ambas pestañas, como copia de los resultados visibles.

**CO-10 — Reiniciar comparación (P1)**
- Como persona usuaria, quiero empezar de nuevo sin recargar la aplicación.
- Criterios de aceptación:
  - Se limpian los archivos, la clave y los resultados.
  - Se conserva la zona elegida.

### Épica: Comunicar el estado del flujo

**CO-11 — Mostrar estado de lectura y errores (P1)**
- Como persona usuaria, quiero entender si la aplicación está leyendo un archivo o si ocurrió un error.
- Criterios de aceptación:
  - La lectura muestra un indicador y bloquea las interacciones incompatibles.
  - Los errores no se presentan como resultados vacíos exitosos.

---

## Versión 3 — Checklist de desarrollo y revisión

Usa esta lista durante la implementación o una revisión funcional. Cada casilla debe poder marcarse tras verificar el comportamiento correspondiente.

### Entrada de archivos
- [ ] Aceptar solo archivos `.xlsx` y `.xls`; informar si el archivo está vacío o no se puede leer.
- [ ] Validar que el archivo del maestro contenga `Rosmiman` en el nombre, tenga una sola hoja y contenga `ID`, `Proyecto` y `Familia`.
- [ ] Rechazar e informar si se carga el archivo maestro en el espacio del archivo B.
- [ ] Cargar el archivo maestro y conservar nombre, columnas, filas y hoja.
- [ ] Cargar el archivo de equipos y conservar las hojas relevantes.
- [ ] Excluir automáticamente `Llegenda` y `H. enviar macro lluminositat`, sin distinguir mayúsculas, espacios ni punto final.
- [ ] Permitir que el usuario agregue otras hojas a la lista de exclusión según el formato del archivo.
- [ ] Permitir revisar las exclusiones después de elegir la columna PDS y antes de comparar.
- [ ] Omitir con aviso las hojas vacías y las hojas que no tengan la columna PDS seleccionada; continuar procesando las demás.
- [ ] Mostrar nombre de archivo, recuento de filas y hojas disponibles.
- [ ] Mostrar errores de lectura y evitar comparar datos incompletos.
- [ ] Mostrar estado de lectura e impedir interacciones incompatibles.

### Configuración y validación
- [ ] Permitir seleccionar Norte o Sur.
- [ ] Asociar Norte con proyecto 1 y Sur con proyecto 2.
- [ ] Persistir la zona seleccionada.
- [ ] Validar `ID`, `Proyecto` y `Familia` en el maestro.
- [ ] Reconocer los encabezados ignorando mayúsculas/minúsculas.
- [ ] Usar siempre `ID` como clave del maestro.
- [ ] Permitir seleccionar en B solo columnas con encabezado que incluya `PDS`, aunque el encabezado se encuentre en distintas filas.
- [ ] Aplicar una única selección PDS a todas las hojas de B.
- [ ] Reiniciar la selección de clave cuando se cambia el archivo B.

### Filtrado y comparación
- [ ] Aplicar primero el filtro de proyecto.
- [ ] Aplicar el filtro de familia derivado del archivo B salvo cuando su nombre contenga `CAM` o `PANELL`.
- [ ] Omitir el filtro de familia y no requerir la columna Familia para archivos cuyo nombre contenga `CAM` o `PANELL`.
- [ ] Aplicar aliases para ASF, PANELL, CAMERES, ESPIRA y PVV.
- [ ] Comunicar por separado columna ausente, proyecto sin filas y familia sin filas.
- [ ] Ignorar claves vacías y comparar las partes de B delimitadas por `/` de forma independiente.
- [ ] Tratar un número Excel `123` y el texto `"123"` como la misma clave, sin extraer números de valores con letras.
- [ ] Clasificar valores de clave únicos y mostrar solo diferencias en el maestro o en equipos.
- [ ] Mostrar solo la parte no coincidente de una celda B compuesta.
- [ ] Conservar una fila de diferencia por aparición en hoja cuando una clave no coincidente se repita en varias hojas.
- [ ] Ejecutar la comparación automáticamente al disponer de los dos archivos válidos, la clave elegida y las exclusiones vigentes.
- [ ] Recalcular si se modifican las exclusiones sin perder archivos ni clave seleccionada.

### Resultados y recuperación
- [ ] Mostrar pestañas, contadores y tablas de las dos categorías de diferencias.
- [ ] Mostrar `ID`, `Estado`, `Descripción`, `Descripción Equipo` y `Carretera` en la pestaña del maestro cuando las columnas existan.
- [ ] Mostrar únicamente `Hoja en equipos` y la clave PDS no coincidente en la pestaña de equipos.
- [ ] Omitir y avisar sobre campos descriptivos opcionales ausentes sin bloquear la comparación.
- [ ] Permitir navegar las pestañas con teclado.
- [ ] Mostrar un mensaje adecuado para cada categoría vacía.
- [ ] Descargar un CSV único que incluya las diferencias de ambas pestañas.
- [ ] Permitir reiniciar y conservar la zona seleccionada.
- [ ] Al reiniciar, borrar ambos archivos y la clave elegida; persistir solo la zona.
- [ ] Distinguir un resultado válido sin diferencias de un error o una comparación no realizada.

---

## Versión 4 — Épicas e historias de usuario

Este formato pone primero la necesidad de la persona usuaria y permite conversar sobre el valor antes de desglosar el trabajo técnico.

### Épica A: Preparar una comparación

**Historia A1 — Cargar el histórico maestro**  
Como persona responsable de revisar averías, quiero cargar el Excel maestro para usarlo como fuente de referencia.

**Aceptación:** solo acepta `.xlsx` o `.xls`; valida que el nombre contenga `Rosmiman`, que tenga una hoja y las columnas `ID`, `Proyecto` y `Familia`. Si el archivo está vacío o no cumple la validación, comunica el error. Si se carga el archivo de equipos en este espacio, se rechaza con un mensaje.

**Historia A2 — Cargar los datos de equipos**  
Como persona responsable de revisar averías, quiero cargar el archivo de equipos para cruzar sus registros con el histórico.

**Aceptación:** se ignoran automáticamente las hojas predeterminadas aunque cambien mayúsculas, espacios o punto final; puedo agregar exclusiones manuales. Las hojas vacías o sin la columna PDS elegida se notifican y se omiten sin impedir procesar las demás.

**Historia A3 — Elegir la clave de comparación**  
Como persona usuaria, quiero indicar qué columna del archivo de equipos contiene la clave para que la aplicación sepa qué comparar.

**Aceptación:** el maestro usa siempre `ID`; en B elijo entre encabezados que contienen `PDS`, incluso si aparecen en distintas filas. La selección se aplica a todas las hojas y se reinicia al cambiar el archivo B.

### Épica B: Comparar el alcance correcto

**Historia B1 — Elegir la zona**  
Como persona usuaria, quiero seleccionar Norte o Sur para revisar el proyecto que corresponde a mi zona.

**Aceptación:** Norte usa proyecto 1, Sur usa proyecto 2 y la selección se conserva después de reiniciar.

**Historia B2 — Detectar datos estructurales ausentes**  
Como persona usuaria, quiero conocer las columnas obligatorias que faltan antes de confiar en los resultados.

**Aceptación:** se validan `ID`, `Proyecto` y `Familia` en el maestro; si falta alguna, se explica el problema y no se compara.

**Historia B3 — Limitar la comparación por proyecto y familia**  
Como persona usuaria, quiero que el cruce incluya solo los registros del proyecto y la familia que corresponden al archivo elegido.

**Aceptación:** se filtra por proyecto y se aplica el filtro de familia cuando corresponda; si el nombre del archivo B contiene `CAM` o `PANELL`, se omite ese filtro y no se requiere la columna Familia. Se contemplan los aliases configurados para los demás archivos y se comunican los filtros sin resultados.

### Épica C: Entender y compartir las diferencias

**Historia C1 — Ver qué registros coinciden o faltan**  
Como persona usuaria, quiero distinguir los registros coincidentes de los que aparecen solo en uno de los archivos.

**Aceptación:** las coincidencias se usan internamente; el usuario solo ve las diferencias. Cada parte separada por `/` se compara independientemente, las claves vacías se ignoran y un ID se clasifica una sola vez. Un valor numérico Excel `123` equivale al texto `"123"`.

**Historia C2 — Revisar las diferencias con contexto**  
Como persona usuaria, quiero ver los datos que me permitan localizar cada diferencia en el Excel correspondiente.

**Aceptación:** «Solo en el maestro» muestra ID, Estado, Descripción, Descripción Equipo y Carretera cuando existan; «Solo en equipos» muestra la hoja y solo la parte de PDS no coincidente. Una misma clave diferente en dos hojas ocupa una fila por hoja. Los campos descriptivos ausentes se notifican y no bloquean la comparación.

**Historia C3 — Exportar resultados**  
Como persona usuaria, quiero descargar los resultados en CSV para analizarlos o compartirlos.

**Aceptación:** un único archivo CSV contiene las filas de diferencias de ambas pestañas y refleja los resultados visibles.

**Historia C4 — Empezar otra comparación**  
Como persona usuaria, quiero limpiar la comparación actual sin perder mi zona de trabajo.

**Aceptación:** se borran archivos, clave y resultados, mientras se conserva únicamente la zona seleccionada.

### Restricciones compartidas por las historias

- No ejecutar ni mostrar como exitosa una comparación si falta información necesaria.
- No modificar los datos originales cargados.
- Mantener la interfaz comprensible durante lectura, error y ausencia de resultados.
- Hacer operables las pestañas de resultados con teclado.
