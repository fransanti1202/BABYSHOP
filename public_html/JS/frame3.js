/* =====================================================================
   FRAME3.JS - BabyShop
   Multimedia: horario en vivo, cupones y costo de envío.
   ===================================================================== */

/* =====================================================
   CONSTANTES
   ===================================================== */

const FIN_CUPON = new Date(2026, 11, 10, 23, 59);
const ENVIO_GRATIS_HUNTER = 250;

const HORARIO = [
    ["Domingo", 10, 14, 2],
    ["Lunes", 9, 20, 0],
    ["Martes", 9, 20, 0],
    ["Miércoles", 9, 20, 0],
    ["Jueves", 9, 20, 0],
    ["Viernes", 9, 20, 0],
    ["Sábado", 9, 18, 1]
];


/* =====================================================
   ABIERTO O CERRADO
   ===================================================== */

function mostrarEstadoTienda() {
    const ahora = new Date();
    const hoy = HORARIO[ahora.getDay()];
    const hora = ahora.getHours() + ahora.getMinutes() / 60;
    const estado = document.getElementById("estado-tienda");
    const filas = document.getElementById("tabla-horario").children[0].children;

    for (const fila of filas) {
        fila.classList.remove("hoy");
    }
    filas[hoy[3]].classList.add("hoy");

    if (hora >= hoy[1] && hora < hoy[2]) {
        const faltan = hoy[2] - hora;
        estado.textContent = "🟢 Abierto ahora · cierra a las " + hoy[2] + ":00";
        estado.className = "estado-tienda abierto";
        if (faltan <= 1) {
            estado.textContent = "🟡 Cierra pronto · a las " + hoy[2] + ":00";
            estado.className = "estado-tienda pronto";
        }
    } else if (hora < hoy[1]) {
        estado.textContent = "🔴 Cerrado · hoy abre a las " + hoy[1] + ":00";
        estado.className = "estado-tienda cerrado";
    } else {
        const manana = HORARIO[(ahora.getDay() + 1) % 7];
        estado.textContent = "🔴 Cerrado · abre el " + manana[0].toLowerCase() + " a las " + manana[1] + ":00";
        estado.className = "estado-tienda cerrado";
    }
}


/* =====================================================
   CUPONES
   ===================================================== */

function mostrarCuentaRegresiva() {
    const salida = document.getElementById("cuenta-regresiva");
    const diferencia = FIN_CUPON - new Date();

    if (diferencia <= 0) {
        salida.textContent = "El cupón AREQUIPEÑO ya terminó.";
        return;
    }

    const dias = Math.floor(diferencia / 86400000);
    const horas = Math.floor((diferencia % 86400000) / 3600000);
    salida.innerHTML = "⏳ AREQUIPEÑO vence en <b>" + dias + " días y " + horas + " horas</b>";
}

function copiarCupon(boton) {
    const codigo = boton.getAttribute("data-cupon");

    function confirmar() {
        boton.textContent = "¡Copiado!";
        boton.classList.add("copiado");
        setTimeout(function () {
            boton.textContent = "Copiar";
            boton.classList.remove("copiado");
        }, 1500);
    }

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(codigo).then(confirmar).catch(function () {
            prompt("Copia el cupón:", codigo);
        });
    } else {
        prompt("Copia el cupón:", codigo);
    }
}


/* =====================================================
   COSTO DE ENVÍO
   ===================================================== */

function costoPorDistrito(distrito) {
    switch (distrito) {
        case "hunter":
            return 10;
        case "cercado":
        case "cayma":
        case "yanahuara":
            return 15;
        case "paucarpata":
        case "cerro":
            return 18;
        default:
            return 25;
    }
}

function calcularEnvio(evento) {
    evento.preventDefault();
    const distrito = document.getElementById("distrito-frame").value;
    const monto = parseFloat(document.getElementById("monto-frame").value);
    const salida = document.getElementById("resultado-envio-frame");

    if (isNaN(monto) || monto <= 0) {
        salida.textContent = "Escribe el monto de tu compra.";
        salida.className = "resultado-envio-frame error";
        return;
    }

    salida.className = "resultado-envio-frame";
    if (distrito === "hunter" && monto >= ENVIO_GRATIS_HUNTER) {
        salida.innerHTML = "🎉 Envío <b>gratis</b>";
    } else {
        const costo = costoPorDistrito(distrito);
        let texto = "Envío: <b>S/ " + costo.toFixed(2) + "</b> · Total: <b>S/ " + (monto + costo).toFixed(2) + "</b>";
        if (distrito === "hunter") {
            texto += "<br>Te faltan S/ " + (ENVIO_GRATIS_HUNTER - monto).toFixed(2) + " para envío gratis.";
        }
        salida.innerHTML = texto;
    }
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    mostrarEstadoTienda();
    mostrarCuentaRegresiva();
    setInterval(mostrarEstadoTienda, 60000);
    setInterval(mostrarCuentaRegresiva, 60000);

    document.querySelectorAll("#lista-cupones button").forEach(function (boton) {
        boton.addEventListener("click", function () {
            copiarCupon(boton);
        });
    });
    document.getElementById("form-envio-frame").addEventListener("submit", calcularEnvio);
});
