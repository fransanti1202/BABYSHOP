/* =====================================================================
   FRAME2.JS - BabyShop
   Multimedia: controles del video y productos del video.
   ===================================================================== */

/* =====================================================
   CONSTANTES
   ===================================================== */

const CLAVE_CARRITO = "babyshop_carrito";

const PRODUCTOS_VIDEO = [
    ["BS-001", "Coche Paseo Zuri 360°", "INFANTI", "../IMG/PRODUCTOS/COCHES/CIR.jpg", 659.40, 1099.00],
    ["BS-002", "Coches Travel System F80", "INFANTI", "../IMG/PRODUCTOS/COCHES/CIGB.jpg", 1189.30, 1699.00],
    ["BS-003", "Coche Bastón Pipa", "INFANTI", "../IMG/PRODUCTOS/COCHES/CIF.jpg", 399.00, 399.00],
    ["BS-004", "Coche Paseo Nino", "INFANTI", "../IMG/PRODUCTOS/COCHES/CIG.jpg", 404.10, 449.00]
];

const COL_CODIGO = 0;
const COL_NOMBRE = 1;
const COL_MARCA = 2;
const COL_IMAGEN = 3;
const COL_PRECIO = 4;
const COL_ANTES = 5;


/* =====================================================
   FUNCIONES DE APOYO
   ===================================================== */

function formatearSoles(numero) {
    return "S/ " + numero.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function leerCarrito() {
    try {
        const carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
        return Array.isArray(carrito) ? carrito : [];
    } catch (error) {
        return [];
    }
}


/* =====================================================
   CONTROLES DEL VIDEO
   ===================================================== */

function alternarReproduccion() {
    const video = document.getElementById("video-frame");
    if (video.paused) {
        video.play();
    } else {
        video.pause();
    }
}

function actualizarBotonReproducir() {
    const video = document.getElementById("video-frame");
    document.getElementById("btn-reproducir").textContent = video.paused ? "▶ Reproducir" : "⏸ Pausa";
}

function alternarSonido() {
    const video = document.getElementById("video-frame");
    video.muted = !video.muted;
    document.getElementById("btn-silencio").textContent = video.muted ? "🔇 Silencio" : "🔊 Sonido";
}

/* =====================================================
   PRODUCTOS DEL VIDEO
   ===================================================== */

function agregarAlCarrito(fila, boton) {
    const carrito = leerCarrito();
    let encontrado = false;

    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].nombre === fila[COL_NOMBRE]) {
            carrito[i].cantidad++;
            encontrado = true;
        }
    }

    if (!encontrado) {
        carrito.push({
            nombre: fila[COL_NOMBRE],
            marca: fila[COL_MARCA],
            imagen: fila[COL_IMAGEN],
            precio: fila[COL_PRECIO],
            precioAntes: fila[COL_ANTES],
            cantidad: 1
        });
    }

    try {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch (error) {
        alert("No se pudo guardar el producto en el carrito.");
        return;
    }


    boton.textContent = "✓ AGREGADO";
    boton.classList.add("agregado");
    setTimeout(function () {
        boton.textContent = "AGREGAR AL CARRITO";
        boton.classList.remove("agregado");
    }, 1500);
}

function dibujarProductos() {
    const contenedor = document.getElementById("mini-productos");

    PRODUCTOS_VIDEO.forEach(function (fila) {
        const descuento = Math.round((1 - fila[COL_PRECIO] / fila[COL_ANTES]) * 100);
        const tarjeta = document.createElement("div");
        tarjeta.className = "mini-card";

        let html = "";
        if (descuento > 0) {
            html += "<span class='dcto'>-" + descuento + "%</span>";
        }
        html += "<img src='" + fila[COL_IMAGEN] + "' alt='" + fila[COL_NOMBRE] + "'>" +
            "<b>" + fila[COL_NOMBRE] + "</b>";
        if (descuento > 0) {
            html += "<strike>" + formatearSoles(fila[COL_ANTES]) + "</strike>";
        }
        html += "<span class='precio'>" + formatearSoles(fila[COL_PRECIO]) + "</span>" +
            "<button type='button' class='btn-mini'>AGREGAR AL CARRITO</button>" +
            "<a href='../HTML/producto.html?codigo=" + fila[COL_CODIGO] + "' target='_top' class='ver-detalle'>Ver detalle</a>";
        tarjeta.innerHTML = html;

        const boton = tarjeta.querySelector(".btn-mini");
        boton.addEventListener("click", function () {
            agregarAlCarrito(fila, boton);
        });
        contenedor.appendChild(tarjeta);
    });
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    const video = document.getElementById("video-frame");
    dibujarProductos();

    document.getElementById("btn-reproducir").addEventListener("click", alternarReproduccion);
    document.getElementById("btn-silencio").addEventListener("click", alternarSonido);
    video.addEventListener("play", actualizarBotonReproducir);
    video.addEventListener("pause", actualizarBotonReproducir);
});
