/* =====================================================================
   ENVIOS.JS - BabyShop
   Envíos: calculadora de costo y fecha de entrega.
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
   TARIFAS DE ENVÍO
   ===================================================== */

const ENVIO_GRATIS_HUNTER = 250;
const ENVIO_GRATIS_CLIENTE = 150;
const DIAS_SEMANA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];


/* =====================================================
   CALCULAR COSTO Y FECHA DE ENTREGA
   ===================================================== */

function tarifaPorDistrito(distrito) {
    switch (distrito) {
        case "hunter":
            return { costo: 10, dias: 1 };
        case "cercado":
        case "cayma":
        case "yanahuara":
        case "sachaca":
            return { costo: 15, dias: 2 };
        case "paucarpata":
        case "cerro":
            return { costo: 18, dias: 2 };
        case "otro":
            return { costo: 25, dias: 3 };
        case "provincia":
            return { costo: null, dias: 7 };
        default:
            return { costo: 25, dias: 3 };
    }
}

function sumarDiasHabiles(fecha, dias) {
    const resultado = new Date(fecha);
    let agregados = 0;
    while (agregados < dias) {
        resultado.setDate(resultado.getDate() + 1);
        if (resultado.getDay() !== 0) {
            agregados++;
        }
    }
    return resultado;
}

function textoFecha(fecha) {
    return DIAS_SEMANA[fecha.getDay()] + " " + fecha.getDate() + " de " +
        fecha.toLocaleDateString("es-PE", { month: "long" });
}

function calcularEnvio(evento) {
    evento.preventDefault();
    const distrito = document.getElementById("distrito").value;
    const monto = parseFloat(document.getElementById("monto").value);
    const enTienda = document.getElementById("tienda").checked;
    const salida = document.getElementById("resultado-envio");
    const usuario = leerDato(CLAVE_USUARIO, null);

    if (isNaN(monto) || monto <= 0) {
        salida.innerHTML = "<p class='error-envio'>Escribe el monto de tu compra.</p>";
        return;
    }

    if (enTienda) {
        salida.innerHTML = "<p class='gratis'>🏬 Recojo en tienda: <b>gratis</b>.</p>" +
            "<p>Tu pedido estará listo hoy a partir de las 4:00 p. m. en nuestra tienda de Jacobo Hunter.</p>";
        return;
    }

    const tarifa = tarifaPorDistrito(distrito);
    const entrega = sumarDiasHabiles(new Date(), tarifa.dias);
    let costo = tarifa.costo;
    let mensaje = "";

    if (costo === null) {
        mensaje = "<p>📦 Envíos a provincia: el costo depende de la agencia. Te lo confirmamos por WhatsApp antes de despachar.</p>";
    } else if (distrito === "hunter" && monto >= ENVIO_GRATIS_HUNTER) {
        costo = 0;
    } else if (usuario !== null && distrito !== "provincia" && monto >= ENVIO_GRATIS_CLIENTE) {
        costo = 0;
        mensaje = "<p>⭐ Por ser cliente registrado tu envío es gratis.</p>";
    } else if (distrito === "hunter") {
        const falta = ENVIO_GRATIS_HUNTER - monto;
        mensaje = "<p>💡 Te faltan <b>" + formatearSoles(falta) + "</b> para tener envío gratis.</p>";
    }

    let html = "";
    if (costo === 0) {
        html += "<p class='gratis'>🎉 Envío <b>gratis</b></p>";
    } else if (costo !== null) {
        html += "<p>Costo de envío: <b>" + formatearSoles(costo) + "</b></p>" +
            "<p>Total a pagar: <b>" + formatearSoles(monto + costo) + "</b></p>";
    }
    html += mensaje + "<p>Llega aproximadamente el <b>" + textoFecha(entrega) + "</b>.</p>";
    salida.innerHTML = html;
}


/* =====================================================
   PREGUNTAS DESPLEGABLES
   ===================================================== */

function unaPreguntaAbierta() {
    const preguntas = document.querySelectorAll(".politicas details");
    preguntas.forEach(function (pregunta) {
        pregunta.addEventListener("toggle", function () {
            if (!pregunta.open) {
                return;
            }
            let otra = pregunta.parentElement.firstElementChild;
            while (otra !== null) {
                if (otra !== pregunta && otra.tagName === "DETAILS") {
                    otra.removeAttribute("open");
                }
                otra = otra.nextElementSibling;
            }
        });
    });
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

    document.getElementById("form-envio").addEventListener("submit", calcularEnvio);
    unaPreguntaAbierta();
});
