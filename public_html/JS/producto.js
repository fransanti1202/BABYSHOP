/* =====================================================================
   PRODUCTO.JS - BabyShop
   Ficha del producto: galería de modelos, pantalla completa, stock y compra.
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
   CATÁLOGO
   ===================================================== */

const COL_CODIGO = 0;
const COL_NOMBRE = 1;
const COL_MARCA = 2;
const COL_CATEGORIA = 3;
const COL_IMAGEN = 4;
const COL_PRECIO = 5;
const COL_PRECIO_ANTES = 6;
const COL_STOCK = 7;

const CATALOGO = [
    ["BS-001", "Coche Paseo Zuri 360°", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIR.jpg", 659.40, 1099.00, 9],
    ["BS-002", "Coches Travel System F80", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIGB.jpg", 1189.30, 1699.00, 3],
    ["BS-003", "Coche Bastón Pipa", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIF.jpg", 399.00, 399.00, 10],
    ["BS-004", "Coche Paseo Nino", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/CIG.jpg", 404.10, 449.00, 4],
    ["BS-005", "Coche Paseo Rosé", "INFANTI", "coches", "../IMG/PRODUCTOS/COCHES/InfantiRosado.webp", 809.10, 899.00, 0],
    ["BS-006", "Travel System 360° Negro", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiNegro360ConAsiento.webp", 1519.20, 1899.00, 5],
    ["BS-007", "Travel System Urban Negro", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiNegroConAsiento.webp", 1499.00, 1499.00, 12],
    ["BS-008", "Travel System Rosé", "INFANTI", "travel", "../IMG/PRODUCTOS/COCHESCONASIENTO/InfantiRosado.webp", 1169.10, 1299.00, 6],
    ["BS-009", "Silla de Auto Booster Azul", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoAzul.webp", 439.20, 549.00, 13],
    ["BS-010", "Silla de Auto Roja", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRojo.webp", 459.00, 459.00, 7],
    ["BS-011", "Silla de Auto Rojo y Gris", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRojoGris.jpg", 359.10, 399.00, 14],
    ["BS-012", "Silla de Auto Rosada", "BABY KIT", "sillas", "../IMG/PRODUCTOS/ASIENTOS/BabyKitSillaAutoRosado.webp", 459.00, 459.00, 0],
    ["BS-013", "Silla de Auto Negro y Azul", "INFANTI", "sillas", "../IMG/PRODUCTOS/ASIENTOS/InfantiSillaAutoNegroAzul.webp", 489.30, 699.00, 2],
    ["BS-014", "Cojín de Lactancia Estampado", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia.jpg", 89.90, 89.90, 9],
    ["BS-015", "Cojín de Lactancia Ballena", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia2.webp", 99.90, 99.90, 3],
    ["BS-016", "Cojín de Lactancia con Respaldo", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia3.webp", 103.92, 129.90, 10],
    ["BS-017", "Cojín de Lactancia Animalitos", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactancia4.webp", 79.90, 79.90, 4],
    ["BS-018", "Cojín de Lactancia Blanco", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/COJIN/CojinLactanciaBlanco.webp", 69.90, 69.90, 0],
    ["BS-019", "Extractor de Leche Eléctrico", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectrico.webp", 249.00, 249.00, 5],
    ["BS-020", "Extractor Eléctrico Doble", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectrico1.webp", 413.10, 459.00, 12],
    ["BS-021", "Extractor Manos Libres", "MOMCOZY", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorElectricoManosLibres.webp", 599.00, 599.00, 6],
    ["BS-022", "Extractor de Leche Manual", "BABYSHOP", "lactancia", "../IMG/PRODUCTOS/LACTANCIA/EXTRACTOR/ExtractorManual.webp", 89.90, 89.90, 0],
    ["BS-023", "Colchón de Cuna Viscoelástico", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/ColchonCunaViscoelastic.webp", 299.00, 299.00, 7],
    ["BS-024", "Corral Illusion", "JOIE", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CorralIllusionJoie.webp", 439.20, 549.00, 14],
    ["BS-025", "Cuna Colecho Corral", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaColechaCorral.webp", 399.00, 399.00, 8],
    ["BS-026", "Cuna Colecho Magic", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaColechaMagic.webp", 629.10, 699.00, 2],
    ["BS-027", "Cuna Convertible Blanca", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaConvertible.webp", 1199.00, 1199.00, 9],
    ["BS-028", "Cuna Corral Gris", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralBlanco.webp", 349.00, 349.00, 0],
    ["BS-029", "Cuna Corral Circus Azul", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralCircusAzul.webp", 379.00, 379.00, 10],
    ["BS-030", "Cuna Corral con Mosquitero", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/CunaCorralRosado.webp", 279.20, 349.00, 4],
    ["BS-031", "Mecedora con Otomana", "BABYSHOP", "dormitorio", "../IMG/PRODUCTOS/LACTANCIA/DORMITORIO/MecedoraOttoma.webp", 1299.00, 1299.00, 11],
    ["BS-032", "Pañales Natural Care M x60", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesM.jpg", 59.90, 59.90, 5],
    ["BS-033", "Pañales Dermacare G x48", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesG.jpg", 64.90, 64.90, 12],
    ["BS-034", "Pañales Dermacare XG x38", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXG.jpg", 64.90, 64.90, 6],
    ["BS-035", "Pañales Soft Comfort XXG x74", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXXG.jpg", 80.91, 89.90, 13],
    ["BS-036", "Pañales Soft Comfort XXXG", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesXXXG.jpg", 89.90, 89.90, 7],
    ["BS-037", "Toallitas Húmedas x80", "HUGGIES", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasHuggies.webp", 12.90, 12.90, 14],
    ["BS-038", "Toallitas Húmedas x240", "NINET", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasNinet.webp", 23.92, 29.90, 8],
    ["BS-039", "Toallitas Húmedas Barbie x25", "BARBIE", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasBarbie.webp", 6.90, 6.90, 2],
    ["BS-040", "Toallitas Húmedas Bob Esponja x25", "BOB ESPONJA", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasBobEsponja.webp", 6.90, 6.90, 9],
    ["BS-041", "Toallitas Húmedas Stitch x25", "STITCH", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasStitch.webp", 6.90, 6.90, 0],
    ["BS-042", "Toallitas Húmedas Stitch Pack x2", "STITCH", "higiene", "../IMG/PRODUCTOS/HIGIENE%20Y%20SALUD/TOALLITAS/ToallitasHumedasStitch1.webp", 12.90, 12.90, 10],
    ["BS-043", "Arco Musical para Coche", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteArcoMusical.webp", 79.90, 79.90, 4],
    ["BS-044", "Gimnasio Musical con Piano", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusical.webp", 159.90, 159.90, 11],
    ["BS-045", "Gimnasio Musical 5 en 1", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusical1.webp", 159.92, 199.90, 5],
    ["BS-046", "Gimnasio Musical con Luces", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusicalLuces.webp", 179.90, 179.90, 12],
    ["BS-047", "Gimnasio Musical Rosado", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteGimnasioMusicalRosado.webp", 169.90, 169.90, 0],
    ["BS-048", "Sonajero Colgante", "BABYSHOP", "jugueteria", "../IMG/PRODUCTOS/JUGUETES/JugueteSonajero.webp", 49.90, 49.90, 13]
];

const NOMBRES_CATEGORIA = {
    coches: "Coches",
    travel: "Coches con asiento",
    sillas: "Sillas de auto",
    lactancia: "Lactancia",
    dormitorio: "Dormitorio",
    higiene: "Higiene y salud",
    jugueteria: "Juguetería"
};

const CUOTAS_SIN_INTERES = 3;
const MAXIMO_POR_COMPRA = 10;
let productoActual = null;


/* =====================================================
   BUSCAR PRODUCTOS
   ===================================================== */

function buscarProducto(nombre, codigo) {
    for (let i = 0; i < CATALOGO.length; i++) {
        if (CATALOGO[i][COL_CODIGO] === codigo || CATALOGO[i][COL_NOMBRE] === nombre) {
            return CATALOGO[i];
        }
    }
    return CATALOGO[0];
}

function familiaDe(fila) {
    const primeraPalabra = fila[COL_NOMBRE].split(" ")[0];
    const familia = [];
    for (let i = 0; i < CATALOGO.length; i++) {
        const otra = CATALOGO[i];
        if (otra[COL_CATEGORIA] === fila[COL_CATEGORIA] && otra[COL_NOMBRE].split(" ")[0] === primeraPalabra) {
            familia.push(otra);
        }
    }
    return familia;
}

function relacionadosDe(fila) {
    const familia = familiaDe(fila).map(function (f) { return f[COL_CODIGO]; });
    const mismaCategoria = [];
    const otras = [];

    CATALOGO.forEach(function (otra) {
        if (familia.indexOf(otra[COL_CODIGO]) !== -1 || otra[COL_STOCK] === 0) {
            return;
        }
        if (otra[COL_CATEGORIA] === fila[COL_CATEGORIA]) {
            mismaCategoria.push(otra);
        } else {
            otras.push(otra);
        }
    });

    return mismaCategoria.concat(otras).slice(0, 4);
}


/* =====================================================
   DESCRIPCIÓN SEGÚN LA CATEGORÍA
   ===================================================== */

function descripcionDe(categoria) {
    switch (categoria) {
        case "coches":
            return {
                texto: "Coche liviano y fácil de plegar, pensado para paseos diarios por la ciudad. Su estructura reforzada y el arnés de 5 puntos mantienen a tu bebé seguro y cómodo.",
                lista: ["Arnés de seguridad de 5 puntos", "Plegado compacto con una mano", "Canasta inferior para accesorios", "Garantía de 12 meses"]
            };
        case "travel":
            return {
                texto: "Sistema de viaje 3 en 1: coche, silla de auto y portabebé en un solo producto. Ideal desde el nacimiento para pasar del auto al paseo sin despertar a tu bebé.",
                lista: ["Silla de auto incluida", "Ruedas con suspensión", "Capota con protección UV", "Garantía de 12 meses"]
            };
        case "sillas":
            return {
                texto: "Silla de auto con estructura de protección lateral y acolchado suave. Se instala con cinturón de seguridad del vehículo de forma rápida.",
                lista: ["Protección contra impactos laterales", "Arnés regulable en altura", "Funda lavable", "Garantía de 12 meses"]
            };
        case "lactancia":
            return {
                texto: "Accesorio de lactancia diseñado para darle comodidad a mamá y al bebé durante cada toma, de día y de noche.",
                lista: ["Materiales libres de BPA", "Fácil de limpiar", "Diseño ergonómico", "Garantía de 6 meses"]
            };
        case "dormitorio":
            return {
                texto: "Mobiliario para el descanso de tu bebé, con materiales resistentes y acabados seguros. Crea un espacio tranquilo para dormir y jugar.",
                lista: ["Bordes redondeados", "Materiales con certificación de seguridad", "Fácil de armar", "Garantía de 12 meses"]
            };
        case "higiene":
            return {
                texto: "Producto de cuidado diario para la piel delicada de tu bebé. Suave, práctico y de marcas de confianza.",
                lista: ["Dermatológicamente probado", "Hipoalergénico", "Presentación económica"]
            };
        case "jugueteria":
            return {
                texto: "Juguete que estimula los sentidos y el desarrollo motor de tu bebé con colores, sonidos y texturas.",
                lista: ["Recomendado desde los 0 meses", "Materiales no tóxicos", "Estimula vista, oído y tacto", "Garantía de 6 meses"]
            };
        default:
            return { texto: "Producto seleccionado por BabyShop para el cuidado de tu bebé.", lista: [] };
    }
}


/* =====================================================
   MOSTRAR EL PRODUCTO
   ===================================================== */

function mostrarProducto(fila) {
    productoActual = fila;
    const precio = fila[COL_PRECIO];
    const antes = fila[COL_PRECIO_ANTES];
    const descuento = Math.round((1 - precio / antes) * 100);

    document.title = fila[COL_NOMBRE] + " | BabyShop";
    document.getElementById("nombre").textContent = fila[COL_NOMBRE];
    document.getElementById("miga-producto").textContent = fila[COL_NOMBRE];
    document.getElementById("marca").textContent = fila[COL_MARCA];
    document.getElementById("codigo").textContent = fila[COL_CODIGO];
    document.getElementById("precio").textContent = formatearSoles(precio);

    const migaCategoria = document.getElementById("miga-categoria");
    migaCategoria.textContent = NOMBRES_CATEGORIA[fila[COL_CATEGORIA]];
    migaCategoria.setAttribute("href", "productos.html#" + fila[COL_CATEGORIA]);

    const imagen = document.getElementById("imagen-principal");
    imagen.setAttribute("src", fila[COL_IMAGEN]);
    imagen.setAttribute("alt", fila[COL_NOMBRE]);

    const etiqueta = document.getElementById("etiqueta-dcto");
    const precioAntes = document.getElementById("precio-antes");
    const ahorro = document.getElementById("ahorro");
    if (descuento > 0) {
        etiqueta.textContent = "-" + descuento + "% dcto";
        etiqueta.style.display = "block";
        precioAntes.textContent = formatearSoles(antes);
        ahorro.textContent = "Ahorras " + formatearSoles(antes - precio);
    } else {
        etiqueta.style.display = "none";
        precioAntes.textContent = "";
        ahorro.textContent = "";
    }

    const cuota = precio / CUOTAS_SIN_INTERES;
    document.getElementById("cuotas").innerHTML =
        "o <b>" + CUOTAS_SIN_INTERES + " cuotas de " + formatearSoles(cuota) + "</b> sin intereses con tarjeta";

    mostrarStock(fila[COL_STOCK]);

    const info = descripcionDe(fila[COL_CATEGORIA]);
    document.getElementById("descripcion").textContent = info.texto;
    const lista = document.getElementById("caracteristicas");
    lista.innerHTML = "";
    info.lista.forEach(function (caracteristica) {
        const li = document.createElement("li");
        li.textContent = caracteristica;
        lista.appendChild(li);
    });

    document.getElementById("cantidad").value = 1;
}

function mostrarStock(stock) {
    const texto = document.getElementById("stock");
    if (stock === 0) {
        texto.textContent = "Agotado por el momento";
        texto.className = "stock agotado";
    } else if (stock <= 3) {
        texto.textContent = "¡Solo quedan " + stock + " unidades!";
        texto.className = "stock pocas";
    } else {
        texto.textContent = "Disponible: " + stock + " unidades";
        texto.className = "stock disponible";
    }
}


/* =====================================================
   GALERÍA DE MODELOS
   ===================================================== */

function crearMiniaturas(fila) {
    const contenedor = document.getElementById("miniaturas");
    contenedor.innerHTML = "";

    familiaDe(fila).forEach(function (modelo) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "miniatura";
        boton.setAttribute("data-codigo", modelo[COL_CODIGO]);
        boton.setAttribute("title", modelo[COL_NOMBRE]);
        if (modelo[COL_STOCK] === 0) {
            boton.setAttribute("data-agotado", "si");
        }
        boton.innerHTML = "<img src='" + modelo[COL_IMAGEN] + "' alt='" + modelo[COL_NOMBRE] + "'>";
        boton.addEventListener("click", function () {
            seleccionarMiniatura(boton);
        });
        contenedor.appendChild(boton);
    });

    const actual = contenedor.querySelector("[data-codigo='" + fila[COL_CODIGO] + "']");
    seleccionarMiniatura(actual);
}

function seleccionarMiniatura(boton) {
    const contenedor = boton.parentElement;
    for (const miniatura of contenedor.children) {
        miniatura.classList.remove("activa");
    }
    boton.classList.add("activa");

    mostrarProducto(buscarProducto("", boton.getAttribute("data-codigo")));
    actualizarDisponibilidad(boton);
    actualizarContadorFotos(boton);
    try {
        history.replaceState(null, "", "?codigo=" + boton.getAttribute("data-codigo"));
    } catch (error) {
        console.warn("No se pudo actualizar la dirección.");
    }
}

function actualizarDisponibilidad(boton) {
    const agregar = document.getElementById("btn-agregar");
    const comprar = document.getElementById("btn-comprar");
    const avisame = document.getElementById("btn-avisame");

    if (boton.hasAttribute("data-agotado")) {
        agregar.setAttribute("disabled", "");
        comprar.setAttribute("disabled", "");
        agregar.textContent = "Agotado";
        avisame.style.display = "inline-block";
    } else {
        agregar.removeAttribute("disabled");
        comprar.removeAttribute("disabled");
        agregar.textContent = "🛒 Agregar al carrito";
        avisame.style.display = "none";
    }
}

function actualizarContadorFotos(boton) {
    const miniaturas = boton.parentElement.children;
    let posicion = 1;
    let anterior = boton.previousElementSibling;
    while (anterior !== null) {
        posicion++;
        anterior = anterior.previousElementSibling;
    }
    document.getElementById("contador-fotos").textContent = "Foto " + posicion + " de " + miniaturas.length;

    const unaSola = miniaturas.length === 1;
    document.getElementById("btn-anterior").style.display = unaSola ? "none" : "";
    document.getElementById("btn-siguiente").style.display = unaSola ? "none" : "";
}

function miniaturaActiva() {
    return document.querySelector("#miniaturas .activa");
}

function fotoSiguiente() {
    const activa = miniaturaActiva();
    const siguiente = activa.nextElementSibling;
    seleccionarMiniatura(siguiente !== null ? siguiente : activa.parentElement.firstElementChild);
}

function fotoAnterior() {
    const activa = miniaturaActiva();
    const anterior = activa.previousElementSibling;
    seleccionarMiniatura(anterior !== null ? anterior : activa.parentElement.lastElementChild);
}

function primeraFoto() {
    seleccionarMiniatura(document.getElementById("miniaturas").firstElementChild);
}

function ultimaFoto() {
    seleccionarMiniatura(document.getElementById("miniaturas").lastElementChild);
}


/* =====================================================
   PANTALLA COMPLETA
   ===================================================== */

function abrirPantallaCompleta() {
    const foto = document.getElementById("foto-principal");
    if (foto.requestFullscreen) {
        foto.requestFullscreen();
    } else if (foto.webkitRequestFullscreen) {
        foto.webkitRequestFullscreen();
    } else if (foto.msRequestFullscreen) {
        foto.msRequestFullscreen();
    }
}

function cerrarPantallaCompleta() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        return;
    }
    if (document.exitFullscreen) {
        document.exitFullscreen();
    } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
    }
}

function teclasGaleria(evento) {
    if (evento.target.tagName === "INPUT") {
        return;
    }
    if (evento.key === "ArrowRight") {
        fotoSiguiente();
    } else if (evento.key === "ArrowLeft") {
        fotoAnterior();
    }
}


/* =====================================================
   CANTIDAD Y COMPRA
   ===================================================== */

function cambiarCantidad(cambio) {
    const campo = document.getElementById("cantidad");
    let cantidad = parseInt(campo.value) || 1;
    cantidad += cambio;

    const maximo = Math.min(MAXIMO_POR_COMPRA, productoActual[COL_STOCK]);
    if (cantidad < 1) {
        cantidad = 1;
    } else if (cantidad > maximo) {
        cantidad = maximo;
        mostrarAviso("Máximo " + maximo + " unidades por compra");
    }
    campo.value = cantidad;
}

function productoParaCarrito() {
    return {
        nombre: productoActual[COL_NOMBRE],
        marca: productoActual[COL_MARCA],
        imagen: productoActual[COL_IMAGEN],
        precio: productoActual[COL_PRECIO],
        precioAntes: productoActual[COL_PRECIO_ANTES],
        cantidad: parseInt(document.getElementById("cantidad").value) || 1
    };
}

function agregarProducto() {
    const producto = productoParaCarrito();
    agregarAlCarrito(producto);
    ventanaAgregado(producto);
}

function comprarAhora() {
    agregarAlCarrito(productoParaCarrito());
    window.location.href = "carrito.html";
}

function avisarDisponibilidad() {
    const correo = prompt("Escribe tu correo y te avisaremos cuando " + productoActual[COL_NOMBRE] + " vuelva a estar disponible:");
    if (correo === null) {
        return;
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim())) {
        alert("✅ Listo, te escribiremos a " + correo.trim() + " apenas llegue.");
    } else {
        alert("El correo no es válido. Inténtalo de nuevo.");
    }
}


/* =====================================================
   PRODUCTOS RELACIONADOS
   ===================================================== */

function dibujarRelacionados(fila) {
    const contenedor = document.getElementById("relacionados");
    contenedor.innerHTML = "";

    relacionadosDe(fila).forEach(function (otro) {
        const tarjeta = document.createElement("a");
        tarjeta.className = "tarjeta-relacionado";
        tarjeta.setAttribute("href", "producto.html?codigo=" + otro[COL_CODIGO]);
        tarjeta.innerHTML =
            "<img loading='lazy' src='" + otro[COL_IMAGEN] + "' alt='" + otro[COL_NOMBRE] + "'>" +
            "<small>" + otro[COL_MARCA] + "</small>" +
            "<b>" + otro[COL_NOMBRE] + "</b>" +
            "<span>" + formatearSoles(otro[COL_PRECIO]) + "</span>";
        contenedor.appendChild(tarjeta);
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
    iniciarTeclaEscape();

    const parametros = new URLSearchParams(window.location.search);
    const fila = buscarProducto(parametros.get("nombre"), parametros.get("codigo"));

    crearMiniaturas(fila);
    dibujarRelacionados(fila);

    document.getElementById("btn-siguiente").addEventListener("click", fotoSiguiente);
    document.getElementById("btn-anterior").addEventListener("click", fotoAnterior);
    document.getElementById("btn-primera").addEventListener("click", primeraFoto);
    document.getElementById("btn-ultima").addEventListener("click", ultimaFoto);
    document.getElementById("btn-ampliar").addEventListener("click", abrirPantallaCompleta);
    document.getElementById("btn-salir-ampliar").addEventListener("click", cerrarPantallaCompleta);
    document.getElementById("imagen-principal").addEventListener("dblclick", abrirPantallaCompleta);
    document.addEventListener("keydown", teclasGaleria);

    document.getElementById("btn-menos").addEventListener("click", function () { cambiarCantidad(-1); });
    document.getElementById("btn-mas").addEventListener("click", function () { cambiarCantidad(1); });
    document.getElementById("cantidad").addEventListener("change", function () { cambiarCantidad(0); });
    document.getElementById("btn-agregar").addEventListener("click", agregarProducto);
    document.getElementById("btn-comprar").addEventListener("click", comprarAhora);
    document.getElementById("btn-avisame").addEventListener("click", avisarDisponibilidad);
});
