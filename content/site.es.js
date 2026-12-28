// Versión en español de los textos del sitio (herramientas, páginas institucionales y guías).
// Traducida de content/site.js (portugués, el original). Misma estructura y mismas rutas;
// las páginas en español viven en /es (por ejemplo /es/farm).
// Cuando cambie el texto en portugués, actualice también este archivo.

import { SITE } from './site.js';
import { leagueCapLines } from './ligas.js';

export { SITE };

const DESTAQUE_LIGA = {
    type: 'note',
    title: 'Ojo: más poder no siempre es más ganancia',
    text: 'Cada liga reparte las recompensas solo entre sus jugadores. Si un intercambio lleva tu poder por encima del techo de tu división, subes a una división con más poder en la red, y tu porción de cada bloque puede encogerse. Antes de pasar un techo, compara cuánto gana quien está en la cima de tu liga con cuánto gana quien está en la base de la liga siguiente: puedes subir de poder y empeorar tu farm.',
};

const AVISO_INDEPENDENTE =
    'RK FOX es un proyecto independiente hecho por jugadores. No tiene relación oficial con RollerCoin. Los números de las herramientas son estimaciones: verifica siempre los valores finales dentro del juego antes de comprar, vender o intercambiar cualquier objeto.';

// ---------------------------------------------------------------------------
// Página de inicio
// ---------------------------------------------------------------------------
export const home = {
    path: '/',
    title: 'RK FOX: herramientas y guías para RollerCoin',
    description:
        'Calculadoras, planificadores y guías en español para quien juega RollerCoin: ganancias por moneda, eficiencia de mineros, organización de sala y eventos.',
    heading: 'Herramientas y guías para RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'RK FOX reúne herramientas gratuitas para quien juega RollerCoin y quiere tomar decisiones con números en lugar de corazonadas. Indicas el nombre de tu perfil y las herramientas buscan los datos públicos de tu cuenta, como el poder de los mineros, el bono y la liga, para calcular lo que importa: cuánto ganas en cada moneda, si un intercambio de minero compensa y cuál es la mejor forma de montar tu sala.',
        },
        { type: 'h2', text: 'Lo que encuentras aquí' },
        {
            type: 'ul',
            items: [
                'Organizador de Sala: importa sala e inventario, simula intercambios y muestra el poder real y el bono actualizados al instante.',
                'Calculadora de Eficiencia: muestra cuánto RLT pagas por cada EH/s de poder ganado en un intercambio.',
                'Planificador de Salas: lista los mineros que menos pesan en tu poder total y simula sustituciones.',
                'Calculadora de Farm: estima cuánto recibes por bloque, por día y por mes en cada moneda de tu liga.',
                'Planificador de Quema: suma los puntos que vale cada minero en un evento de quema.',
                'Ranking de la Comunidad: sigue la evolución de poder de los miembros de la comunidad mes a mes.',
                'Vitrina de Hámsteres: todos los hámsteres de expedición con atributos, habilidades explicadas y sets.',
                'Gestor de Hámsteres: controla las expediciones, el Freon y el descanso de tus hámsteres y avisa cuando vuelve cada uno.',
            ],
        },
        { type: 'h2', text: 'Cómo empezar' },
        {
            type: 'p',
            text: 'Casi todas las herramientas piden el nombre de tu perfil en RollerCoin, que es la parte de la dirección del perfil que viene después de /p/. No hace falta contraseña ni inicio de sesión: el sitio solo lee información que ya es pública en el perfil. Si eres nuevo en el juego, empieza por las guías, que explican en lenguaje sencillo cómo el bono multiplica tu poder y cómo se calculan las ganancias por bloque.',
        },
        {
            type: 'links',
            items: [
                { label: 'Ver todas las guías', to: '/guias' },
                { label: 'Sobre RK FOX', to: '/sobre' },
            ],
        },
        { type: 'p', text: AVISO_INDEPENDENTE },
    ],
};

// ---------------------------------------------------------------------------
// Herramientas: texto mostrado debajo de cada herramienta
// ---------------------------------------------------------------------------
export const tools = [
    {
        path: '/organizer',
        name: 'Organizador de Sala',
        title: 'Organizador de Sala de RollerCoin: simula intercambios y ve el poder real | RK FOX',
        description:
            'Importa tu sala y tu inventario de RollerCoin, simula intercambios de mineros y ve al instante el poder bruto, el bono y el poder real de la cuenta.',
        heading: 'Organizador de Sala de RollerCoin',
        guideHeading: 'Cómo usar el Organizador de Sala',
        blocks: [
            {
                type: 'p',
                text: 'El Organizador de Sala junta, en una sola pantalla, los mineros que están en tu sala y los que están guardados en el inventario. A partir de ahí quitas y pones máquinas, y la herramienta recalcula al instante el poder bruto (la suma de las máquinas), el bono bruto (mineros más sets) y el poder real, que es el poder con el bono aplicado. Así ves el efecto de un cambio antes de tocar la cuenta de verdad.',
            },
            { type: 'h2', text: 'Paso a paso' },
            {
                type: 'ol',
                items: [
                    'Escribe el nombre de tu perfil en RollerCoin (o el enlace completo) y carga los datos. La herramienta busca la sala y el poder de la cuenta.',
                    'En RollerCoin, abre Storage > Inventory > Miners, selecciona todo el texto de la página (Ctrl + A), cópialo y pégalo en el campo de inventario. La herramienta reconoce cada minero, el nivel de merge y el bono.',
                    'Revisa en la parte superior los campos "Bono de Set/Exchange (%)" y "Poder de Racks". No entran en los cálculos. Si aparecen en rojo, pasa el ratón por encima para ver qué hacer.',
                    'Mueve mineros entre la sala, el inventario y el área de descarte. Los indicadores de poder, bono y poder real cambian con cada movimiento.',
                    'Si quieres, usa la optimización automática con un techo de poder, para montar la mejor sala posible sin pasar de un límite.',
                    'Al terminar, exporta la hoja de cálculo: muestra qué quitar, qué colocar, en qué rack, y el poder que debe tener la sala después de cada cambio. El informe en texto sigue disponible.',
                ],
            },
            { type: 'h2', text: 'Filtros y ordenación' },
            {
                type: 'p',
                text: 'Las listas se pueden filtrar por tamaño (1 o 2 celdas), por negociabilidad (mineros que se pueden o no vender en el marketplace) y por presencia (solo repetidos, solo únicos, solo los que ya están en la sala). También se puede ordenar por poder bruto, bono, impacto en el poder o nombre. Esto ayuda, por ejemplo, a encontrar repetidos que no se pueden vender y que solo ocupan espacio en el inventario.',
            },
            { type: 'h2', text: 'Techo de poder y ligas' },
            {
                type: 'p',
                text: 'El campo de techo sirve para quien quiere quedarse por debajo de un valor de poder, por ejemplo para seguir en una liga. Con el campo en blanco, la sala se llena usando todas las celdas disponibles. Con un valor, el montaje se detiene en la mejor composición que no supera ese techo. Hay atajos con los techos de las ligas para rellenar el campo más rápido.',
            },
            { type: 'h2', text: 'Precauciones antes de confiar en el resultado' },
            {
                type: 'ul',
                items: [
                    'La herramienta está en fase experimental. Verifica siempre los números finales en RollerCoin.',
                    'El bono de los estantes (racks) no entra en el cálculo, pero cuenta para la liga. Quita los racks con bono antes de optimizar.',
                    'El bono de set tampoco entra en el cálculo y cuenta para la liga: asegúrate de que no haya un set activo. El bono de exchange no cuenta para la liga.',
                    'Freón, hámster, juegos y poder temporal se separan automáticamente: aparecen en "Poder total en la cuenta", con la proyección para la sala nueva, pero no entran en la optimización.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Tengo que poner contraseña o iniciar sesión?',
                        a: 'No. La herramienta usa solo el nombre público del perfil y el texto del inventario que tú mismo pegas. El texto pegado se procesa en tu navegador.',
                    },
                    {
                        q: '¿Cuál es la diferencia entre poder bruto y poder real?',
                        a: 'El poder bruto es la suma del poder de las máquinas. El poder real es ese valor multiplicado por el bono total. Una máquina con bono alto puede valer más de lo que indica su propio poder, porque su bono aumenta todas las demás.',
                    },
                    {
                        q: '¿Por qué un minero aparece con el aviso de "no catalogado"?',
                        a: 'Es una máquina que todavía no está en la hoja de referencia que usa el sitio. El nivel se identifica por el texto del inventario y el bono se mantiene, pero conviene verificar los valores en el juego.',
                    },
                ],
            },
        ],
    },
    {
        path: '/efficiency',
        name: 'Calculadora de Eficiencia',
        title: 'Calculadora de Eficiencia de RollerCoin: ¿vale la pena cambiar el minero? | RK FOX',
        description:
            'Simula la venta de un minero y la compra de otro en RollerCoin y ve cuánto RLT pagas por cada EH/s de poder ganado, con la conclusión: excelente, ok o caro.',
        heading: 'Calculadora de Eficiencia de RollerCoin',
        guideHeading: 'Cómo usar la Calculadora de Eficiencia',
        blocks: [
            {
                type: 'p',
                text: 'Antes de gastar RLT en un intercambio, conviene saber cuánto poder ganas de verdad. La Calculadora de Eficiencia carga el poder y el bono actuales de tu cuenta, simula la salida de un minero y la entrada de otro y calcula el costo de cada EH/s que el intercambio añade a tu poder total. Al final, clasifica el intercambio como excelente, ok o caro.',
            },
            { type: 'h2', text: 'Paso a paso' },
            {
                type: 'ol',
                items: [
                    'Escribe el nombre de tu perfil (la parte del enlace después de /p/) y haz clic en Cargar Datos. Aparecen el poder base, el bono actual, el poder que viene del bono y el poder total.',
                    'En "Lo que vas a perder", indica el poder (en PH/s) y el bono (en %) del minero que va a salir. Si el intercambio no quita nada de la sala, deja cero.',
                    'En "Lo que vas a ganar", indica el poder y el bono del minero que va a entrar.',
                    'Indica el costo neto de la operación en RLT, es decir, el precio de compra menos lo que recibes en la venta.',
                    'Calcula y ve el nuevo poder total, la variación de poder y el costo por EH/s.',
                ],
            },
            { type: 'h2', text: 'Cómo funciona el cálculo' },
            {
                type: 'p',
                text: 'El poder total es el poder base multiplicado por (1 + bono). La calculadora resta el poder y el bono del minero que sale, suma los del minero que entra y recalcula el total. La diferencia entre el total nuevo y el anterior es la ganancia real del intercambio. El costo por EH/s es el costo en RLT dividido por esa ganancia. También muestra el costo por PH/s del propio minero comprado, ya con su bono.',
            },
            {
                type: 'p',
                text: 'La clasificación usa estos rangos de referencia de RK FOX: hasta 1,30 RLT por EH/s ganado es excelente, hasta 2,10 es ok y por encima de eso es caro. Son referencias para comparar intercambios entre sí, no una regla del juego.',
            },
            { type: 'h2', text: 'Ejemplo' },
            {
                type: 'p',
                text: 'Imagina una cuenta con 10 PH/s de poder base y 150% de bono. El poder total es 10 × 2,5 = 25 PH/s. Si vendes un minero de 1 PH/s con 5% de bono, lo que queda es 9 PH/s con 145% de bono, o 22,05 PH/s. La cuenta perdió 2,95 PH/s, casi tres veces el poder de la máquina. Por eso mirar solo el poder del minero engaña: su bono multiplica todas las demás máquinas.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Puedo simular solo una compra, sin vender nada?',
                        a: 'Sí. Deja los campos de venta en cero e indica solo el minero que entra y el costo.',
                    },
                    {
                        q: '¿Por qué la ganancia de poder salió negativa?',
                        a: 'Ocurre cuando el minero que sale pesa más en el total, normalmente por su bono, que el que entra. En ese caso el intercambio reduce tu poder y el costo por EH/s no se calcula.',
                    },
                    {
                        q: '¿Se guardan los datos de mi perfil?',
                        a: 'No. La calculadora busca el poder y el bono públicos del perfil en cada consulta y hace las cuentas en tu navegador.',
                    },
                ],
            },
        ],
    },
    {
        path: '/whale',
        name: 'Planificador de Salas',
        title: 'Planificador de Salas de RollerCoin: qué minero quitar de la sala | RK FOX',
        description:
            'Descubre qué mineros de tu sala en RollerCoin tienen el menor impacto en el poder total, considerando bono y sets, y simula sustituciones antes de intercambiar.',
        heading: 'Planificador de Salas de RollerCoin',
        guideHeading: 'Cómo usar el Planificador de Salas',
        blocks: [
            {
                type: 'p',
                text: 'Cuando la sala está llena, cada máquina nueva te obliga a quitar otra. El Planificador de Salas calcula, para cada minero de tu sala, cuánto poder total perdería la cuenta si saliera, teniendo ya en cuenta el bono de la máquina y los bonos de set. Con eso arma listas de los 10 mineros que menos pesan y de los que más pesan, y permite simular el cambio por cualquier minero del catálogo.',
            },
            { type: 'h2', text: 'Paso a paso' },
            {
                type: 'ol',
                items: [
                    'Escribe el nombre del perfil (la parte del enlace después de /p/) y busca. La herramienta carga la sala, el poder y el bono de la cuenta.',
                    'Elige el criterio de la lista: menor eficiencia, mayor eficiencia, más poder con menos bono o más bono con menos poder.',
                    'Si quieres, filtra por tamaño del minero (1 o 2 celdas) y por mercado (negociable, no negociable o ambos).',
                    'Haz clic en un minero de la lista para ver el impacto total, si forma parte de un set, si está repetido y el bono de set involucrado.',
                    'En el simulador, busca el minero que entraría en su lugar, elige el nivel y ve el impacto final del cambio.',
                ],
            },
            { type: 'h2', text: 'Qué es el impacto' },
            {
                type: 'p',
                text: 'El impacto es la diferencia entre el poder total de la cuenta sin ese minero y el poder total actual. Suma tres efectos: el poder de la máquina, el bono que da a toda la sala y, si corresponde, el bono de set que deja de existir cuando se rompe el conjunto. Un impacto pequeño indica una buena candidata a salir. Un impacto grande indica una máquina que sostiene buena parte de tu poder.',
            },
            { type: 'h2', text: 'Consejo' },
            {
                type: 'p',
                text: 'Al quitar un minero con bono alto, la pérdida puede ser mayor que la ganancia bruta del minero nuevo. Por eso, antes de comprar, simula el cambio exacto: máquina que sale, máquina que entra y nivel de cada una.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Qué significa negociable y no negociable?',
                        a: 'Negociable es el minero que se puede vender en el marketplace. No negociable es el que no se puede. La información viene de la hoja de referencia que usa el sitio.',
                    },
                    {
                        q: '¿El planificador tiene en cuenta los sets?',
                        a: 'Sí. Cuando un minero forma parte de un set completo, el impacto incluye el bono de set que se perdería al quitarlo de la sala.',
                    },
                    {
                        q: '¿Puedo usarlo con el perfil de otro jugador?',
                        a: 'Sí, siempre que el perfil sea público. La herramienta solo lee datos que ya aparecen en el perfil.',
                    },
                ],
            },
        ],
    },
    {
        path: '/farm',
        name: 'Calculadora de Farm',
        title: 'Calculadora de Farm de RollerCoin: ganancias por bloque, día y mes | RK FOX',
        description:
            'Ve cuánto ganas por bloque, por día y por mes en cada moneda de tu liga en RollerCoin, con valores en dólares y reales y el tiempo hasta el retiro mínimo.',
        heading: 'Calculadora de Farm de RollerCoin',
        guideHeading: 'Cómo usar la Calculadora de Farm',
        blocks: [
            {
                type: 'p',
                text: 'La Calculadora de Farm estima cuánto rinde tu poder en cada moneda disponible en tu liga. Busca tu poder actual, el poder de la red, la recompensa y la duración del bloque de cada moneda, y muestra la ganancia por bloque, por día y por mes, en la moneda, en dólares y en reales. También calcula cuántos días faltan para alcanzar el retiro mínimo de cada moneda.',
            },
            { type: 'h2', text: 'Paso a paso' },
            {
                type: 'ol',
                items: [
                    'Escribe el nombre de tu perfil en RollerCoin y calcula.',
                    'La tabla muestra cada moneda de tu liga con el tiempo del bloque, la recompensa del bloque y tu parte.',
                    'Compara las columnas en dólares y reales para ver qué moneda rinde más por día.',
                    'Mira la columna de retiro para saber en cuántos días alcanzas el mínimo de retiro de cada moneda.',
                    'Usa la opción de forzar bloques de 10 minutos si quieres comparar las monedas con la misma duración de bloque.',
                ],
            },
            { type: 'h2', text: 'Cómo se calcula la ganancia' },
            {
                type: 'p',
                text: 'Tu parte en cada bloque es proporcional a tu poder: tu poder dividido por la suma del poder de la red y el tuyo, multiplicado por la recompensa del bloque. La ganancia diaria es la parte por bloque por el número de bloques que caben en 24 horas (86.400 segundos divididos por la duración del bloque). La ganancia mensual considera 30 días. Los precios en dólares y reales vienen de CoinGecko y se actualizan dos veces al día.',
            },
            {
                type: 'p',
                text: 'La herramienta destaca la moneda con la mayor ganancia en dólares por día y, entre las monedas que se pueden retirar, la que más rinde. Las monedas internas del juego, como RLT y RST, no tienen columna de retiro.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Por qué los valores cambian de una consulta a otra?',
                        a: 'El poder de la red cambia todo el tiempo, porque otros jugadores entran y salen de la minería de cada moneda. Los precios de las monedas también varían. Cada cálculo usa los datos del día de la consulta.',
                    },
                    {
                        q: '¿Por qué aparecen monedas diferentes para cada persona?',
                        a: 'Las monedas disponibles dependen de la liga del jugador. La calculadora muestra las monedas de la liga del perfil consultado.',
                    },
                    {
                        q: '¿El valor en reales es lo que voy a recibir?',
                        a: 'Es una estimación con el precio del momento. El valor final depende del precio en el momento del retiro y de las reglas y comisiones de retiro de RollerCoin.',
                    },
                ],
            },
        ],
    },
    {
        path: '/burn',
        name: 'Planificador de Quema',
        title: 'Planificador de Quema de RollerCoin: puntos de evento por minero | RK FOX',
        description:
            'Calcula cuántos puntos vale cada minero de tu sala y de tu inventario en un evento de quema de RollerCoin y arma la selección con más puntos.',
        heading: 'Planificador de Quema de RollerCoin',
        guideHeading: 'Cómo usar el Planificador de Quema',
        blocks: [
            {
                type: 'p',
                text: 'En los eventos de quema, cada minero entregado vale puntos según su poder y su bono. El Planificador de Quema calcula los puntos de cada máquina de tu sala y de tu inventario, separa las que se pueden y las que no se pueden vender en el marketplace y suma los puntos de la selección que armes.',
            },
            { type: 'h2', text: 'Paso a paso' },
            {
                type: 'ol',
                items: [
                    'Rellena la puntuación del evento: los puntos por TH/s de poder y los puntos por % de bono, tal como se publican en el anuncio del evento.',
                    'Escribe el nombre del perfil para cargar los mineros de la sala.',
                    'En RollerCoin, copia el texto del inventario de mineros y pégalo en el campo de inventario.',
                    'Procesa los datos. Las tablas muestran, para cada minero, los puntos por unidad y el total por la cantidad que tienes.',
                    'Marca las máquinas que piensas quemar. El resumen muestra cuántas se seleccionaron, su poder total y los puntos sumados.',
                ],
            },
            { type: 'h2', text: 'Cómo elegir qué quemar' },
            {
                type: 'p',
                text: 'Las tablas vienen ordenadas por puntos por unidad, así que las primeras filas son las máquinas que más puntos rinden. Una estrategia común es empezar por los mineros repetidos y no negociables del inventario, que no se pueden vender y no están produciendo, y solo después pensar en quitar máquinas de la sala. Antes de quemar algo de la sala, conviene simular la pérdida de poder en el Planificador de Salas.',
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿De dónde vienen los valores de puntuación?',
                        a: 'Tú indicas los valores de cada evento, según las reglas que publica RollerCoin. La herramienta solo aplica esos valores al poder y al bono de cada minero.',
                    },
                    {
                        q: '¿Tengo que pegar el inventario?',
                        a: 'No es obligatorio. Sin el inventario, la herramienta calcula solo los mineros de la sala.',
                    },
                ],
            },
        ],
    },
    {
        path: '/ranking',
        name: 'Ranking de la Comunidad',
        title: 'Ranking de la Comunidad RK FOX en RollerCoin | RK FOX',
        description:
            'Sigue el poder total y la evolución en el mes de los miembros de la comunidad RK FOX en RollerCoin, con historial en gráfico y solicitud de inclusión.',
        heading: 'Ranking de la Comunidad RK FOX',
        guideHeading: 'Cómo funciona el Ranking',
        blocks: [
            {
                type: 'p',
                text: 'El Ranking reúne a jugadores de la comunidad RK FOX y muestra el poder total de cada uno, la posición y el progreso en el mes. El poder registrado al inicio del mes sirve de base, y el sitio lo compara con el poder actual de cada perfil para mostrar cuánto ha crecido cada jugador desde entonces. El historial aparece en un gráfico.',
            },
            { type: 'h2', text: 'Cómo entrar en el Ranking' },
            {
                type: 'ol',
                items: [
                    'Abre el formulario de inclusión en la página del Ranking.',
                    'Indica tu nombre en el juego (nick).',
                    'Copia el enlace de la imagen de tu avatar en el perfil de RollerCoin y pégalo en el campo indicado.',
                    'Envía. La inclusión se hace al inicio del mes siguiente.',
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Por qué mi progreso aparece en cero?',
                        a: 'Si el sitio no consigue leer los datos actuales del perfil en ese momento, muestra los valores registrados al inicio del mes, sin progreso. Inténtalo de nuevo más tarde.',
                    },
                    {
                        q: '¿Qué datos se envían cuando pido la inclusión?',
                        a: 'Solo el nick y el enlace del avatar que rellenas. Consulta la Política de Privacidad para más detalles.',
                    },
                ],
            },
        ],
    },
    {
        path: '/hamsters/gerenciador',
        name: 'Gestor de Hámsteres',
        title: 'Gestor de Hámsteres de RollerCoin: expediciones, Freon y descanso | RK FOX',
        description: 'Controla tus hámsteres de RollerCoin: quién está en expedición o en el Freon, cuánto descanso falta, avisos en el móvil y estadísticas por expedición.',
        heading: 'Gestor de Hámsteres',
        guideHeading: 'Tutorial completo del Gestor de Hámsteres',
        blocks: [
            { type: 'p', text: 'El gestor guarda la lista de tus hámsteres, marca quién salió de expedición o fue al Freon y calcula solo cuándo vuelve cada uno y cuándo termina el descanso. Así no tienes que abrir el juego para recordar quién está libre, ni hacer cuentas de descanso después de un fallo.' },
            { type: 'p', text: 'No hay registro. Todo queda guardado en tu propio dispositivo, en el navegador o en la app instalada. Para usarlo en el ordenador y en el móvil, usa la copia, explicada más abajo.' },
            { type: 'h2', text: '1. Añadir tus hámsteres' },
            {
                type: 'ol',
                items: [
                    'Abre "Mis hámsteres", elige el hámster en la lista (está separada por generación) y toca Añadir. Si tienes dos iguales, pon 2 en "Cuántos".',
                    'Ponles un apodo a los repetidos, por ejemplo "SOLaire 1" y "SOLaire 2", para distinguirlos en el panel.',
                    'Indica el nivel. Solo cambia las cuentas de los hámsteres de 3.ª generación, cuyos bonos del constructor crecen con el nivel.',
                    'En los hámsteres de 3.ª generación, elige la opción que usas en cada espacio del Constructor de Habilidades. Si la cambias en el juego, cámbiala aquí también.',
                ],
            },
            { type: 'p', text: 'El gestor suma solo el bono de descanso y de tiempo de expedición de cada uno: su habilidad, el constructor y los sets que completaste con los hámsteres añadidos. Abre "Tiempos usados" en la tarjeta para ver el total y de dónde viene. Si el juego muestra otro valor, escribe ahí el total correcto. Para un bono de -25%, escribe 25.' },
            { type: 'h2', text: '2. Elegir la expedición habitual' },
            { type: 'p', text: 'En "Mis hámsteres", elige la "Expedición habitual" de cada uno. Ya viene marcada cuando vayas a enviar el hámster. Si eliges otra, el gestor avisa y el botón cambia a "Enviar de todos modos", para evitar enviar el hámster equivocado por despiste.' },
            { type: 'h2', text: '3. Enviar un hámster a una expedición' },
            {
                type: 'ol',
                items: [
                    'En el Panel, toca Enviar en la tarjeta del hámster que está Listo.',
                    'Comprueba la expedición. La duración ya viene calculada con el bono de tiempo del hámster. Si el juego muestra otra, escríbela en "Duración", por ejemplo 2h30.',
                    'Si lo enviaste en el juego unos minutos antes, indica hace cuántos minutos salió, para que el reloj coincida con el del juego.',
                    'Toca Confirmar. La tarjeta pasa a Fuera y muestra cuánto tiempo falta.',
                ],
            },
            { type: 'p', text: '¿Usaste un Speed Up, o una Suprema que acorta la expedición, como la de Krampus? Toca "Ajustar tiempo" y escribe cuánto falta en el juego. Si lo registraste por error, usa "Borrar envío".' },
            { type: 'h2', text: '4. Enviar al Freon' },
            { type: 'p', text: 'El Freon aparece en la misma lista de destinos y caben hasta 3 hámsteres a la vez. La duración depende del nivel que compraste en el evento: 12 horas en el nivel 1, 18 en el nivel 2 y 24 en el nivel 3 (sin mejora, son 6 horas). Elige tu nivel una vez y ya vendrá marcado las próximas. El Freon nunca falla, y el descanso después es siempre de 24 horas, sin efecto de las habilidades. Por eso el descanso empieza a contar solo.' },
            { type: 'h2', text: '5. Completó o murió: cómo se calcula el descanso' },
            { type: 'p', text: 'Cuando termina la expedición, la tarjeta muestra Volvió y dos botones, cada uno con su descanso. Toca Completó si salió bien o Murió si el hámster no sobrevivió. El descanso cuenta desde la hora en que terminó la expedición, no desde la hora en que tocaste el botón.' },
            {
                type: 'ul',
                items: [
                    'Completó: 24 horas de descanso.',
                    'Murió y pagaste el rescate: el mismo descanso que si hubiera completado. Marca "Pagué el rescate" antes de tocar Murió.',
                    'Murió y no pagaste: el doble, 48 horas.',
                    'El bono de descanso del hámster cambia estos valores. SOLaire, con -25%, descansa 18 horas, o 36 si muere sin rescate.',
                    'Lady Minerra no descansa cuando completa. Cuando muere, son 72 horas con el rescate pagado y 144 sin pagarlo.',
                    'Kitsumi nunca descansa.',
                ],
            },
            { type: 'p', text: 'Algunos hámsteres a veces se saltan el descanso: por suerte, con las Horas Extra (como Dusty McUncle y Frosty), o usando la Suprema (Captain Jack Pot, Eliza Bit y Davy Coins). El sitio no puede saber cuándo ocurre. Marca "Se saltó el descanso" antes de tocar Completó, y queda listo al momento.' },
            { type: 'p', text: 'Si otro hámster o un objeto acortó el descanso, como Hamageddon, Homie Hamtana o el Skip Rest, usa "Ajustar tiempo" o "Ya está listo" en la tarjeta del que está descansando. ¿Marcaste mal el resultado? Toca "Corregir resultado".' },
            { type: 'h2', text: '6. Activar los avisos' },
            { type: 'p', text: 'En "Avisos y copia", toca "Activar avisos" y permite las notificaciones. Recibes un aviso cuando un hámster vuelve y cuando termina el descanso. Estos avisos solo suenan con el gestor abierto, aunque esté en otra pestaña o minimizado en el ordenador. En el móvil, el sistema pausa la app cerrada, y por eso hay dos opciones extra:' },
            {
                type: 'ul',
                items: [
                    'ntfy: una app gratuita y sin registro. Instala ntfy en el móvil, genera un tema en "Avisos y copia", suscríbete a ese tema en la app y activa la opción. El gestor programa el aviso y llega a la hora correcta, incluso con todo cerrado.',
                    'Calendario: el botón Calendario de cada tarjeta descarga un recordatorio con alarma, para abrirlo en la agenda del móvil.',
                ],
            },
            { type: 'h2', text: '7. Instalar en el móvil' },
            { type: 'p', text: 'Una vez instalado, el gestor se abre como una app, con su propio icono, y funciona incluso sin internet.' },
            {
                type: 'ol',
                items: [
                    'Android (Chrome): en "Avisos y copia", toca "Instalar app". Si el botón no aparece, usa el menú ⋮ de Chrome y "Añadir a pantalla de inicio".',
                    'iPhone y iPad (iOS 16.4 o más nuevo): abre el gestor en Safari, toca Compartir y "Añadir a pantalla de inicio". Ábrelo desde el icono nuevo y solo entonces activa los avisos.',
                    'Ordenador (Chrome o Edge): haz clic en el icono de instalar en la barra de direcciones.',
                ],
            },
            { type: 'p', text: 'En iPhone, la app instalada guarda los datos aparte de Safari. Si ya habías añadido todo en Safari, haz una copia allí e impórtala dentro de la app. Es mejor usar la app instalada: Safari puede borrar los datos de un sitio que pasa unos días sin visitas.' },
            { type: 'h2', text: '8. Leer las estadísticas' },
            { type: 'p', text: 'La pestaña Estadísticas muestra, para cada hámster en cada destino, cuántas veces fue, cuántas completó, cuántas murió, la tasa de éxito y el total de horas fuera. Úsala para descubrir quién aguanta los mapas más difíciles y quién rinde más en los cortos.' },
            { type: 'h2', text: '9. Llevar los datos a otro dispositivo' },
            {
                type: 'ol',
                items: [
                    'En el dispositivo de origen, abre "Avisos y copia" y toca "Descargar copia" o "Copiar como texto".',
                    'Envía el archivo o el texto al otro dispositivo, por ejemplo en un mensaje para ti mismo.',
                    'En el otro dispositivo, toca "Importar archivo", o pega el texto y toca "Importar texto pegado".',
                ],
            },
            { type: 'p', text: 'La copia lleva los horarios exactos de salida y de vuelta, así que el tiempo que falta ya aparece bien. Importar reemplaza los datos del dispositivo de destino, por eso usa siempre la copia más reciente.' },
            { type: 'h2', text: '10. Cuando cambia la temporada' },
            { type: 'p', text: 'La lista de expediciones se actualiza en el sitio cada temporada. Si el juego cambia antes, ajusta las horas en la pestaña Expediciones, oculta un mapa que ya no está o añade uno nuevo. Esos ajustes valen solo para tu dispositivo y van incluidos en la copia.' },
            {
                type: 'faq',
                items: [
                    { q: '¿Los números coinciden siempre con el juego?', a: 'Las reglas vienen del blog y del FAQ de RollerCoin y de quien juega todos los días, pero el juego cambia a menudo. En caso de duda, vale lo que muestra el juego, y puedes ajustar la duración y el descanso a mano.' },
                    { q: '¿Mis datos van a algún lugar?', a: 'No. Quedan solo en tu dispositivo. La única excepción es si activas ntfy: entonces el nombre del hámster, el destino y la hora del aviso van al servidor de ntfy, para que pueda enviar la notificación.' },
                    { q: 'Limpié el navegador y perdí todo. ¿Se puede recuperar?', a: 'Solo con una copia. Descarga una de vez en cuando, sobre todo antes de limpiar el navegador o cambiar de móvil.' },
                ],
            },
            { type: 'links', items: [{ label: 'Vitrina con todos los hámsteres', to: '/hamsters' }] },
            { type: 'p', text: AVISO_INDEPENDENTE },
        ],
    },
];

// ---------------------------------------------------------------------------
// Páginas institucionales
// ---------------------------------------------------------------------------
export const pages = [
    {
        path: '/sobre',
        title: 'Sobre RK FOX | RK FOX',
        description: 'Quién hace RK FOX, para qué sirven las herramientas de RollerCoin del sitio y cómo se mantiene el proyecto.',
        heading: 'Sobre RK FOX',
        blocks: [
            {
                type: 'p',
                text: 'RK FOX es un canal de YouTube y una comunidad en Telegram sobre RollerCoin. Este sitio nació para reunir, en un solo lugar, las herramientas que la comunidad usa en el día a día para planificar la sala, comparar intercambios de mineros y entender cuánto rinde el poder de la cuenta en cada moneda.',
            },
            { type: 'h2', text: 'Para qué sirven las herramientas' },
            {
                type: 'p',
                text: 'RollerCoin tiene muchos números: poder, bono, sets, ligas, poder de la red y recompensas de bloque. Las herramientas hacen esas cuentas por ti a partir de los datos públicos de tu perfil, para que cada decisión de compra, venta, intercambio o quema se tome sabiendo el efecto en tu poder y en tus ganancias.',
            },
            { type: 'h2', text: 'Independencia y transparencia' },
            { type: 'p', text: AVISO_INDEPENDENTE },
            {
                type: 'p',
                text: 'El sitio es gratuito. Para mantenerse, puede mostrar anuncios y contiene enlaces de referido, como el enlace de registro en RollerCoin y algunas ofertas de socios. Si te registras por uno de esos enlaces, RK FOX puede recibir una recompensa, sin costo extra para ti.',
            },
            { type: 'h2', text: 'Habla con nosotros' },
            {
                type: 'p',
                text: `Las sugerencias de herramientas, correcciones y colaboraciones se pueden enviar a ${SITE.email}. También encuentras a RK FOX en YouTube y en Telegram.`,
            },
            { type: 'links', items: [{ label: 'Página de contacto', to: '/contato' }] },
        ],
    },
    {
        path: '/contato',
        title: 'Contacto | RK FOX',
        description: 'Cómo hablar con RK FOX: correo electrónico, YouTube y comunidad en Telegram.',
        heading: 'Contacto',
        blocks: [
            {
                type: 'p',
                text: 'Para dudas sobre las herramientas, avisos de error, sugerencias o propuestas de colaboración, escribe al correo de abajo. Al informar de un error, di qué herramienta usabas y qué apareció en la pantalla, eso ayuda a corregirlo más rápido.',
            },
            {
                type: 'ul',
                items: [`Correo: ${SITE.email}`, 'YouTube: @RKFox', 'Telegram: comunidad RK FOX (enlace en la página de inicio)'],
            },
            {
                type: 'p',
                text: 'RK FOX no tiene acceso a tu cuenta de RollerCoin y nunca pide contraseña, códigos de verificación ni datos de pago. Los problemas con retiros, compras o tu cuenta deben tratarse directamente con el soporte de RollerCoin.',
            },
        ],
    },
    {
        path: '/privacidade',
        title: 'Política de Privacidad | RK FOX',
        description:
            'Cómo el sitio RK FOX trata datos, cookies y anuncios, qué servicios de terceros usa y cómo ejercer tus derechos según la LGPD.',
        heading: 'Política de Privacidad',
        blocks: [
            {
                type: 'p',
                text: 'Esta política explica qué información usa el sitio RK FOX (rk-fox.github.io), para qué y con quién se comparte. Última actualización: 26 de diciembre de 2026.',
            },
            { type: 'h2', text: 'Datos que indicas' },
            {
                type: 'ul',
                items: [
                    'Nombre o enlace del perfil de RollerCoin: se usa para buscar los datos públicos del perfil (poder, bono, sala y liga). La consulta pasa por un servidor intermediario de RK FOX, que solo reenvía la solicitud a RollerCoin.',
                    'Texto del inventario pegado en las herramientas: procesado en tu propio navegador y no enviado a RK FOX.',
                    'Solicitud de inclusión en el Ranking: el nick y el enlace del avatar que rellenas se guardan en una hoja de cálculo de RK FOX para armar el ranking.',
                ],
            },
            { type: 'p', text: 'El sitio no tiene registro, no pide contraseña y no recoge datos de pago.' },
            { type: 'h2', text: 'Datos recogidos automáticamente' },
            {
                type: 'ul',
                items: [
                    'Contador de visitas: cada herramienta registra una visita anónima en un servicio de Google (Apps Script), sin nombre ni identificación del visitante.',
                    'Almacenamiento local: el sitio guarda en tu navegador una copia de la tabla de mineros para cargar más rápido. Puedes borrarla en cualquier momento limpiando los datos del sitio en el navegador.',
                    'Gestor de Hámsteres: tu lista de hámsteres y el historial se guardan solo en tu navegador. Puedes borrar todo en la propia herramienta.',
                    'Registros técnicos del alojamiento: el sitio está alojado en GitHub Pages, que puede registrar datos técnicos como la dirección IP para la seguridad y el funcionamiento del servicio.',
                ],
            },
            { type: 'h2', text: 'Cookies y anuncios' },
            {
                type: 'p',
                text: 'El sitio puede mostrar anuncios de Google AdSense. Los proveedores de terceros, incluido Google, usan cookies para mostrar anuncios basados en las visitas anteriores del usuario a este y a otros sitios web. El uso de cookies de publicidad permite que Google y sus socios muestren anuncios basados en tus visitas a este sitio y a otros sitios de internet.',
            },
            {
                type: 'p',
                text: 'Puedes desactivar la publicidad personalizada en la Configuración de anuncios de Google (adssettings.google.com) y saber más sobre cómo Google usa los datos en policies.google.com/technologies/ads. También puedes bloquear o borrar cookies en la configuración de tu navegador.',
            },
            {
                type: 'p',
                text: 'El sitio también puede mostrar anuncios de redes de publicidad del sector de las criptomonedas, como Coinzilla, Bitmedia y A-ADS (aads.com). Estas redes pueden usar cookies o tecnologías parecidas para mostrar anuncios, contar vistas y clics y evitar fraudes. Cada una tiene su propia política de privacidad, que se aplica a los datos que recoge.',
            },
            { type: 'h2', text: 'Servicios de terceros' },
            {
                type: 'ul',
                items: [
                    'RollerCoin: fuente de los datos públicos de perfil, red y monedas.',
                    'Google (Sheets, Apps Script, Fonts y AdSense): hoja de mineros, contador de visitas, ranking, fuentes del sitio y anuncios.',
                    'CoinGecko: precios de las monedas, consultados por el propio RK FOX dos veces al día, sin datos de visitantes.',
                    'Coinzilla, Bitmedia y A-ADS: anuncios del sector de las criptomonedas, cuando estén activos.',
                    'ntfy (opcional): si activas los avisos por ntfy en el Gestor de Hámsteres, el nombre del hámster, el destino y la hora del aviso se envían a ntfy.sh, que manda la notificación a tu móvil.',
                    'GitHub Pages y redes de distribución de contenido (CDN): alojamiento y bibliotecas del sitio.',
                ],
            },
            {
                type: 'p',
                text: 'El sitio también contiene enlaces de referido a RollerCoin y a ofertas de socios. Al hacer clic, pasas a seguir la política de privacidad del sitio de destino.',
            },
            { type: 'h2', text: 'Tus derechos' },
            {
                type: 'p',
                text: `Según la Ley General de Protección de Datos de Brasil (LGPD), puedes pedir acceso, corrección o eliminación de tus datos, como retirar tu nick del Ranking. Envía la solicitud a ${SITE.email}.`,
            },
            { type: 'h2', text: 'Cambios' },
            {
                type: 'p',
                text: 'Esta política puede cambiar cuando el sitio incorpore nuevas funciones. La fecha de la última actualización está siempre en la parte superior de la página.',
            },
        ],
    },
];

// ---------------------------------------------------------------------------
// Guías (artículos)
// ---------------------------------------------------------------------------
export const guidesIndex = {
    path: '/guias',
    title: 'Guías de RollerCoin en español | RK FOX',
    description:
        'Guías en español para entender RollerCoin: cómo el bono multiplica el poder, cómo se calculan las ganancias por bloque y cómo decidir intercambios y salidas de mineros.',
    heading: 'Guías de RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'Textos cortos que explican la lógica detrás de las herramientas de RK FOX. La idea es que entiendas lo que significa cada número y puedas decidir por tu cuenta, incluso sin una calculadora cerca.',
        },
    ],
};

export const guides = [
    {
        slug: 'bonus-e-poder-total',
        path: '/guias/bonus-e-poder-total',
        date: '2026-12-13',
        title: 'Cómo el bono multiplica tu poder en RollerCoin | RK FOX',
        description:
            'Entiende la diferencia entre poder base, bono y poder total en RollerCoin y por qué un minero con bono alto puede valer más que su propio poder.',
        heading: 'Cómo el bono multiplica tu poder en RollerCoin',
        summary: 'Poder base, bono y poder total: por qué un minero pequeño puede pesar mucho en la cuenta.',
        blocks: [
            {
                type: 'p',
                text: 'Quien empieza en RollerCoin suele mirar solo el poder de cada minero. Pero el número que de verdad define cuánto minas es el poder total, y depende de dos partes: el poder base y el bono. Entender esta cuenta cambia la forma de elegir, comprar y vender máquinas.',
            },
            { type: 'h2', text: 'Las tres medidas' },
            {
                type: 'ul',
                items: [
                    'Poder base: la suma del poder de todos los mineros de la sala.',
                    'Bono: la suma de los porcentajes de bono de los mineros y de los sets completos, entre otras fuentes.',
                    'Poder total: el poder base multiplicado por (1 + bono). Es este valor el que usan las herramientas de RK FOX para calcular ganancias.',
                ],
            },
            { type: 'h2', text: 'Un ejemplo con números' },
            {
                type: 'p',
                text: 'Una cuenta con 10 PH/s de poder base y 150% de bono tiene 10 × 2,5 = 25 PH/s de poder total. Ahora imagina quitar de la sala un minero de 1 PH/s que da 5% de bono. Quedan 9 PH/s de poder base y 145% de bono, lo que da 9 × 2,45 = 22,05 PH/s. La cuenta perdió 2,95 PH/s de poder total, casi el triple del poder de la máquina que salió.',
            },
            {
                type: 'p',
                text: 'El motivo es que el bono de un minero no vale solo para él: vale para toda la sala. Cuanto mayor es tu poder base, más pesa cada punto porcentual de bono. Por eso, en cuentas grandes, las máquinas débiles con bono alto suelen ser las últimas en salir.',
            },
            { type: 'h2', text: 'Lo que esto cambia en tus decisiones' },
            {
                type: 'ul',
                items: [
                    'Compara intercambios por la ganancia de poder total, no por el poder del minero nuevo.',
                    'Desconfía de vender máquinas con bono alto solo porque su poder es bajo.',
                    'Recuerda que romper un set quita el bono de todo el conjunto, no solo el de la pieza vendida.',
                ],
            },
            {
                type: 'p',
                text: 'El Planificador de Salas hace esta cuenta para cada minero de tu sala y muestra cuál pesa menos. La Calculadora de Eficiencia hace la misma cuenta para un intercambio concreto y dice cuánto pagas por cada EH/s ganado.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir el Planificador de Salas', to: '/whale' },
                    { label: 'Abrir la Calculadora de Eficiencia', to: '/efficiency' },
                ],
            },
        ],
    },
    {
        slug: 'como-calcular-ganhos',
        path: '/guias/como-calcular-ganhos',
        date: '2026-12-13',
        title: 'Cómo calcular cuánto ganas por bloque, día y mes en RollerCoin | RK FOX',
        description:
            'La cuenta detrás de las ganancias en RollerCoin: tu parte del bloque, el poder de la red, la duración del bloque y el tiempo hasta el retiro mínimo.',
        heading: 'Cómo calcular cuánto ganas por bloque, día y mes',
        summary: 'La fórmula de tu parte del bloque y cómo llegar a la ganancia diaria, mensual y al plazo de retiro.',
        blocks: [
            {
                type: 'p',
                text: 'En RollerCoin, cada moneda tiene su propia minería: un bloque con una recompensa fija, una duración y un grupo de jugadores repartiendo esa recompensa. Tu parte depende de cuánto del poder de ese grupo es tuyo. Con tres números se puede estimar cuánto ganas.',
            },
            { type: 'h2', text: 'Tu parte en cada bloque' },
            {
                type: 'p',
                text: 'La cuenta que usa la Calculadora de Farm es: tu parte = tu poder ÷ (poder de la red + tu poder) × recompensa del bloque. Si la red de una moneda tiene 2.475 PH/s y tú pones 25 PH/s en ella, tu porción es 25 ÷ 2.500 = 1% de cada bloque. Los números de este ejemplo son ilustrativos.',
            },
            { type: 'h2', text: 'Del bloque al día y al mes' },
            {
                type: 'p',
                text: 'Un día tiene 86.400 segundos. Dividiendo por la duración del bloque, sabes cuántos bloques ocurren por día: con bloques de 10 minutos, son 144. La ganancia diaria es tu parte por bloque por ese número, y la mensual es la diaria por 30.',
            },
            { type: 'h2', text: 'Cuánto tiempo hasta el retiro' },
            {
                type: 'p',
                text: 'Cada moneda tiene un valor mínimo de retiro. Dividiendo ese mínimo por tu ganancia diaria, tienes una idea de cuántos días tardas en poder retirar. Esto ayuda a elegir entre una moneda que rinde un poco más y otra que llega al retiro bastante antes.',
            },
            { type: 'h2', text: 'Tu liga define con quién repartes el bloque' },
            {
                type: 'p',
                text: 'El poder de la red que entra en la cuenta no es el de todo el juego: es el de tu liga. La Calculadora de Farm busca, para la liga de tu perfil, el poder de la red, la recompensa y la duración del bloque de cada moneda. Es decir, solo compites por cada bloque con los jugadores que están en la misma liga y minando la misma moneda.',
            },
            {
                type: 'p',
                text: 'La liga también decide qué monedas puedes minar. En la lista que usa hoy la calculadora, Bronze 1 empieza con pocas monedas y cada división superior libera otras. A partir de Diamond la lista cambia de nuevo, y el RLT deja de aparecer. Por eso dos personas con el mismo poder, en ligas diferentes, pueden tener ganancias muy distintas.',
            },
            {
                type: 'p',
                text: 'Cuando tu poder pasa el techo de tu división, cambias de liga, y todos esos números cambian juntos: red, recompensas y monedas. La guía de ligas explica cómo funciona esto y cuándo vale la pena mantener el poder por debajo del techo.',
            },
            { type: 'links', items: [{ label: 'Leer la guía de ligas', to: '/guias/ligas-do-rollercoin' }] },
            { type: 'h2', text: 'Por qué el resultado cambia cada día' },
            {
                type: 'ul',
                items: [
                    'El poder de la red de cada moneda sube y baja según los jugadores cambian su distribución.',
                    'El precio de las monedas varía, así que el valor en dólares y reales también.',
                    'Las monedas disponibles y la red con la que repartes dependen de tu liga.',
                ],
            },
            {
                type: 'p',
                text: 'Por eso conviene rehacer la cuenta con frecuencia. La Calculadora de Farm busca los datos del día de la consulta y lo hace todo de una vez, para todas las monedas de tu liga.',
            },
            { type: 'links', items: [{ label: 'Abrir la Calculadora de Farm', to: '/farm' }] },
        ],
    },
    {
        slug: 'vale-a-pena-trocar-minerador',
        path: '/guias/vale-a-pena-trocar-minerador',
        date: '2026-12-13',
        title: '¿Vale la pena cambiar de minero? Cómo medir el costo por poder | RK FOX',
        description:
            'Una forma sencilla de decidir intercambios de mineros en RollerCoin: calcula la ganancia real de poder total y cuánto RLT pagas por cada EH/s.',
        heading: '¿Vale la pena cambiar de minero? Cómo medir el costo por poder',
        summary: 'Costo neto, ganancia real de poder y costo por EH/s para comparar intercambios entre sí.',
        blocks: [
            {
                type: 'p',
                text: 'Todo intercambio de minero tiene dos lados: lo que pagas y lo que ganas de poder total. Mirar solo el precio o solo el poder de la máquina nueva lleva a malas decisiones. La forma más justa de comparar intercambios es calcular el costo por unidad de poder ganado.',
            },
            { type: 'h2', text: 'Paso 1: el costo neto' },
            {
                type: 'p',
                text: 'El costo neto es el precio del minero que entra menos lo que recibes al vender el que sale. Si compras una máquina por 30 RLT y vendes otra por 12 RLT, el costo neto es 18 RLT.',
            },
            { type: 'h2', text: 'Paso 2: la ganancia real' },
            {
                type: 'p',
                text: 'Recalcula el poder total de la cuenta sin la máquina que sale y con la que entra, siempre con el bono: poder base × (1 + bono). La ganancia real es la diferencia entre ese total y el actual. Como el bono de cada máquina vale para toda la sala, la ganancia real puede ser mucho mayor o mucho menor que la diferencia de poder entre las dos máquinas.',
            },
            { type: 'h2', text: 'Paso 3: el costo por EH/s' },
            {
                type: 'p',
                text: 'Divide el costo neto por la ganancia real en EH/s. El resultado dice cuánto RLT pagas por cada EH/s añadido. Cuanto menor, mejor. Con este número comparas intercambios de tamaños diferentes con la misma regla.',
            },
            {
                type: 'p',
                text: 'En la Calculadora de Eficiencia, RK FOX usa estos rangos de referencia: hasta 1,30 RLT por EH/s es excelente, hasta 2,10 es ok y por encima de eso es caro. Sirven para comparar opciones, no son una regla del juego, y pueden cambiar con el mercado.',
            },
            { type: 'h2', text: 'Cuidado con el cambio de liga' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'Un ejemplo con números inventados, solo para mostrar el efecto. En cierta moneda, imagina que la red de Gold 3 suma 1.000 EH/s y la de Platinum 1 suma 4.000 EH/s, con la misma recompensa por bloque. Con 19,9 EH/s en Gold 3, tu parte es de cerca del 2% de cada bloque (19,9 ÷ 1.019,9). Si un intercambio te lleva a 20,5 EH/s y pasas a Platinum 1, tu parte cae a cerca del 0,5% (20,5 ÷ 4.020,5). El poder subió un 3%, y la ganancia en esa moneda cayó a cerca de una cuarta parte.',
            },
            {
                type: 'p',
                text: 'En la vida real la recompensa del bloque y las monedas también pueden cambiar de una liga a otra, así que el resultado puede ser mejor o peor que el del ejemplo. Para comparar, ejecuta la Calculadora de Farm con tu perfil y después con el perfil público de un jugador que ya está en la base de la liga siguiente. Si no compensa, usa el techo de liga del Organizador de Sala para montar la mejor sala sin pasar del límite.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir la Calculadora de Farm', to: '/farm' },
                    { label: 'Abrir el Organizador de Sala', to: '/organizer' },
                    { label: 'Leer la guía de ligas', to: '/guias/ligas-do-rollercoin' },
                ],
            },
            { type: 'h2', text: 'Errores comunes' },
            {
                type: 'ul',
                items: [
                    'Vender una máquina con bono alto para comprar otra con más poder y menos bono, y acabar con menos poder total.',
                    'Olvidar que la máquina vendida formaba parte de un set y perder el bono del conjunto.',
                    'Comparar intercambios por el precio total, y no por el costo de cada EH/s ganado.',
                    'Pasar el techo de la liga sin comprobar si la liga siguiente paga más.',
                ],
            },
            { type: 'links', items: [{ label: 'Abrir la Calculadora de Eficiencia', to: '/efficiency' }] },
        ],
    },
    {
        slug: 'ligas-do-rollercoin',
        path: '/guias/ligas-do-rollercoin',
        date: '2026-12-13',
        title: 'Ligas de RollerCoin: techos de poder, recompensas y cuándo subir | RK FOX',
        description:
            'Cómo funcionan las ligas de RollerCoin: divisiones por poder, techos de cada liga, reparto de las recompensas y por qué subir de liga puede disminuir tu farm.',
        heading: 'Ligas de RollerCoin: techos, recompensas y cuándo vale la pena subir',
        summary: 'Divisiones por poder, el techo de cada una y por qué subir de liga no siempre aumenta la ganancia.',
        blocks: [
            {
                type: 'p',
                text: 'En RollerCoin, los jugadores se separan en ligas según su poder total. Cada liga tiene su propia minería: sus propias monedas, su propio poder de red y sus propias recompensas. Entender en qué liga estás, y cuánto te falta para su techo, cambia la forma de planificar compras e intercambios.',
            },
            { type: 'h2', text: 'Las ligas y las divisiones' },
            {
                type: 'p',
                text: 'Hay siete ligas, de la más baja a la más alta: Bronze, Silver, Gold, Platinum, Diamond, Titan y Emerald, cada una con tres divisiones (I, II y III). Por encima de Emerald está Legend. Cada división tiene un techo de poder: al pasarlo, subes a la división siguiente.',
            },
            { type: 'h2', text: 'Techos de poder de cada división' },
            { type: 'p', text: 'Estos son los techos que RK FOX usa hoy en el Organizador de Sala. Los números usan coma decimal: 24,999 PH/s es casi 25 PH/s.' },
            { type: 'ul', items: leagueCapLines('es') },
            {
                type: 'p',
                text: 'RollerCoin puede cambiar estos límites. Si el número del juego es diferente, vale el del juego, y la tabla de aquí se actualizará.',
            },
            { type: 'h2', text: 'Cómo se reparten las recompensas' },
            {
                type: 'p',
                text: 'Cada moneda tiene bloques con una recompensa fija. Dentro de una liga, esa recompensa se reparte entre los jugadores de esa liga que están minando la moneda, en proporción al poder de cada uno. La Calculadora de Farm hace exactamente esta cuenta: busca el poder de la red, la recompensa y la duración del bloque de tu liga y calcula tu parte.',
            },
            {
                type: 'p',
                text: 'Las monedas también cambian con la liga. En la lista que usa hoy la calculadora, Bronze 1 tiene pocas monedas y cada división superior libera algunas más. A partir de Diamond la lista cambia, y el RLT deja de aparecer.',
            },
            { type: 'h2', text: 'Subir de liga puede disminuir tu ganancia' },
            DESTAQUE_LIGA,
            {
                type: 'p',
                text: 'Quien acaba de subir queda en la base de la nueva liga, con poco poder frente a los demás jugadores de ella. Quien está justo por debajo del techo queda en la cima de la liga anterior, entre jugadores más débiles. Según la red y la recompensa de cada liga, la cima de la liga de abajo puede rendir más que la base de la liga de arriba. En la práctica, muchos jugadores mantienen el poder un poco por debajo del techo hasta tener poder suficiente para llegar fuertes a la liga siguiente.',
            },
            {
                type: 'p',
                text: 'Ejemplo con números inventados: en una moneda en la que la red de Gold 3 suma 1.000 EH/s y la de Platinum 1 suma 4.000 EH/s, con la misma recompensa por bloque, quien tiene 19,9 EH/s en Gold 3 se queda con cerca del 2% de cada bloque. Con 20,5 EH/s en Platinum 1, la parte cae a cerca del 0,5%.',
            },
            { type: 'h2', text: 'Cómo usar las herramientas para decidir' },
            {
                type: 'ol',
                items: [
                    'Ejecuta la Calculadora de Farm con tu perfil para ver cuánto ganas hoy en tu liga.',
                    'Ejecuta la misma calculadora con el perfil público de un jugador que está en la base de la liga siguiente, para ver las monedas y la red de allí.',
                    'Compara la ganancia por día en las monedas que sueles minar.',
                    'Si la liga de arriba todavía no compensa, usa el techo de liga del Organizador de Sala para montar la mejor sala sin pasar del límite.',
                    'Antes de cada intercambio, comprueba en la Calculadora de Eficiencia si el poder ganado vale el costo.',
                ],
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir la Calculadora de Farm', to: '/farm' },
                    { label: 'Abrir el Organizador de Sala', to: '/organizer' },
                    { label: 'Abrir la Calculadora de Eficiencia', to: '/efficiency' },
                ],
            },
            {
                type: 'faq',
                items: [
                    {
                        q: '¿Cuánto tiempo después de pasar el techo cambio de liga?',
                        a: 'Eso depende de las reglas de RollerCoin, que pueden cambiar. Comprueba en el propio juego cuándo se actualiza tu liga.',
                    },
                    {
                        q: 'Si mi poder baja, ¿vuelvo a la liga de abajo?',
                        a: 'La liga sigue al poder total, así que una caída grande puede llevarte de vuelta. Comprueba en el juego cómo y cuándo ocurre esto.',
                    },
                    {
                        q: '¿Por qué el Organizador de Sala sugiere un techo?',
                        a: 'Cuando cargas el perfil, el Organizador lee tu liga y sugiere su techo. Así la optimización monta la mejor sala sin pasar del límite, para que no subas de liga sin querer.',
                    },
                ],
            },
        ],
    },
    {
        slug: 'qual-minerador-tirar-da-sala',
        path: '/guias/qual-minerador-tirar-da-sala',
        date: '2026-12-13',
        title: 'Qué minero quitar de la sala cuando está llena | RK FOX',
        description:
            'Cómo elegir qué minero quitar de tu sala en RollerCoin: impacto en el poder total, sets, máquinas repetidas y negociabilidad.',
        heading: 'Qué minero quitar de la sala cuando está llena',
        summary: 'Impacto en el poder total, sets, repetidos y negociabilidad: qué mirar antes de quitar una máquina.',
        blocks: [
            {
                type: 'p',
                text: 'Con la sala llena, cada minero nuevo exige quitar otro. La elección equivocada puede costar más poder del que la máquina nueva añade. Estos son los puntos que conviene mirar antes de decidir.',
            },
            { type: 'h2', text: '1. El impacto en el poder total' },
            {
                type: 'p',
                text: 'Para cada máquina, pregúntate cuánto poder total perdería la cuenta sin ella. Ese impacto junta el poder de la máquina y el bono que da a toda la sala. La candidata ideal para salir es la de menor impacto.',
            },
            { type: 'h2', text: '2. Sets completos' },
            {
                type: 'p',
                text: 'Si la máquina forma parte de un set completo, quitarla rompe el conjunto y se lleva con ella el bono de set. Una pieza débil de un set puede tener un impacto mucho mayor de lo que parece.',
            },
            { type: 'h2', text: '3. Repetidos y negociabilidad' },
            {
                type: 'p',
                text: 'Las máquinas que se pueden vender en el marketplace se convierten en RLT cuando salen. Las que no se pueden solo sirven para quedarse en la sala, ir al inventario o usarse en eventos de quema. A la hora de abrir espacio, considera ese destino: quitar una máquina negociable y venderla puede pagar parte del intercambio.',
            },
            { type: 'h2', text: '4. Tamaño' },
            {
                type: 'p',
                text: 'Los mineros de 2 celdas ocupan el espacio de dos de 1 celda. Compara el impacto por celda ocupada cuando el intercambio involucra tamaños diferentes.',
            },
            { type: 'h2', text: 'Cómo hacerlo rápido' },
            {
                type: 'p',
                text: 'El Planificador de Salas calcula el impacto de cada máquina de tu sala, teniendo ya en cuenta bono y sets, y muestra las 10 de menor impacto. El Organizador de Sala permite probar el montaje completo, con el inventario, antes de tocar la cuenta.',
            },
            {
                type: 'links',
                items: [
                    { label: 'Abrir el Planificador de Salas', to: '/whale' },
                    { label: 'Abrir el Organizador de Sala', to: '/organizer' },
                ],
            },
        ],
    },
];

export const newsIndex = {
    path: '/novidades',
    title: 'Novedades de RollerCoin explicadas | RK FOX',
    description: 'Las novedades del blog oficial de RollerCoin explicadas en español, con lo que cambia para el jugador.',
    heading: 'Novedades de RollerCoin',
    blocks: [
        {
            type: 'p',
            text: 'Resúmenes en español de las novedades publicadas en el blog oficial de RollerCoin, con lo que significa cada cambio en la práctica. Cada texto incluye el enlace de la publicación original.',
        },
    ],
};

export const notFound = {
    path: '/404',
    title: 'Página no encontrada | RK FOX',
    description: home.description,
    heading: 'Página no encontrada',
    blocks: [
        { type: 'p', text: 'La dirección que abriste no existe o cambió de lugar.' },
        { type: 'links', items: [{ label: 'Volver al inicio', to: '/' }, { label: 'Ver las guías', to: '/guias' }] },
    ],
};

// ---------------------------------------------------------------------------
// Vitrina de hámsteres (los datos de cada hámster están en content/hamsters.json)
// ---------------------------------------------------------------------------
export const hamstersIndex = {
    path: '/hamsters',
    title: 'Vitrina de Hámsteres de RollerCoin: atributos, habilidades y sets | RK FOX',
    description:
        'Todos los hámsteres de expedición de RollerCoin en español: Vida, Fuerza y Suerte, habilidades explicadas, Habilidad Suprema, Constructor de Habilidades y sets.',
    heading: 'Vitrina de Hámsteres de RollerCoin',
};

export const hamsterMeta = (h) => ({
    path: `/hamsters/${h.slug}`,
    title: `${h.nome}: atributos, habilidades y set | Hámsteres RollerCoin | RK FOX`,
    description: `${h.nome}, hámster de ${h.geracao}.ª generación de RollerCoin. Vida ${h.vida}, Fuerza ${h.forca}, Suerte ${h.sorte}. ${h.resumo}`.slice(0, 300),
});

// Título y descripción de una novedad y de la página del Pase de Evento.
export const newsPostMeta = (n) => ({ title: `${n.title} | RK FOX`, description: n.description });
export const eventMeta = { title: 'Pase de Evento | RK FOX', description: home.description, heading: 'Pase de Evento' };
