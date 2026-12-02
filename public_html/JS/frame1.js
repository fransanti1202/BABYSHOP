/* =====================================================================
   FRAME1.JS - BabyShop
   Encabezado de multimedia: contador del carrito.
   ===================================================================== */

/* =====================================================
   CONSTANTES
   ===================================================== */

const CLAVE_CARRITO = "babyshop_carrito";


/* =====================================================
   CONTADOR DEL CARRITO
   ===================================================== */

function contarProductosCarrito() {
    let carrito = null;
    try {
        carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
    } catch (error) {
        carrito = null;
    }
    let total = 0;
    if (Array.isArray(carrito)) {
        carrito.forEach(function (producto) {
            total += producto.cantidad;
        });
    }
    return total;
}

function actualizarContador() {
    const contador = document.getElementById("contador-frame");
    const total = contarProductosCarrito();
    contador.textContent = total;
    if (total > 0) {
        contador.classList.add("con-productos");
    } else {
        contador.classList.remove("con-productos");
    }
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    actualizarContador();
    window.addEventListener("storage", actualizarContador);
});
