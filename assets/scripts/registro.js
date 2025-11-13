let btnAdd
let arregloPersonas = []
let currentEditId = null // Modo Crear/Agregar personas por defecto

const modal = document.querySelector('#modal-formulario')

// Función para escuchar al evento submit del botón del formulario
function init(evt){
    let form = document.querySelector('#form-persona')
    form.addEventListener('submit', save)

    document.querySelector('#btn-abrir-modal').addEventListener('click', () => {
        currentEditId = null // Modo Crear
        document.querySelector('#form-persona').reset()
        abrirModal()
    })

    document.querySelector('#btn-cerrar-modal').addEventListener('click', () => {
        cerrarModal()
    })
}

// Funciones para abrir y cerrar el modal
function abrirModal() {
    modal.classList.remove('oculto')
}

function cerrarModal() {
    modal.classList.add('oculto')
}

// Funciones para mostrar y ocultar el mensaje de carga
function mostrarLoader() {
    const loader = document.querySelector('#loader')
    loader.classList.remove('oculto')
}

function ocultarLoader() {
    const loader = document.querySelector('#loader')
    loader.classList.add('oculto')
}

// Método Guardar para Create y Update
async function save(evt) {
    evt.preventDefault()
    let bandera = true

    let sexoSeleccionado = document.querySelector('input[name=sexo]:checked')

    let persona = {
        nombre: document.querySelector('#a1').value,
        apellido: document.querySelector('#a2').value,
        sexo: sexoSeleccionado ? sexoSeleccionado.value : null,
        fh_nac: document.querySelector('#a3').value,
        id_rol: document.querySelector('#a4').value
    }

    // Validacion
    if (persona.nombre == '' || persona.apellido == '' || persona.sexo == null || persona.fh_nac == '' || persona.id_rol == '') {
        bandera = false
    }

    if (!bandera) {
        alert('Error: Favor de llenar todos los campos :)')
        return
    }

    mostrarLoader()

    // Modo Create (POST)
    if (currentEditId == null) {
        try {
            let request = await fetch(`https://fi.jcaguilar.dev/v1/escuela/persona/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json' // Tipo MIME
                },
                body: JSON.stringify(persona)
            })

            let response = await request.json()

            if (request.status == 200) {
                await read()
                ocultarLoader()
                cerrarModal()
                alert('Persona registrada con éxito')
            } else if (request.status == 400) {
                ocultarLoader()
                cerrarModal()
                console.error('Error del API (400): ', response)
                alert('No se pudo crear. Solicitud errónea: ' + (response.message || 'Error desconocido'))
            } else {
                ocultarLoader()
                cerrarModal()
                console.error(`Error del API (${request.status})`, response)
                alert(`No se pudo crear (Error ${request.status}): ` + (response.message || 'Error desconocido'))
            }
        } catch (err) {
            ocultarLoader()
            cerrarModal()
            console.error('Error en fetch: ', err)
            alert('Ocurrió un error de red, intenta de nuevo')
        }
    } else { // Modo Update (PATCH)
        persona.id_persona = currentEditId
        try {
            let request = await fetch(`https://fi.jcaguilar.dev/v1/escuela/persona/`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json' // Tipo MIME
                },
                body: JSON.stringify(persona)
            })

            let response = await request.json()

            if (request.status == 200) {
                await read()
                ocultarLoader()
                cerrarModal()
                alert('Persona actualizada con éxito')
            } else if (request.status == 400) {
                ocultarLoader()
                cerrarModal()
                console.error('Error del API (400): ', response)
                alert('No se pudo actualizar. Solicitud errónea: ' + (response.message || 'Error desconocido'))
            } else {
                ocultarLoader()
                cerrarModal()
                console.error(`Error del API (${request.status})`, response)
                alert(`No se pudo actualizar (Error ${request.status}): ` + (response.message || 'Error desconocido'))
            }
        } catch (err) {
            ocultarLoader()
            cerrarModal()
            console.error('Error en fetch: ', err)
            alert('Ocurrió un error de red, intenta de nuevo')
        }
    }
}

// Función para imprimir las personas en la tabla
function printPersonas(){
    let table = document.querySelector('table tbody')
    table.innerHTML = ''
    // for of -> arreglos
    // for in -> objetos
    for (let persona of arregloPersonas){
        let id_persona = persona.id
        let nombre = persona.nombre
        let apellido = persona.apellido
        let sexo = persona.sexo
        let fh_nac = persona.fh_nac
        let id_rol = persona.rol

        table.innerHTML += `
        <tr>
            <td>${id_persona}</td>
            <td>${nombre}</td>
            <td>${apellido}</td>
            <td>${sexo}</td>
            <td>${fh_nac}</td>
            <td>${id_rol}</td>
            <td> <button onclick="editPersona(${id_persona})">Editar</button> </td>
            <td> <button onclick="deletePersona(${id_persona})">Borrar</button> </td>
        </tr>
        `
    }
}

// Método Update
function editPersona(id_persona) {
    currentEditId = id_persona // Se cambia al Modo Editar
    let persona = arregloPersonas.find(p => p.id == id_persona)

    if (!persona) {
        alert('Error: No se encontraron los datos de esa persona')
        return
    }

    document.querySelector('#a1').value = persona.nombre
    document.querySelector('#a2').value = persona.apellido
    document.querySelector(`input[name=sexo][value="${persona.sexo.toLowerCase()}"]`).checked = true // toLowerCase debido a que algunos registros tienen el sexo con mayúsculas
    document.querySelector('#a3').value = persona.fh_nac

    let rolId

    switch (persona.rol.toLowerCase()) {
        case 'estudiante':
            rolId = '1'
            break
        case 'profesor':
            rolId = '2'
            break
        case 'administrativo':
            rolId = '3'
            break
        case 'directivo':
            rolId = '4'
            break
        default:
            rolId = null
    }

    document.querySelector('#a4').value = rolId

    abrirModal()
}

// Método Delete (DELETE)
async function deletePersona(id_persona) {
    // Confirmación de borrado :v
    let confirmacion = window.confirm('¿Estás segur@ de que deseas borrar este registro?')

    if (!confirmacion) {
        return
    }

    mostrarLoader()

    try {
        let personaBorrar = {
            id_persona: id_persona
        }

        let request = await fetch(`https://fi.jcaguilar.dev/v1/escuela/persona/`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(personaBorrar)
        })

        let response = await request.json()

        if (request.status == 200) {
            await read()
            ocultarLoader()
            alert('Persona borrada con éxito')
        } else if (request.status == 400) {
            ocultarLoader()
            console.error('Error del API (400): ', response)
            alert('No se pudo borrar. Solicitud errónea: ' + (response.message || 'Error desconocido'))
        } else {
            ocultarLoader()
            console.error(`Error del API (${request.status})`, response)
            alert(`No se pudo borrar (Error ${request.status}): ` + (response.message || 'Error desconocido'))
        }
    } catch (err) {
        ocultarLoader()
        console.error('Error en fetch: ', err)
        alert('Ocurrió un error de red, intenta de nuevo')
    }
}

// Método Read (GET)
async function read() {
    mostrarLoader()
    try {
        let request = await fetch(`https://fi.jcaguilar.dev/v1/escuela/persona/`)
        let response = await request.json()
        arregloPersonas = response
        printPersonas()
    } catch (err) {
        console.error(err)
        ocultarLoader()
        alert('Error al cargar los datos')
    } finally {
        ocultarLoader()
    }
}

window.addEventListener('load', init)
window.addEventListener('load', read)