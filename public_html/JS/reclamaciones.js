/* =====================================================================
   RECLAMACIONES.JS - BabyShop
   Libro de Reclamaciones: validación y registro de la hoja.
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

function abrirVentana(titulo, contenidoHTML, botones) {
    cerrarVentana();

    const fondo = document.createElement("div");
    fondo.className = "ventana-fondo";
    fondo.id = "ventana-flotante";

    const ventana = document.createElement("div");
    ventana.className = "ventana";
    ventana.setAttribute("role", "dialog");
    ventana.setAttribute("aria-modal", "true");

    const cabecera = document.createElement("div");
    cabecera.className = "ventana-cabecera";

    const h3 = document.createElement("h3");
    h3.textContent = titulo;

    const cerrar = document.createElement("button");
    cerrar.type = "button";
    cerrar.className = "ventana-cerrar";
    cerrar.setAttribute("aria-label", "Cerrar ventana");
    cerrar.innerHTML = "&#10005;";
    cerrar.addEventListener("click", cerrarVentana);

    cabecera.appendChild(h3);
    cabecera.appendChild(cerrar);

    const cuerpo = document.createElement("div");
    cuerpo.className = "ventana-cuerpo";
    cuerpo.innerHTML = contenidoHTML;

    ventana.appendChild(cabecera);
    ventana.appendChild(cuerpo);

    if (Array.isArray(botones) && botones.length > 0) {
        const pie = document.createElement("div");
        pie.className = "ventana-pie";

        botones.forEach(function (datos) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "btn-ventana " + (datos.clase || "");
            b.textContent = datos.texto;
            b.addEventListener("click", function () {
                if (typeof datos.accion === "function") {
                    datos.accion();
                } else {
                    cerrarVentana();
                }
            });
            pie.appendChild(b);
        });
        ventana.appendChild(pie);
    }

    fondo.appendChild(ventana);
    document.body.appendChild(fondo);
    document.body.classList.add("sin-scroll");

    fondo.addEventListener("click", function (evento) {
        if (evento.target === fondo) {
            cerrarVentana();
        }
    });

    cerrar.focus();
}

function cerrarVentana() {
    const fondo = document.getElementById("ventana-flotante");
    if (fondo !== null) {
        fondo.remove();
        document.body.classList.remove("sin-scroll");
    }
}

function iniciarTeclaEscape() {
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            cerrarVentana();
        }
    });
}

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
   EXPRESIONES REGULARES
   ===================================================== */

const PATRON_CORREO  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PATRON_NOMBRE  = /^[A-Za-zÁÉÍÓÚáéíóúÑñ ]+$/;
const PATRON_DNI     = /^\d{8}$/;
const PATRON_CELULAR = /^9\d{8}$/;


/* =====================================================
   MENSAJES DE ERROR EN LOS FORMULARIOS
   ===================================================== */

function mostrarError(campo, mensaje) {
    quitarError(campo);
    campo.classList.add("campo-error");

    const texto = document.createElement("small");
    texto.className = "mensaje-error";
    texto.textContent = "⚠️ " + mensaje;
    campo.insertAdjacentElement("afterend", texto);
}

function quitarError(campo) {
    campo.classList.remove("campo-error");
    const siguiente = campo.nextElementSibling;
    if (siguiente !== null && siguiente.classList.contains("mensaje-error")) {
        siguiente.remove();
    }
}

function limpiarAlEscribir(formulario) {
    const campos = formulario.querySelectorAll("input, textarea, select");
    campos.forEach(function (campo) {
        campo.addEventListener("input", function () {
            quitarError(campo);
        });
    });
}


/* =====================================================
   NUMERACIÓN DE LAS HOJAS
   ===================================================== */

const CLAVE_RECLAMOS = "babyshop_reclamos";

function numeroDeHoja() {
    const reclamos = leerDato(CLAVE_RECLAMOS, []);
    const correlativo = String(reclamos.length + 1).padStart(6, "0");
    return correlativo + "-" + new Date().getFullYear();
}

function fechaDeHoy() {
    return new Date().toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function mostrarCabeceraHoja() {
    document.getElementById("numero-hoja").textContent = numeroDeHoja();
    document.getElementById("fecha-hoja").textContent = fechaDeHoy();
}


/* =====================================================
   VALIDACIÓN
   ===================================================== */

function valorDe(id) {
    return document.getElementById(id).value.trim();
}

function validarDocumento(tipo, numero) {
    switch (tipo) {
        case "dni":
            return PATRON_DNI.test(numero);
        case "ce":
            return /^[A-Za-z0-9]{9,12}$/.test(numero);
        case "pasaporte":
            return /^[A-Za-z0-9]{6,12}$/.test(numero);
        default:
            return false;
    }
}

function validarReclamo() {
    const errores = [];

    function revisar(id, condicion, mensaje) {
        const campo = document.getElementById(id);
        if (!condicion) {
            mostrarError(campo, mensaje);
            errores.push(campo);
        } else {
            quitarError(campo);
        }
    }

    revisar("rec-nombre", valorDe("rec-nombre").length >= 5 && PATRON_NOMBRE.test(valorDe("rec-nombre")), "Escribe tus nombres y apellidos.");
    revisar("rec-documento", validarDocumento(valorDe("rec-tipo-doc"), valorDe("rec-documento")), "Número de documento no válido.");
    revisar("rec-domicilio", valorDe("rec-domicilio").length >= 8, "Escribe tu domicilio completo.");
    revisar("rec-telefono", PATRON_CELULAR.test(valorDe("rec-telefono")), "El celular debe tener 9 dígitos y empezar con 9.");
    revisar("rec-correo", PATRON_CORREO.test(valorDe("rec-correo")), "Correo electrónico no válido.");

    if (document.getElementById("rec-menor").checked) {
        revisar("rec-apoderado", valorDe("rec-apoderado").length >= 5, "Escribe el nombre de tu apoderado.");
    }

    const monto = valorDe("rec-monto");
    revisar("rec-monto", monto === "" || parseFloat(monto) >= 0, "El monto no puede ser negativo.");
    revisar("rec-descripcion-bien", valorDe("rec-descripcion-bien").length >= 3, "Describe el producto o servicio.");
    revisar("rec-detalle", valorDe("rec-detalle").length >= 20, "Cuéntanos el detalle (mínimo 20 caracteres).");
    revisar("rec-pedido-consumidor", valorDe("rec-pedido-consumidor").length >= 5, "Indica qué solución esperas.");

    const acepto = document.getElementById("rec-acepto");
    if (!acepto.checked) {
        errores.push(acepto);
        mostrarAviso("Debes aceptar la declaración para enviar.");
    }

    return errores;
}


/* =====================================================
   ENVIAR LA HOJA
   ===================================================== */

function enviarReclamo(evento) {
    evento.preventDefault();
    const errores = validarReclamo();
    if (errores.length > 0) {
        errores[0].focus();
        return;
    }

    const formulario = document.getElementById("form-reclamo");
    const hoja = {
        numero: numeroDeHoja(),
        fecha: fechaDeHoy(),
        nombre: valorDe("rec-nombre"),
        correo: valorDe("rec-correo"),
        tipo: formulario.querySelector("input[name='rec-tipo']:checked").value,
        bien: formulario.querySelector("input[name='rec-bien']:checked").value,
        descripcion: valorDe("rec-descripcion-bien"),
        detalle: valorDe("rec-detalle"),
        pedido: valorDe("rec-pedido-consumidor")
    };

    const reclamos = leerDato(CLAVE_RECLAMOS, []);
    reclamos.push(hoja);
    guardarDato(CLAVE_RECLAMOS, reclamos);

    abrirVentana(
        "✅ Hoja de reclamación registrada",
        "<p>Tu " + hoja.tipo.toLowerCase() + " fue registrado con el número <b>" + hoja.numero + "</b> el " + hoja.fecha + ".</p>" +
        "<p>Enviaremos la constancia y nuestra respuesta a <b>" + hoja.correo + "</b> en un plazo máximo de 15 días hábiles.</p>" +
        "<p class='resumen-hoja'><b>" + hoja.bien + ":</b> " + hoja.descripcion + "</p>",
        [
            { texto: "Imprimir constancia", clase: "secundario", accion: function () { window.print(); } },
            { texto: "Entendido", clase: "principal" }
        ]
    );

    formulario.reset();
    document.getElementById("campo-apoderado").hidden = true;
    document.getElementById("contador-detalle").textContent = "0 / 1000";
    mostrarCabeceraHoja();
}

function alternarApoderado() {
    const esMenor = document.getElementById("rec-menor").checked;
    const campo = document.getElementById("campo-apoderado");
    if (esMenor) {
        campo.removeAttribute("hidden");
    } else {
        campo.setAttribute("hidden", "");
        quitarError(document.getElementById("rec-apoderado"));
    }
}

function contarCaracteres() {
    const detalle = document.getElementById("rec-detalle");
    document.getElementById("contador-detalle").textContent = detalle.value.length + " / 1000";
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
    iniciarTeclaEscape();

    const formulario = document.getElementById("form-reclamo");
    mostrarCabeceraHoja();
    limpiarAlEscribir(formulario);
    formulario.addEventListener("submit", enviarReclamo);
    document.getElementById("rec-menor").addEventListener("change", alternarApoderado);
    document.getElementById("rec-detalle").addEventListener("input", contarCaracteres);
});
