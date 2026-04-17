# Caja de Arena de Tesoros

## Descripción
Este proyecto es una versión web de un minijuego de excavación por líneas, desarrollada con **HTML, CSS y JavaScript**.

El objetivo del jugador es descubrir tesoros ocultos dentro de una cuadrícula de arena. Para hacerlo, debe excavar filas y columnas limitadas, de modo que solo cuando ambas capas se cruzan en una celda se revela el contenido escondido.

El juego fue diseñado como un proyecto de portafolio para ejecutarse directamente en navegador y ser compatible con publicación en plataformas como itch.io.

## Objetivo del juego
El jugador debe encontrar la mayor cantidad posible de tesoros escondidos dentro de una cuadrícula de **10 x 10**.

Durante la partida:
- se pueden excavar líneas verticales
- se pueden excavar líneas horizontales
- cada celda solo revela su contenido cuando se ha quitado la capa de fila y la capa de columna
- los tesoros y piedras cambian de posición en cada partida

El reto está en administrar correctamente los intentos disponibles para descubrir la mayor cantidad de recompensas antes de que se agoten los movimientos.

## Tecnologías utilizadas
- **HTML5** para la estructura del juego
- **CSS3** para la presentación visual del tablero, paneles e indicadores
- **JavaScript** para la lógica de generación aleatoria, excavación por líneas, conteo de tesoros y control de la partida

## Explicación del archivo HTML
El archivo `index.html` contiene la estructura principal del juego. Su función es organizar visualmente todos los elementos que intervienen en la experiencia de excavación.

### Elementos principales del HTML

#### Encabezado del juego
- título del proyecto
- subtítulo descriptivo
- panel de estadísticas

#### Panel de estadísticas
- cantidad de columnas restantes
- cantidad de filas restantes
- tesoros encontrados

#### Leyenda visual
- tesoro
- piedra
- arena cubierta

#### Zona de controles
- botones para excavar columnas
- botones para excavar filas

#### Zona del tablero
- etiquetas de filas y columnas
- cuadrícula principal de excavación

#### Panel inferior
- mensaje de estado
- botón para iniciar una nueva partida

El HTML actúa como la base visual del proyecto, mientras que JavaScript se encarga de modificar dinámicamente el contenido del tablero y los controles.

## Explicación del archivo CSS
El archivo `style.css` define toda la apariencia visual del proyecto.

### Qué controla el CSS
- fondo general del juego
- paneles de interfaz
- distribución de estadísticas y controles
- apariencia del tablero
- estados visuales de las celdas:
  - cubiertas
  - parcialmente exploradas
  - totalmente reveladas
- colores e iconos para tesoros y piedras
- estilos de botones y mensajes

### Objetivo visual
Se buscó una interfaz limpia, clara y fácil de leer, donde el jugador pudiera distinguir rápidamente:
- qué zonas siguen cubiertas
- qué líneas ya fueron excavadas
- qué celdas están completamente reveladas

Además, se añadió una diferencia visual entre celdas totalmente cubiertas y celdas parcialmente exploradas, para mejorar la lectura estratégica del tablero.

## Explicación del archivo JavaScript
El archivo `script.js` contiene toda la lógica principal del juego.

### Funciones más importantes del JavaScript

#### 1. Creación del tablero
El sistema genera una cuadrícula de **10 x 10** en memoria, donde cada celda puede contener:
- un tesoro
- una piedra
- un espacio vacío

#### 2. Colocación aleatoria de tesoros y piedras
Cada vez que comienza una nueva partida:
- se distribuyen tesoros aleatoriamente
- se distribuyen piedras aleatoriamente
- la posición cambia en cada juego

Esto hace que la experiencia sea distinta en cada intento.

#### 3. Control de filas y columnas excavadas
El juego mantiene un registro de:
- filas ya excavadas
- columnas ya excavadas
- movimientos restantes para cada eje

#### 4. Sistema de revelado por cruce
Una celda solo revela su contenido cuando:
- su fila fue excavada
- su columna fue excavada

Si solo una de las dos capas ha sido retirada, la celda queda en un estado parcial, mostrando una arena más clara como pista visual.

#### 5. Conteo de tesoros encontrados
Cuando una celda revelada contiene un tesoro y aún no había sido contabilizada:
- se marca como encontrada
- se suma al contador general

#### 6. Actualización del tablero y controles
Cada vez que el jugador excava:
- se actualizan los intentos restantes
- se re-renderiza el tablero
- se actualizan los botones disponibles
- se muestra un mensaje con el estado de la partida

#### 7. Fin de partida
Cuando se agotan todas las excavaciones verticales y horizontales:
- la partida termina
- se bloquean los controles
- se muestra el resultado final

#### 8. Reinicio
El jugador puede iniciar una nueva partida sin recargar la página, generando una nueva distribución de objetos ocultos.

## Flujo general del juego
1. El jugador inicia una nueva partida.
2. El sistema genera aleatoriamente tesoros y piedras.
3. El jugador excava filas o columnas desde los botones de control.
4. Las celdas cruzadas por ambas excavaciones revelan su contenido.
5. El juego suma automáticamente los tesoros encontrados.
6. El proceso continúa hasta agotar todos los intentos.
7. Se muestra el resultado final y se puede reiniciar la partida.

## Estado actual del proyecto
Actualmente el juego incluye:

- tablero funcional de 10 x 10
- distribución aleatoria de tesoros y piedras
- excavación por filas y columnas
- revelado por intersección
- contador de tesoros encontrados
- límite de intentos verticales y horizontales
- diferencia visual entre celdas cubiertas y parcialmente exploradas
- botón de reinicio

## Posibles mejoras futuras
Estas son algunas extensiones posibles del proyecto:

- agregar sonidos de excavación
- mostrar puntuación final más detallada
- revelar tenuemente todo el tablero al terminar
- incluir distintos tipos de tesoro con diferentes valores
- agregar animaciones al descubrir un tesoro
- implementar niveles con diferentes tamaños de tablero
- guardar estadísticas en `localStorage`
- añadir una pantalla inicial o sistema de selección de dificultad

## Propósito en portafolio
Este proyecto demuestra habilidades en:

- manipulación del DOM
- renderizado dinámico de cuadrículas
- lógica de estados parciales y completos
- generación aleatoria de contenido
- control de recursos limitados
- diseño de minijuegos estratégicos con HTML, CSS y JavaScript

## Ejecución
Para jugarlo, basta con abrir el archivo `index.html` en un navegador compatible.

No requiere instalación ni dependencias externas.
