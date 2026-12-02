/* =====================================================================
   REGISTRO.JS - BabyShop
   Registro: validación del formulario y seguridad de la contraseña.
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
   LOGIN
   ===================================================== */

function agregarBotonVerClave(campo) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-ver-clave";
    boton.textContent = "👁️ Mostrar";
    campo.parentElement.appendChild(boton);

    boton.addEventListener("click", function () {
        const oculto = campo.type === "password";
        campo.type = oculto ? "text" : "password";
        boton.textContent = oculto ? "🙈 Ocultar" : "👁️ Mostrar";
    });
}


/* =====================================================
   REGISTRO
   ===================================================== */

function evaluarClave(texto) {
    let puntos = 0;
    if (texto.length >= 8)        { puntos += 1; }
    if (/[A-Z]/.test(texto))      { puntos += 1; }
    if (/[0-9]/.test(texto))      { puntos += 1; }
    if (/[^A-Za-z0-9]/.test(texto)) { puntos += 1; }
    return puntos;
}

function iniciarRegistro() {
    const formulario = document.getElementById("form-registro");
    if (formulario === null) {
        return;
    }

    formulario.setAttribute("novalidate", "");
    limpiarAlEscribir(formulario);

    const nombre    = document.getElementById("nombre");
    const edad      = document.getElementById("edad");
    const correo    = document.getElementById("email");
    const clave     = document.getElementById("password");
    const confirmar = document.getElementById("confirm-password");

    const medidor = document.createElement("div");
    medidor.className = "fuerza-clave";
    medidor.innerHTML = "<span class='barra'><span class='relleno'></span></span><small>Seguridad de la contraseña</small>";
    clave.insertAdjacentElement("afterend", medidor);

    clave.addEventListener("input", function () {
        const puntos = evaluarClave(clave.value);
        const relleno = medidor.querySelector(".relleno");
        const texto = medidor.querySelector("small");

        relleno.style.width = (puntos * 25) + "%";

        switch (puntos) {
            case 0:
            case 1:
                relleno.style.backgroundColor = "#e74c3c";
                texto.textContent = "Contraseña débil";
                break;
            case 2:
                relleno.style.backgroundColor = "#f39c12";
                texto.textContent = "Contraseña regular";
                break;
            case 3:
                relleno.style.backgroundColor = "#17a2b8";
                texto.textContent = "Contraseña buena";
                break;
            default:
                relleno.style.backgroundColor = "#27ae60";
                texto.textContent = "Contraseña muy segura 💪";
        }
    });

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        let valido = true;

        const textoNombre = nombre.value.trim();
        if (textoNombre.length < 3) {
            mostrarError(nombre, "Escribe tu nombre completo.");
            valido = false;
        } else if (!PATRON_NOMBRE.test(textoNombre)) {
            mostrarError(nombre, "El nombre solo puede tener letras.");
            valido = false;
        }

        const numeroEdad = Number(edad.value);
        if (edad.value.trim() === "" || isNaN(numeroEdad)) {
            mostrarError(edad, "La edad debe ser un número.");
            valido = false;
        } else {
            if (!Number.isInteger(numeroEdad)) {
                mostrarError(edad, "Escribe tu edad en años completos.");
                valido = false;
            } else {
                if (numeroEdad < 18) {
                    mostrarError(edad, "Debes ser mayor de edad para registrarte.");
                    valido = false;
                } else if (numeroEdad > 100) {
                    mostrarError(edad, "Revisa la edad ingresada.");
                    valido = false;
                }
            }
        }

        if (!PATRON_CORREO.test(correo.value.trim())) {
            mostrarError(correo, "Escribe un correo válido, por ejemplo: tu@correo.com");
            valido = false;
        }

        if (evaluarClave(clave.value) < 2 || clave.value.length < 6) {
            mostrarError(clave, "Usa al menos 6 caracteres con mayúsculas o números.");
            valido = false;
        }
        if (confirmar.value !== clave.value) {
            mostrarError(confirmar, "Las contraseñas no coinciden.");
            valido = false;
        }

        if (!valido) {
            const primerError = formulario.querySelector(".campo-error");
            primerError.focus();
            return;
        }

        guardarDato(CLAVE_USUARIO, {
            nombre: textoNombre,
            email: correo.value.trim(),
            edad: numeroEdad,
            usoPrimeraCompra: false
        });

        abrirVentana(
            "🎉 ¡Cuenta creada!",
            "<p>Hola <b>" + textoNombre + "</b>, ya eres parte de BabyShop.</p>" +
            "<p>Tu cupón de bienvenida es:</p>" +
            "<p class='cupon-grande'>PRIMERA30</p>" +
            "<p>Úsalo en el carrito para obtener <b>30% de descuento</b> en tu primera compra.</p>",
            [
                {
                    texto: "Ver mi perfil",
                    clase: "secundario",
                    accion: function () { window.location.href = "perfil.html"; }
                },
                {
                    texto: "Ir al catálogo",
                    clase: "principal",
                    accion: function () { window.location.href = "productos.html"; }
                }
            ]
        );
        formulario.reset();
    });

    agregarBotonVerClave(clave);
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

    iniciarRegistro();
});
