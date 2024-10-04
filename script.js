/*
    Script params
*/
/**
 * @var HTMLelement
 */
const btnEnviarDatos = document.getElementById('submitDate');
/**
 * @var HTMLelement - Contenedor donde se mostrarán los datos
 */
const contenedor_datos = document.getElementById('datosContainer');
/**
 * @var string begin_date - Fecha de inicio del filtro, tiene valor por defecto 
 */
let begin_date = '2024-05-01';
/**
 * @var string end_date - Fecha de fin del filtro, tiene valor por defecto.
 */
let end_date = '2024-05-02';
/**
 * @var string api_key - Private API key
 * @todo {Añadir seguridad.}
 */
const api_key = 'gwB3RRCeGQ6MseYjBMLR6hviPp8mbW5kHIk3oiHT';

// Añadir funcionalidad al botón de buscar fechas
btnEnviarDatos.addEventListener('click', btnEnviarDatosAction);

/**
 * @function
 * Hace una consulta a la API con los parámetros específicados y los muestra por consola.
 * @todo {Ponerle un nombre adecuado}
 */
function test() {
    /**
     * @var string api_url - URL to connect
     * @todo {La carga es lenta, ver los parámetros startDate y endDate, 05-01 hasta 05-31 tarda mucho en cargar}
     */
    const api_url = `https://api.nasa.gov/DONKI/CME?startDate=${begin_date}&endDate=${end_date}&api_key=${api_key}`;
    console.clear(); // TODO: Borrar esto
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
        // TODO: Alguien que manipule el array y formatee los datos.
        // dato es object
        for (let dato of datos) {
            console.info(dato);
        }
    })
    .catch(error => {
      console.error('Error:', error);
    })
    .finally(() => {
        // Ocultar el loader cuando la consulta finalice (con éxito o error)
        loader.style.display = 'none';
        console.info('Finally');
    });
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
        begin_date = document.getElementById('beginDate').value ?? begin_date;
        end_date = document.getElementById('endDate').value ?? end_date;
        console.log(`Buscando datos... Inicio: ${begin_date} Fin: ${end_date}`);

        // Mostrar el loader
        loader.style.display = 'block';

        test(); // TODO: Cambiarle el nombre a la función
    }
}

function cumplimentarTabla() {

}

/**
 * @function
 * 
 */
function limpiarListado() {
    contenedor_datos.innerHTML = null;
}