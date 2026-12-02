/* =====================================================================
   INDEX.JS - BabyShop
   Página de inicio: saludo, cuenta regresiva del cupón y ventana de bienvenida.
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

function convertirPrecio(texto) {
    return parseFloat(texto.replace("S/", "").replace(/,/g, "").trim());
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
   AGREGAR AL CARRITO
   ===================================================== */

function leerProductoDesdeTarjeta(contenedor) {
    const imagen = contenedor.querySelector("img");
    const marca = contenedor.querySelector("small");
    const precios = contenedor.textContent.match(/S\/\s?[\d,]+\.\d{2}/g) || [];

    const precioActual = convertirPrecio(precios[precios.length - 1] || "0");
    let precioAntes = precioActual;
    if (precios.length > 1) {
        precioAntes = convertirPrecio(precios[0]);
    }

    return {
        nombre: imagen ? imagen.getAttribute("alt") : "Producto",
        marca: marca ? marca.textContent.trim() : "BABYSHOP",
        imagen: imagen ? imagen.getAttribute("src") : "",
        precio: precioActual,
        precioAntes: precioAntes,
        cantidad: 1
    };
}

function agregarAlCarrito(producto) {
    let carrito = leerCarrito();
    if (carrito === null) {
        carrito = [];
    }

    let encontrado = false;
    for (let i = 0; i < carrito.length; i++) {
        if (carrito[i].nombre === producto.nombre) {
            carrito[i].cantidad += producto.cantidad;
            encontrado = true;
            break;
        }
    }

    if (!encontrado) {
        carrito.push(producto);
    }

    guardarDato(CLAVE_CARRITO, carrito);
    actualizarContadorCarrito();
}

function ventanaAgregado(producto) {
    abrirVentana(
        "✅ Agregado al carrito",
        "<div class='ventana-producto'>" +
            "<img src='" + producto.imagen + "' alt=''>" +
            "<div><small>" + producto.marca + "</small>" +
            "<b>" + producto.nombre + "</b>" +
            "<span>" + formatearSoles(producto.precio) + "</span></div>" +
        "</div>" +
        "<p>Tienes <b>" + contarProductos(leerCarrito()) + "</b> producto(s) en tu carrito.</p>",
        [
            { texto: "Seguir comprando", clase: "secundario" },
            {
                texto: "Ir al carrito 🛒",
                clase: "principal",
                accion: function () { window.location.href = "carrito.html"; }
            }
        ]
    );
}

function iniciarBotonesAgregar() {
    const formularios = document.querySelectorAll(".form-agregar");

    formularios.forEach(function (formulario) {
        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();

            const tarjeta = formulario.closest(".producto, td");
            if (tarjeta === null) {
                return;
            }

            const producto = leerProductoDesdeTarjeta(tarjeta);
            agregarAlCarrito(producto);
            ventanaAgregado(producto);
        });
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
   VENTANA DE BIENVENIDA
   ===================================================== */

function mostrarBienvenida() {
    let yaSeMostro = false;
    try {
        yaSeMostro = sessionStorage.getItem("babyshop_bienvenida") === "si";
        sessionStorage.setItem("babyshop_bienvenida", "si");
    } catch (error) {
        yaSeMostro = false;
    }

    if (yaSeMostro) {
        return;
    }

    setTimeout(function () {
        abrirVentana(
            "🍼 ¡Bienvenido a BabyShop!",
            "<p>Regístrate como cliente y obtén <b>30% de descuento</b> en tu primera compra.</p>" +
            "<p>Además, con el cupón <b>POWERPAY30</b> te llevas S/30 de descuento.</p>",
            [
                { texto: "Ahora no", clase: "secundario" },
                {
                    texto: "Registrarme",
                    clase: "principal",
                    accion: function () { window.location.href = "registro.html"; }
                }
            ]
        );
    }, 1500);
}


/* =====================================================
   SALUDO SEGÚN LA HORA
   ===================================================== */

function mostrarSaludo() {
    const hora = new Date().getHours();
    let saludo;

    if (hora >= 5 && hora < 12) {
        saludo = "☀️ ¡Buenos días!";
    } else if (hora >= 12 && hora < 19) {
        saludo = "🌤️ ¡Buenas tardes!";
    } else {
        saludo = "🌙 ¡Buenas noches!";
    }

    const usuario = leerDato(CLAVE_USUARIO, null);
    if (usuario !== null) {
        saludo += " " + usuario.nombre.split(" ")[0] + ",";
    }

    document.getElementById("saludo-hora").textContent = saludo;
}


/* =====================================================
   CUENTA REGRESIVA DEL CUPÓN AREQUIPEÑO
   ===================================================== */

const MILISEGUNDOS_SEGUNDO = 1000;
const SEGUNDOS_MINUTO = 60;
const MINUTOS_HORA = 60;
const HORAS_DIA = 24;
let temporizador = null;

function fechaFinPromocion() {
    const anio = new Date().getFullYear();
    return new Date(anio, 11, 10, 23, 59, 59);
}

function dosDigitos(numero) {
    return numero < 10 ? "0" + numero : String(numero);
}

function actualizarCuentaRegresiva() {
    const ahora = new Date();
    const diferencia = fechaFinPromocion() - ahora;

    if (diferencia <= 0) {
        clearInterval(temporizador);
        document.getElementById("contador").innerHTML =
            "<p class='promo-terminada'>La promoción AREQUIPEÑO ya terminó. ¡Revisa nuestras <a href='ofertas.html'>ofertas</a>!</p>";
        return;
    }

    const totalSegundos = Math.floor(diferencia / MILISEGUNDOS_SEGUNDO);
    const dias     = Math.floor(totalSegundos / (SEGUNDOS_MINUTO * MINUTOS_HORA * HORAS_DIA));
    const horas    = Math.floor(totalSegundos / (SEGUNDOS_MINUTO * MINUTOS_HORA)) % HORAS_DIA;
    const minutos  = Math.floor(totalSegundos / SEGUNDOS_MINUTO) % MINUTOS_HORA;
    const segundos = totalSegundos % SEGUNDOS_MINUTO;

    document.getElementById("cr-dias").textContent     = dosDigitos(dias);
    document.getElementById("cr-horas").textContent    = dosDigitos(horas);
    document.getElementById("cr-minutos").textContent  = dosDigitos(minutos);
    document.getElementById("cr-segundos").textContent = dosDigitos(segundos);
}


/* =====================================================
   COPIAR EL CUPÓN AL PORTAPAPELES
   ===================================================== */

function copiarCupon() {
    const codigo = "AREQUIPEÑO";

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(codigo)
            .then(function () { mostrarAviso("📋 Cupón " + codigo + " copiado"); })
            .catch(function () { alert("Tu cupón es: " + codigo); });
    } else {
        alert("Tu cupón es: " + codigo + "\nEscríbelo en el carrito para obtener 10% de descuento.");
    }
}


/* =====================================================
   CARRUSEL AUTOMÁTICO
   ===================================================== */

const ESPERA_CARRUSEL = 8000;
let temporizadorCarrusel = null;

function volverAModoAutomatico() {
    const automatico = document.getElementById("auto");
    if (automatico !== null) {
        automatico.checked = true;
    }
}

function iniciarCarrusel() {
    const carrusel = document.getElementById("carousel");
    if (carrusel === null) {
        return;
    }

    const opciones = carrusel.querySelectorAll("input[name='carrusel']");
    opciones.forEach(function (opcion) {
        opcion.addEventListener("change", function () {
            clearTimeout(temporizadorCarrusel);
            if (opcion.id !== "auto") {
                temporizadorCarrusel = setTimeout(volverAModoAutomatico, ESPERA_CARRUSEL);
            }
        });
    });

    carrusel.addEventListener("mouseenter", function () {
        carrusel.classList.add("pausado");
    });
    carrusel.addEventListener("mouseleave", function () {
        carrusel.classList.remove("pausado");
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
    iniciarBotonesAgregar();
    mostrarBienvenida();
    iniciarTeclaEscape();

    iniciarCarrusel();
    if (document.getElementById("contador") === null) {
        return;
    }
    mostrarSaludo();
    actualizarCuentaRegresiva();
    temporizador = setInterval(actualizarCuentaRegresiva, MILISEGUNDOS_SEGUNDO);
    document.getElementById("btn-copiar-cupon").addEventListener("click", copiarCupon);
});
