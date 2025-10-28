function manejarClickAgregarPaso() {

    const indice = tareaEditarVM.pasos().findIndex(p => p.esNuevo());

    if (indice !== -1) {
        return;
    }

    tareaEditarVM.pasos.push(new pasoViewModel({ modoEdicion: true, realizado: false }));
    $("[name=txtPasoDescripcion]:visible").focus();
}

function manejarClickCancelarPaso(paso) {
    if (paso.esNuevo()) {
        tareaEditarVM.pasos.pop();
    } else {
        paso.modoEdicion(false);
        paso.descripcion(paso.descripcionAnterior);
    }
}
async function manejarClickSalvarPaso(paso) {
    paso.modoEdicion(false);
    const esNuevo = paso.esNuevo();
    const tareaId = tareaEditarVM.id;
    const data = obtenerCuerpoPeticionPaso(paso);

    const descripcion = paso.descripcion();

    if (!descripcion) {
        paso.descripcion(paso.descripcionAnterior);
        if (esNuevo) {
            tareaEditarVM.pasos.pop();
        }
        return;
    }

    if (esNuevo) {
        await insertarPaso(paso, data, tareaId);
    } else {
        actualizarPaso(data, paso.id());
    }
}

async function insertarPaso(paso, data, tareaId) {
    const respuesta = await fetch(`${urlPasos}/${tareaId}`, {
        body: data,
        method: "POST",
        headers: {
            'Content-Type':'application/json'
        }
    });
    if (respuesta.ok) {
        const json = await respuesta.json();
        paso.id(json.id);

        const tarea = obtenerTareaEnEdicion();
        tarea.pasosTotal(tarea.pasosTotal() + 1);

        if (paso.realizado()) {
            tarea.pasosRealizados(tarea.pasosRealizados() + 1);
        }

    } else {
        manejarErrorApi(respuesta)
    }
}

function obtenerCuerpoPeticionPaso(paso) {
    return JSON.stringify({
        descripcion: paso.descripcion(),
        realizado: paso.realizado()
    });
}

function manejarClickDescripcionPaso(paso) {
    paso.modoEdicion(true);
    paso.descripcionAnterior = paso.descripcion();
    $("[name=txtPasoDescripcion]:visible").focus();
}

async function actualizarPaso(data, id) {
    const respuesta = await fetch(`${urlPasos}/${id}`, {
        body: data,
        method: "PUT",
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (!respuesta.ok) {
        manejarErrorApi(respuesta);
    }
}

function manejarClickCheckboxPaso(paso) {
    if (paso.esNuevo()) {
        return true;
    }
    const data = obtenerCuerpoPeticionPaso(paso);
    actualizarPaso(data, paso.id());

    const tarea = obtenerTareaEnEdicion();
    let pasosRealizadosActual = tarea.pasosRealizados();
    if (paso.realizado()) {
        pasosRealizadosActual++;
    } else {
        pasosRealizadosActual--;
    }

    tarea.pasosRealizados(pasosRealizadosActual);

    return true;
}

function manejarClickBorrarPaso(paso) {
    modalEditarBootstrap.hide();
    confirmarAccion({
        callBackAceptar: () => {
            BorrarPaso(paso);
            modalEditarBootstrap.show();
        },
        callBackCancelar: () => {
            modalEditarBootstrap.show();
        },
        titulo:'¿Desea borrar este paso?'
    });
}

async function BorrarPaso(paso) {
    const respuesta = await fetch(`${urlPasos}/${paso.id()}`,
        { method: 'DELETE' });

    if (!respuesta.ok) {
        manejarErrorApi(respuesta);
        return;
    }
    tareaEditarVM.pasos.remove(function (item) { return item.id() == paso.id() });

    const tarea = obtenerTareaEnEdicion();
    tarea.pasosTotal(tarea.pasosTotal() - 1);

    if (paso.realizado()) {
        tarea.pasosRealizados(tarea.pasosRealizados() - 1);
    }
}

async function actualizarOrdenPasos() {
    const ids = obtenerIdsPasos();
    await enviarIdsPasosAlBackend(ids);
    const arregloOrganizado = tareaEditarVM.pasos.sorted(function (a, b) {
        return ids.indexOf(a.id().ToString()) - ids.indexOf(b.id().ToString());
    });

    tareaEditarVM.pasos(arregloOrganizado);
}
function obtenerIdsPasos() {
    const ids = $("[name=chbPaso]").map(function () {
        return $(this).attr('data-id')
    }).get();
    return ids;
}
async function enviarIdsPasosAlBackend(ids) {
    var data = JSON.stringify(ids);
    await fetch(`${urlPasos}/ordenar/${tareaEditarVM.id}`, {
        method: 'POST',
        body: data,
        headers: {
            'Content-Type':'application/json'
        }
    })
}

$(function () {
    $("#reordenable-pasos").sortable({
        axis: 'y',
        stop: async function () {
            await actualizarOrdenPasos();
        }
    })
})