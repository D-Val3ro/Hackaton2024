/**
 * @var HTMLelement
 */
const btnEnviarDatos = document.getElementById('submitDate');
let begin_date = '2024-05-01';
let end_date = '2024-05-02';
/**
 * @var string api_key - Private API key
 */
const api_key = 'gwB3RRCeGQ6MseYjBMLR6hviPp8mbW5kHIk3oiHT';

btnEnviarDatos.addEventListener('click', e => {
    if (!begin_date || !end_date) {
        alert('Debe introducir los rangos de fechas');
    } else {
        // Si por alguna razón no puede obtener los valores, que se quede con los predeterminados
        begin_date = document.getElementById('beginDate').value ?? begin_date;
        end_date = document.getElementById('endDate').value ?? end_date;
        console.info(`Buscando datos... Inicio: ${begin_date} Fin: ${end_date}`);
        test();
    }
});

function test() {
    /**
     * @var string api_url - URL to connect
     * @todo {La carga es lenta, ver los parámetros startDate y endDate, 05-01 hasta 05-31 tarda mucho en cargar}
     */
    const api_url = `https://api.nasa.gov/DONKI/CME?startDate=${begin_date}&endDate=${end_date}&api_key=${api_key}`;
    console.info(api_url);
    fetch(api_url)
    .then(response => {
        if (response.ok === false) {
            throw new Error('La conexión no es OK');
        }
        if (response.status !== 200) {
            throw new Error('Código https malo');
        }
        // Si no hay errores
        return response.json();
    })
    .then(datos => {
        // De los datos extraidos, hacer algo.
        for (let dato of datos) {
            console.info(dato);
        }
    })
    .catch(error => {
      console.error('Error:', error);
    })
    .finally(console.info('finally'));
}