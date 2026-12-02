/* =====================================================================
   CARRITO.JS - BabyShop
   Carrito: cantidades, cupones, totales y finalizar compra.
   ===================================================================== */


/* =====================================================
   CONSTANTES
   ===================================================== */

const RUTA_FUENTES = "../FUENTES/";
const CLAVE_CARRITO = "babyshop_carrito";
const CLAVE_USUARIO = "babyshop_usuario";
const MONTO_ENVIO_GRATIS = 250;
const ANCHO_MENU_COMPACTO = 1000;


/* =====================================================
   FUNCIONES DE APOYO
   ===================================================== */

function leerDato(clave, valorPorDefecto) {
    try {
        const texto = localStorage.getItem(clave);
        if (texto === null) {
            return valorPorDefecto;
        }
        return JSON.parse(texto);
    } catch (error) {
        return valorPorDefecto;
    }
}

function guardarDato(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
    } catch (error) {
        console.warn("No se pudo guardar en el navegador:", error);
    }
}

function formatearSoles(numero) {
    return "S/ " + numero.toLocaleString("es-PE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function leerCarrito() {
    return leerDato(CLAVE_CARRITO, null);
}

function contarProductos(carrito) {
    let total = 0;
    if (carrito === null) {
        return 0;
    }
    for (let i = 0; i < carrito.length; i++) {
        total += carrito[i].cantidad;
    }
    return total;
}


/* =====================================================
   TIPOGRAFÍA
   ===================================================== */

function cargarTipografia() {
    if (!("FontFace" in window)) {
        return;
    }
    const pesos = ["400", "700", "800"];
    const promesas = [];

    pesos.forEach(function (peso) {
        const fuente = new FontFace(
            "Nunito",
            "url(" + RUTA_FUENTES + "nunito-" + peso + ".woff2)",
            { weight: peso }
        );
        document.fonts.add(fuente);
        promesas.push(fuente.load());
    });

    Promise.all(promesas)
        .then(function () {
            document.body.classList.add("fuente-cargada");
        })
        .catch(function () {
            console.warn("No se pudo cargar la tipografía Nunito.");
        });
}


/* =====================================================
   MENÚ RESPONSIVO
   ===================================================== */

function esMenuCompacto() {
    return window.innerWidth <= ANCHO_MENU_COMPACTO;
}

function alternarMenu() {
    const barra = document.getElementById("header");
    const icono = document.getElementById("icono-menu");

    if (barra.classList.contains("responsive")) {
        barra.classList.remove("responsive");
        icono.innerHTML = "&#9776;";
        icono.setAttribute("aria-label", "Abrir menú");
        icono.setAttribute("aria-expanded", "false");
        cerrarSubmenus();
    } else {
        barra.classList.add("responsive");
        icono.innerHTML = "&#10005;";
        icono.setAttribute("aria-label", "Cerrar menú");
        icono.setAttribute("aria-expanded", "true");
    }
}

function cerrarSubmenus() {
    const abiertos = document.querySelectorAll(".nav-item.dropdown.abierto");
    abiertos.forEach(function (item) {
        item.classList.remove("abierto");
    });
}

function iniciarMenuResponsivo() {
    const barra = document.getElementById("header");
    const icono = document.getElementById("icono-menu");
    if (barra === null || icono === null) {
        return;
    }

    icono.addEventListener("keydown", function (evento) {
        if (evento.key === "Enter" || evento.key === " ") {
            evento.preventDefault();
            alternarMenu();
        }
    });

    const desplegables = document.querySelectorAll(".nav-item.dropdown");
    desplegables.forEach(function (item) {
        const enlace = item.firstElementChild;
        enlace.addEventListener("click", function (evento) {
            if (esMenuCompacto() && !item.classList.contains("abierto")) {
                evento.preventDefault();
                cerrarSubmenus();
                item.classList.add("abierto");
            }
        });
    });

    const opciones = document.querySelectorAll(".dropdown-item");
    opciones.forEach(function (opcion) {
        opcion.addEventListener("click", function () {
            const desplegable = opcion.closest(".nav-item.dropdown");
            desplegable.classList.add("recien-elegido");
            desplegable.addEventListener("mouseleave", function () {
                desplegable.classList.remove("recien-elegido");
            }, { once: true });
            opcion.blur();
            cerrarSubmenus();
            if (barra.classList.contains("responsive")) {
                alternarMenu();
            }
        });
    });

    window.addEventListener("hashchange", marcarPaginaActiva);

    document.addEventListener("click", function (evento) {
        if (barra.classList.contains("responsive") && !barra.contains(evento.target)) {
            alternarMenu();
        }
    });

    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape" && barra.classList.contains("responsive")) {
            alternarMenu();
        }
    });

    window.addEventListener("resize", function () {
        if (!esMenuCompacto() && barra.classList.contains("responsive")) {
            alternarMenu();
        }
    });
}


/* =====================================================
   PÁGINA ACTIVA EN EL MENÚ
   ===================================================== */

function obtenerPaginaActual() {
    const partes = window.location.pathname.split("/");
    let pagina = partes[partes.length - 1];
    if (pagina === "") {
        pagina = "index.html";
    }
    return decodeURIComponent(pagina);
}

function marcarPaginaActiva() {
    let paginaActual = obtenerPaginaActual();
    if (paginaActual === "producto.html") {
        paginaActual = "productos.html";
    }
    const seccionActual = window.location.hash;
    const lista = document.querySelector(".navbar-nav");
    if (lista === null) {
        return;
    }

    let porSeccion = null;
    let directo = null;
    let porSubmenu = null;

    let item = lista.firstElementChild;
    while (item !== null) {
        item.classList.remove("active");
        const enlace = item.firstElementChild;
        const destino = enlace.getAttribute("href").split("#")[0];
        const submenu = enlace.nextElementSibling;

        if (submenu === null) {
            if (destino === paginaActual && directo === null) {
                directo = item;
            }
        } else {
            for (const sub of submenu.children) {
                sub.classList.remove("actual");
                sub.removeAttribute("aria-current");
                const partes = sub.getAttribute("href").split("#");
                if (partes[0] === paginaActual) {
                    if (seccionActual !== "" && "#" + partes[1] === seccionActual) {
                        porSeccion = { item: item, sub: sub };
                    } else if (partes.length === 1 && porSubmenu === null) {
                        porSubmenu = { item: item, sub: sub };
                    }
                }
            }
            if (destino === paginaActual && porSubmenu === null && !item.querySelector("[href*='#']")) {
                porSubmenu = { item: item, sub: null };
            }
        }
        item = item.nextElementSibling;
    }

    let elegido = porSeccion;
    if (elegido === null && directo !== null) {
        elegido = { item: directo, sub: null };
    }
    if (elegido === null) {
        elegido = porSubmenu;
    }
    if (elegido === null) {
        return;
    }

    elegido.item.classList.add("active");
    if (elegido.sub !== null) {
        elegido.sub.classList.add("actual");
        elegido.sub.setAttribute("aria-current", "page");
    }
}


/* =====================================================
   BOTÓN VOLVER ARRIBA
   ===================================================== */

function crearBotonArriba() {
    const boton = document.createElement("button");
    boton.className = "boton-arriba";
    boton.type = "button";
    boton.title = "Volver arriba";
    boton.setAttribute("aria-label", "Volver arriba");
    boton.textContent = "↑";
    document.body.appendChild(boton);

    window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
            boton.classList.add("visible");
        } else {
            boton.classList.remove("visible");
        }
    });

    boton.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}


/* =====================================================
   VENTANAS FLOTANTES Y AVISOS
   ===================================================== */

function mostrarAviso(texto) {
    const aviso = document.createElement("div");
    aviso.className = "aviso";
    aviso.setAttribute("role", "status");
    aviso.textContent = texto;
    document.body.appendChild(aviso);

    setTimeout(function () { aviso.classList.add("visible"); }, 20);

    setTimeout(function () {
        aviso.classList.remove("visible");
        setTimeout(function () { aviso.remove(); }, 400);
    }, 3000);
}


/* =====================================================
   CONTADOR DEL CARRITO
   ===================================================== */

function actualizarContadorCarrito() {
    const cantidad = contarProductos(leerCarrito());
    const enlaces = document.querySelectorAll(".nav-carrito, .btn-encabezado[href='carrito.html']");

    enlaces.forEach(function (enlace) {
        let globo = enlace.querySelector(".globo-carrito");
        if (globo === null) {
            globo = document.createElement("span");
            globo.className = "globo-carrito";
            enlace.appendChild(globo);
        }
        globo.textContent = cantidad;
        globo.style.display = cantidad > 0 ? "inline-block" : "none";
    });
}


/* =====================================================
   SALUDO AL USUARIO
   ===================================================== */

function mostrarSaludoUsuario() {
    const usuario = leerDato(CLAVE_USUARIO, null);
    if (usuario === null) {
        return;
    }

    const primerNombre = usuario.nombre.split(" ")[0].toUpperCase();
    const enlaces = document.querySelectorAll(".nav-link.dropdown-toggle");

    enlaces.forEach(function (enlace) {
        if (enlace.textContent.indexOf("MI CUENTA") !== -1) {
            enlace.innerHTML = "👤 HOLA, " + primerNombre + " &#9660;";
        }
    });
}


/* =====================================================
   CONSTANTES DEL CARRITO
   ===================================================== */

const COSTO_ENVIO = 15.00;

const PRODUCTOS_EJEMPLO = [
    { nombre: "Coche Paseo Zuri 360°",    marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIR.jpg",  precio: 659.40,  precioAntes: 1099.00, cantidad: 1 },
    { nombre: "Coches Travel System F80", marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIGB.jpg", precio: 1189.30, precioAntes: 1699.00, cantidad: 1 },
    { nombre: "Coche Bastón Pipa",        marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIF.jpg",  precio: 399.00,  precioAntes: 399.00,  cantidad: 2 },
    { nombre: "Coche Paseo Nino",         marca: "INFANTI", imagen: "../IMG/PRODUCTOS/COCHES/CIG.jpg",  precio: 404.10,  precioAntes: 449.00,  cantidad: 1 }
];

let carrito = [];
let cuponAplicado = null;


/* =====================================================
   CARGAR EL CARRITO GUARDADO
   ===================================================== */

function cargarCarrito() {
    const guardado = leerCarrito();

    if (guardado === null) {
        carrito = PRODUCTOS_EJEMPLO.slice();
        guardarCarrito();
    } else {
        carrito = guardado;
    }
}

function guardarCarrito() {
    guardarDato(CLAVE_CARRITO, carrito);
    actualizarContadorCarrito();
}


/* =====================================================
   CÁLCULOS
   ===================================================== */

function calcularTotales() {
    let precioRegular = 0;
    let subtotal = 0;
    let unidades = 0;

    carrito.forEach(function (producto) {
        precioRegular += producto.precioAntes * producto.cantidad;
        subtotal      += producto.precio * producto.cantidad;
        unidades      += producto.cantidad;
    });

    const descuentos = precioRegular - subtotal;

    let descuentoCupon = 0;
    if (cuponAplicado !== null) {
        if (cuponAplicado.tipo === "porcentaje") {
            descuentoCupon = subtotal * cuponAplicado.valor / 100;
        } else {
            descuentoCupon = cuponAplicado.valor;
        }

        descuentoCupon = Math.min(descuentoCupon, subtotal);
    }

    const despuesCupon = subtotal - descuentoCupon;

    let envio;
    if (despuesCupon >= MONTO_ENVIO_GRATIS || unidades === 0) {
        envio = 0;
    } else {
        envio = COSTO_ENVIO;
    }

    const total = despuesCupon + envio;

    return {
        precioRegular: precioRegular,
        descuentos: descuentos,
        subtotal: subtotal,
        descuentoCupon: descuentoCupon,
        envio: envio,
        total: total,
        unidades: unidades,
        faltaParaEnvio: MONTO_ENVIO_GRATIS - despuesCupon
    };
}


/* =====================================================
   DIBUJAR LA TABLA DEL CARRITO
   ===================================================== */

function dibujarCarrito() {
    const cuerpo = document.getElementById("cuerpo-carrito");
    cuerpo.innerHTML = "";

    if (carrito.length === 0) {
        const fila = document.createElement("tr");
        fila.innerHTML =
            "<td colspan='5' class='carrito-vacio'>" +
                "🛒 Tu carrito está vacío.<br>" +
                "<a href='productos.html'>Ir al catálogo</a>" +
            "</td>";
        cuerpo.appendChild(fila);
        dibujarResumen();
        return;
    }

    for (let i = 0; i < carrito.length; i++) {
        const p = carrito[i];
        const tieneDescuento = p.precioAntes > p.precio;

        const porcentaje = Math.round((1 - p.precio / p.precioAntes) * 100);

        const fila = document.createElement("tr");

        let htmlProducto =
            "<td class='carrito-producto'>" +
                "<img src='" + p.imagen + "' alt='" + p.nombre + "'>" +
                "<div><small>" + p.marca + "</small><b>" + p.nombre + "</b>";
        if (tieneDescuento) {
            htmlProducto += "<span class='etiqueta-dcto'>-" + porcentaje + "% dcto</span>";
        }
        htmlProducto += "</div></td>";

        let htmlPrecio = "<td>";
        if (tieneDescuento) {
            htmlPrecio += "<strike>" + formatearSoles(p.precioAntes) + "</strike><br>";
        }
        htmlPrecio += formatearSoles(p.precio) + "</td>";

        const htmlCantidad =
            "<td><div class='control-cantidad'>" +
                "<button type='button' class='btn-cantidad' data-accion='restar' data-indice='" + i + "' aria-label='Restar'>−</button>" +
                "<span>" + p.cantidad + "</span>" +
                "<button type='button' class='btn-cantidad' data-accion='sumar' data-indice='" + i + "' aria-label='Sumar'>+</button>" +
            "</div></td>";

        const htmlSubtotal = "<td><b>" + formatearSoles(p.precio * p.cantidad) + "</b></td>";

        const htmlQuitar =
            "<td><button type='button' class='btn-quitar' data-accion='quitar' data-indice='" + i + "' title='Quitar producto'>✕</button></td>";

        fila.innerHTML = htmlProducto + htmlPrecio + htmlCantidad + htmlSubtotal + htmlQuitar;
        cuerpo.appendChild(fila);
    }

    dibujarResumen();
}


/* =====================================================
   DIBUJAR EL RESUMEN DEL PEDIDO
   ===================================================== */

function dibujarResumen() {
    const t = calcularTotales();

    document.getElementById("texto-cantidad").textContent = t.unidades + (t.unidades === 1 ? " producto" : " productos");
    document.getElementById("res-regular").textContent    = formatearSoles(t.precioRegular);
    document.getElementById("res-descuentos").textContent = "- " + formatearSoles(t.descuentos);
    document.getElementById("res-subtotal-texto").textContent = "Subtotal (" + t.unidades + " productos)";
    document.getElementById("res-subtotal").textContent   = formatearSoles(t.subtotal);
    document.getElementById("res-total").textContent      = formatearSoles(t.total);

    const filaCupon = document.getElementById("fila-cupon");
    if (cuponAplicado !== null) {
        filaCupon.style.display = "table-row";
        document.getElementById("res-cupon-texto").textContent = "Cupón " + cuponAplicado.codigo;
        document.getElementById("res-cupon").textContent = "- " + formatearSoles(t.descuentoCupon);
    } else {
        filaCupon.style.display = "none";
    }

    const celdaEnvio = document.getElementById("res-envio");
    const nota = document.getElementById("nota-envio");
    if (t.envio === 0) {
        celdaEnvio.textContent = "¡Gratis!";
        celdaEnvio.className = "gratis";
        nota.textContent = "Envío gratis por compras superiores a S/250.00";
    } else {
        celdaEnvio.textContent = formatearSoles(t.envio);
        celdaEnvio.className = "";
        nota.textContent = "Te faltan " + formatearSoles(t.faltaParaEnvio) + " para tener envío gratis 🚚";
    }
}


/* =====================================================
   BOTONES - / + / QUITAR
   ===================================================== */

function iniciarBotonesTabla() {
    const cuerpo = document.getElementById("cuerpo-carrito");

    cuerpo.addEventListener("click", function (evento) {
        const boton = evento.target.closest("button");
        if (boton === null) {
            return;
        }

        const accion = boton.dataset.accion;
        const indice = parseInt(boton.dataset.indice);
        const producto = carrito[indice];

        switch (accion) {
            case "sumar":

                if (producto.cantidad < 10) {
                    producto.cantidad++;
                } else {
                    alert("Puedes llevar como máximo 10 unidades de este producto.");
                }
                break;

            case "restar":

                if (producto.cantidad > 1) {
                    producto.cantidad--;
                } else if (confirm("¿Deseas quitar \"" + producto.nombre + "\" del carrito?")) {
                    carrito.splice(indice, 1);
                }
                break;

            case "quitar":
                if (confirm("¿Seguro que deseas quitar \"" + producto.nombre + "\"?")) {
                    carrito.splice(indice, 1);
                    mostrarAviso("Producto eliminado del carrito");
                }
                break;

            default:
                return;
        }

        guardarCarrito();
        dibujarCarrito();
    });
}


/* =====================================================
   CUPONES DE DESCUENTO
   ===================================================== */

function aplicarCupon() {
    const entrada = document.getElementById("codigo-cupon");
    const mensaje = document.getElementById("mensaje-cupon");

    const codigo = entrada.value.trim().toUpperCase();

    if (codigo === "") {
        alert("Escribe un código de cupón.");
        entrada.focus();
        return;
    }

    if (carrito.length === 0) {
        alert("Tu carrito está vacío. Agrega productos antes de usar un cupón.");
        return;
    }

    const subtotal = calcularTotales().subtotal;

    switch (codigo) {
        case "POWERPAY30":

            if (subtotal >= 100) {
                cuponAplicado = { codigo: codigo, tipo: "fijo", valor: 30 };
            } else {
                alert("El cupón POWERPAY30 es válido en compras desde S/100.00");
                return;
            }
            break;

        case "AREQUIPEÑO":
        case "AREQUIPENO":
            cuponAplicado = { codigo: "AREQUIPEÑO", tipo: "porcentaje", valor: 10 };
            break;

        case "PRIMERA30": {
            const usuario = leerDato(CLAVE_USUARIO, null);
            if (usuario !== null) {
                if (usuario.usoPrimeraCompra === true) {
                    alert("Ya usaste tu cupón de primera compra.");
                    return;
                } else {
                    cuponAplicado = { codigo: codigo, tipo: "porcentaje", valor: 30 };
                }
            } else {
                if (confirm("El cupón PRIMERA30 es para clientes registrados.\n¿Deseas registrarte ahora?")) {
                    window.location.href = "registro.html";
                }
                return;
            }
            break;
        }

        default:
            alert("El cupón \"" + codigo + "\" no existe o ya venció.");
            entrada.select();
            return;
    }

    mensaje.textContent = "✅ Cupón " + cuponAplicado.codigo + " aplicado";
    mostrarAviso("Cupón aplicado correctamente 🎟️");
    dibujarResumen();
}

function quitarCupon() {
    cuponAplicado = null;
    document.getElementById("codigo-cupon").value = "";
    document.getElementById("mensaje-cupon").textContent = "";
    dibujarResumen();
}


/* =====================================================
   VACIAR CARRITO
   ===================================================== */

function vaciarCarrito() {
    if (carrito.length === 0) {
        alert("Tu carrito ya está vacío.");
        return;
    }

    const respuesta = confirm("¿Seguro que deseas vaciar tu carrito?");
    if (respuesta) {
        carrito = [];
        quitarCupon();
        guardarCarrito();
        dibujarCarrito();
    }
}


/* =====================================================
   FINALIZAR COMPRA
   ===================================================== */

function esCelularValido(texto) {
    return /^9\d{8}$/.test(texto);
}

function finalizarCompra(evento) {
    evento.preventDefault();

    if (carrito.length === 0) {
        alert("Agrega productos al carrito antes de finalizar la compra.");
        return;
    }

    const t = calcularTotales();

    const continuar = confirm(
        "Resumen de tu compra:\n\n" +
        "Productos: " + t.unidades + "\n" +
        "Total a pagar: " + formatearSoles(t.total) + "\n\n" +
        "¿Deseas confirmar el pedido?"
    );
    if (!continuar) {
        return;
    }

    let celular = prompt("Ingresa tu número de celular para coordinar la entrega (9 dígitos):");
    let intentos = 1;

    while (celular !== null && !esCelularValido(celular.trim())) {
        intentos++;
        if (intentos > 3) {
            alert("Demasiados intentos. Vuelve a intentarlo más tarde.");
            return;
        }
        celular = prompt("Número no válido. Debe tener 9 dígitos y empezar con 9.\nIntento " + intentos + " de 3:");
    }

    if (celular === null) {
        alert("Compra cancelada.");
        return;
    }

    const numeroPedido = "BS-" + Math.floor(100000 + Math.random() * 900000);

    if (cuponAplicado !== null && cuponAplicado.codigo === "PRIMERA30") {
        const usuario = leerDato(CLAVE_USUARIO, null);
        if (usuario !== null) {
            usuario.usoPrimeraCompra = true;
            guardarDato(CLAVE_USUARIO, usuario);
        }
    }

    guardarPedido(numeroPedido, t, celular.trim());

    const caja = document.getElementById("confirmacion");
    document.getElementById("conf-pedido").textContent = numeroPedido;
    document.getElementById("conf-total").textContent = formatearSoles(t.total);
    document.getElementById("conf-celular").textContent = celular.trim();
    caja.classList.add("visible");

    carrito = [];
    quitarCupon();
    guardarCarrito();
    dibujarCarrito();

    alert("¡Gracias por tu compra! 🎉\nTu número de pedido es " + numeroPedido);
    caja.scrollIntoView({ behavior: "smooth", block: "center" });
}


/* =====================================================
   GUARDAR EL PEDIDO EN "MIS PEDIDOS"
   ===================================================== */

const CLAVE_PEDIDOS = "babyshop_pedidos";

function guardarPedido(numero, totales, celular) {
    const pedidos = leerDato(CLAVE_PEDIDOS, []);
    const items = carrito.map(function (producto) {
        return {
            nombre: producto.nombre,
            imagen: producto.imagen,
            cantidad: producto.cantidad,
            precio: producto.precio
        };
    });

    pedidos.push({
        numero: numero,
        fecha: new Date().toISOString(),
        unidades: totales.unidades,
        total: totales.total,
        envio: totales.envio,
        estado: "En preparación",
        celular: celular,
        items: items
    });
    guardarDato(CLAVE_PEDIDOS, pedidos);
}


/* =====================================================
   INICIO
   ===================================================== */

document.addEventListener("DOMContentLoaded", function () {
    cargarTipografia();
    iniciarMenuResponsivo();
    marcarPaginaActiva();
    actualizarContadorCarrito();
    mostrarSaludoUsuario();
    crearBotonArriba();

    cargarCarrito();
    dibujarCarrito();
    iniciarBotonesTabla();

    document.getElementById("btn-cupon").addEventListener("click", aplicarCupon);
    document.getElementById("btn-quitar-cupon").addEventListener("click", quitarCupon);
    document.getElementById("btn-vaciar").addEventListener("click", vaciarCarrito);
    document.getElementById("btn-finalizar").addEventListener("click", finalizarCompra);

    document.getElementById("codigo-cupon").addEventListener("keydown", function (evento) {
        if (evento.key === "Enter") {
            aplicarCupon();
        }
    });

    document.getElementById("btn-cerrar-confirmacion").addEventListener("click", function (evento) {
        evento.preventDefault();
        document.getElementById("confirmacion").classList.remove("visible");
    });
});
