/*
#   HTML ELEMENTS
*/
/**
 * @var HTMLelement
 */
const btnEnviarDatos = document.getElementById('submitDate');
/**
 * @var HTMLelement - Contenedor donde se mostrarán los datos
 */
const contenedor_datos = document.getElementById('datosContainer');
/*
#   VARIABLES
*/
/**
 * @var string begin_date - Fecha de inicio del filtro, tiene valor por defecto 
 */
let begin_date = '2024-05-01';
/**
 * @var string end_date - Fecha de fin del filtro, tiene valor por defecto.
 */
let end_date = '2024-05-01';
/**
 * @var bool
 */
let most_accurate_only = true;
/**
 * @var int
 */
let speed = 0;
/**
 * @var int
 */
let half_angle = 0;
let desplegableborr = document.getElementById('contenedorDesplegables');
/**
 * @var string
 */
let catalog = 'ALL';
/*
# AUX
*/
let query = 'tormenta';
let custom_datos = [];
/*
#   CONSTANTS
*/
/**
 * @var string api_key - Private API key
 */
const api_key = 'gwB3RRCeGQ6MseYjBMLR6hviPp8mbW5kHIk3oiHT';

// Añadir funcionalidad al botón de buscar fechas
btnEnviarDatos.addEventListener('click', btnEnviarDatosAction);

/**
 * @function
 * Hace una consulta a una API y muestra sus datos por consola
 */
function buscarDatos() {
    // Si la tabla tiene datos, los borramos
    /*if (comprobarTablaCargada()) {
        limpiarListado();
    }*/
    /**
     * @var string api_url - URL to connect
    */
   const api_url = seleccionarQuery();
   console.info(api_url);
   console.clear(); // TODO: Borrar esto
   // Mostrar el loader
   //loader.style.display = 'block';
   if (api_url) {
       fetch(api_url)
       .then(response => {
           // Begin validaciones
           if (!response) {
               throw new Error('Response no disponible');
           }
           if (response.ok === false) {
               throw new Error('La conexión no es OK');
           }
           if (response.status !== 200) {
               throw new Error(`Código https malo: ${response.status}`);
           }
           // End validaciones
           // Esto es un array de objects
           return response.json();
       })
       .then(datos => {
           // De los datos extraidos, hacer algo.
           //console.info(datos);
           for (let dato of datos) { // Tormenta
            let aux_valido = dato.cmeAnalyses.length > 0 ? dato.cmeAnalyses : false;
            if (aux_valido) {
                for (let analisis of aux_valido) { // Analisis
                    if (analisis.enlilList && analisis.enlilList.length > 0) {
                        let lils = analisis.enlilList;
                        for (let lil of lils) {
                            let impacts = lil.impactList && lil.impactList.length > 0 ? lil.impactList : false;
                            if (impacts) {
                                //console.info(impacts);
                                for (let impact of impacts) {
                                   // if (['Earth', 'Mars'].includes(impact.location)) {
                                        //console.log('Este impacto es de la tierra o marte');
                                        custom_datos.push(
                                            {[dato.activityID]: {
                                                isGlancingBlow: impact.isGlancingBlow,
                                                location: impact.location,
                                                arrivalTime: formatearFechas(impact.arrivalTime)
                                            }}
                                        );
                                   // }
                                }
                            }
                        }
                        
                    }
                }
            }
        }
        cargarDesplegable(custom_datos);
        //console.info(custom_datos);
       })
       .catch(error => {
         console.error('Error:', error);
       })
       .finally(() => {
           // Ocultar el loader cuando la consulta finalice (con éxito o error)
        //   loader.style.display = 'none';
           console.info('Finally');
       });
   } else {
    // TODO: Qué hacemos en caso de fallo?
   }

}

function cargarDesplegable(resultados) {
    console.info(resultados);
    const desplegable = document.getElementById('resultadosFiltro');
    desplegable.innerHTML = ''; // Limpiar opciones existentes

    for (let resultado of resultados) {
        const activityID = Object.keys(resultado)[0]; // Obtener la clave dinámica
        const impactData = resultado[activityID]; // Acceder al objeto interno

        let opcion = document.createElement('option');
        opcion.value = activityID;
        opcion.innerHTML = `${impactData.arrivalTime} - ${impactData.location}`;
        desplegable.appendChild(opcion);
    }
    const botejemplo = document.getElementById('ejemplo').classList.remove('d-none');
    const deplegable = document.getElementById('contenedorDesplegables').classList.remove('d-none');
}

function seleccionarQuery() {
    let consulta = '';
    switch (query) {
        case 'tormenta':
        consulta = `https://api.nasa.gov/DONKI/CME?startDate=${begin_date}&endDate=${end_date}&api_key=${api_key}`;
        break;
        case 'analisis':
        consulta = `https://api.nasa.gov/DONKI/CMEAnalysis?startDate=${begin_date}&endDate=${end_date}&mostAccurateOnly=${most_accurate_only}&speed=${speed}&halfAngle=${speed}&catalog=${catalog}&api_key=${api_key}`;
        break;
        default:
            consulta = 0;
        break;
    }
    return consulta;
}

/**
 * @function
 * Se asigna al botón de buscar fechas.
 */
function btnEnviarDatosAction() {
    if (!begin_date || !end_date) {
        alert('¡Debe introducir los rangos de fechas!');
    } else {
        // Si por alguna razón no puede obtener los valores, que se quede con los predeterminados
        begin_date = document.getElementById('start-date').value ?? begin_date;
        end_date = document.getElementById('end-date').value ?? end_date;
        console.log(`Buscando datos... Inicio: ${begin_date} Fin: ${end_date}`);
        buscarDatos();
    }
}

/**
 * @function
 * 
 */
function limpiarListado() {
    contenedor_datos.innerHTML = null;
}

/**
 * @function
 * Comprueba si la tabla tiene algún elemento hijo
 * @returns bool - Devuelve true si tiene algún dato, false si está vacía.
 */
function comprobarTablaCargada() {
    return contenedor_datos.childElementCount > 0;
}

function formatearFechas(dateTimeString) {
    const date = new Date(dateTimeString);
    
    const year = date.getUTCFullYear();
    const month = (date.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = date.getUTCDate().toString().padStart(2, '0');
    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    const seconds = date.getUTCSeconds().toString().padStart(2, '0');
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }