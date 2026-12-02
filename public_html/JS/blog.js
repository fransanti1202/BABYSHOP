/* =====================================================================
   BLOG.JS - BabyShop
   Blog: artículos, categorías, me gusta, video y boletín.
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
   ARTÍCULOS DEL BLOG
   ===================================================== */

const RUTA_IMG = "../IMG/PRODUCTOS/";

const articulos = [
    {
        id: 1,
        titulo: "Cómo elegir la silla de auto según la edad de tu bebé",
        categoria: "Seguridad",
        fecha: "2026-11-05",
        imagen: RUTA_IMG + "ASIENTOS/InfantiSillaAutoNegroAzul.webp",
        resumen: "La silla de auto es la compra más importante para los viajes. Te contamos qué revisar antes de elegirla.",
        contenido: [
            "La silla de auto debe elegirse según el peso y la talla del bebé, no solo por su edad. Revisa siempre la etiqueta del fabricante, donde indica el rango de peso para el que fue diseñada.",
            "Para los más pequeños se recomienda instalar la silla mirando hacia atrás durante el mayor tiempo posible, porque protege mejor la cabeza y el cuello.",
            "Antes de cada viaje verifica que la silla no se mueva más de un par de centímetros y que los arneses queden ajustados a la altura de los hombros.",
            "En BabyShop puedes encontrar modelos de Infanti y Baby Kit para distintas etapas. Si tienes dudas sobre cuál elegir, escríbenos por nuestro formulario de contacto."
        ]
    },
    {
        id: 2,
        titulo: "5 consejos para una lactancia más cómoda",
        categoria: "Lactancia",
        fecha: "2026-10-28",
        imagen: RUTA_IMG + "LACTANCIA/COJIN/CojinLactancia3.webp",
        resumen: "Pequeños cambios en la postura y los accesorios pueden hacer una gran diferencia para mamá y bebé.",
        contenido: [
            "Busca un lugar tranquilo y una silla o mecedora donde tu espalda quede apoyada. Un cojín de lactancia ayuda a mantener al bebé a la altura correcta sin forzar los brazos.",
            "Ten a la mano un vaso de agua: es común sentir sed durante la lactancia.",
            "Si vuelves al trabajo, un extractor de leche te permite seguir alimentando a tu bebé. Existen modelos manuales, eléctricos y de manos libres.",
            "Cada mamá y cada bebé son diferentes. Ante cualquier duda o molestia, consulta con tu pediatra o con una especialista en lactancia."
        ]
    },
    {
        id: 3,
        titulo: "Cuna, corral o colecho: ¿cuál conviene más?",
        categoria: "Sueño",
        fecha: "2026-10-20",
        imagen: RUTA_IMG + "LACTANCIA/DORMITORIO/CunaColechaMagic.webp",
        resumen: "Comparamos las opciones más populares para el descanso del bebé según el espacio de tu casa.",
        contenido: [
            "La cuna convertible acompaña al bebé por más años porque se transforma en camita. Es ideal si tienes un dormitorio exclusivo para tu bebé.",
            "El corral es práctico y fácil de transportar: sirve para dormir y también como zona de juego segura.",
            "La cuna de colecho se une a la cama de los padres y facilita las tomas nocturnas sin compartir el mismo colchón.",
            "Sea cual sea tu elección, usa un colchón firme y del tamaño exacto de la cuna, sin almohadas ni peluches dentro durante el sueño."
        ]
    },
    {
        id: 4,
        titulo: "Guía rápida de tallas de pañales",
        categoria: "Higiene",
        fecha: "2026-10-12",
        imagen: RUTA_IMG + "HIGIENE%20Y%20SALUD/PANALES/PanalesHuggiesM.jpg",
        resumen: "¿RN, P, M o G? Aprende a reconocer cuándo es momento de cambiar de talla.",
        contenido: [
            "La talla del pañal depende del peso del bebé. Si notas marcas rojas en las piernas o la cintura, o si hay fugas frecuentes, probablemente necesite la siguiente talla.",
            "Comprar paquetes grandes ahorra dinero, pero no te abastezcas demasiado de una sola talla: los bebés crecen rápido.",
            "Las toallitas húmedas sin perfume son una buena opción para pieles sensibles.",
            "Usa nuestra herramienta \"Talla de pañal ideal\" en la sección Herramientas para calcular la talla según el peso."
        ]
    },
    {
        id: 5,
        titulo: "Juegos para estimular a tu bebé en casa",
        categoria: "Juegos",
        fecha: "2026-09-30",
        imagen: RUTA_IMG + "JUGUETES/JugueteGimnasioMusical.webp",
        resumen: "Ideas sencillas para jugar, aprender y pasar tiempo de calidad desde los primeros meses.",
        contenido: [
            "Los primeros meses los bebés disfrutan de los colores contrastantes, las canciones y las caras conocidas. ¡Cantarle ya es una forma de estimularlo!",
            "Los gimnasios de actividades invitan a estirar los brazos, patalear y descubrir sonidos.",
            "Cuando empiece a sentarse, los juguetes para encajar y apilar ayudan a desarrollar la coordinación.",
            "Recuerda supervisar siempre el juego y revisar que los juguetes sean adecuados para su edad."
        ]
    },
    {
        id: 6,
        titulo: "Checklist para el primer paseo en coche",
        categoria: "Seguridad",
        fecha: "2026-09-18",
        imagen: RUTA_IMG + "COCHES/CIR.jpg",
        resumen: "Todo lo que debes revisar antes de salir a pasear con tu bebé por primera vez.",
        contenido: [
            "Comprueba que los frenos del coche funcionen y que el arnés de cinco puntos esté bien ajustado.",
            "Lleva una pañalera con pañales, toallitas, una muda de ropa y una mantita.",
            "Protege al bebé del sol con la capota y evita las horas de mayor radiación, especialmente en Arequipa.",
            "Un coche con giro 360° facilita las maniobras en veredas angostas y centros comerciales."
        ]
    }
];

let categoriaActual = "Todas";
const CLAVE_ME_GUSTA = "babyshop_megusta";
let meGusta = leerDato(CLAVE_ME_GUSTA, {});


/* =====================================================
   FUNCIONES DE APOYO
   ===================================================== */

function minutosDeLectura(articulo) {
    let palabras = 0;
    articulo.contenido.forEach(function (parrafo) {
        palabras += parrafo.split(" ").length;
    });
    return Math.max(1, Math.ceil(palabras / 200));
}

function formatearFecha(textoFecha) {
    const partes = textoFecha.split("-");
    const fecha = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
    return fecha.toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
}

function buscarArticulo(id) {
    for (let i = 0; i < articulos.length; i++) {
        if (articulos[i].id === id) {
            return articulos[i];
        }
    }
    return null;
}


/* =====================================================
   BOTONES DE CATEGORÍAS
   ===================================================== */

function crearBotonesCategorias() {
    const categorias = ["Todas"];
    for (let i = 0; i < articulos.length; i++) {
        if (!categorias.includes(articulos[i].categoria)) {
            categorias.push(articulos[i].categoria);
        }
    }

    const contenedor = document.getElementById("categorias-blog");

    categorias.forEach(function (categoria) {
        let cantidad = 0;
        articulos.forEach(function (a) {
            if (categoria === "Todas" || a.categoria === categoria) {
                cantidad++;
            }
        });

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-categoria" + (categoria === categoriaActual ? " activo" : "");
        boton.textContent = categoria + " (" + cantidad + ")";
        boton.dataset.categoria = categoria;

        boton.addEventListener("click", function () {
            categoriaActual = categoria;

            contenedor.querySelectorAll(".btn-categoria").forEach(function (b) {
                b.classList.remove("activo");
            });
            boton.classList.add("activo");
            dibujarArticulos();
        });

        contenedor.appendChild(boton);
    });
}


/* =====================================================
   DIBUJAR LOS ARTÍCULOS EN LA PÁGINA
   ===================================================== */

function dibujarArticulos() {
    const contenedor = document.getElementById("lista-articulos");
    const texto = document.getElementById("buscar-blog").value.trim().toLowerCase();
    const orden = document.getElementById("orden-blog").value;

    let lista = articulos.filter(function (a) {
        const coincideCategoria = categoriaActual === "Todas" || a.categoria === categoriaActual;
        const coincideTexto = texto === "" ||
                              a.titulo.toLowerCase().includes(texto) ||
                              a.resumen.toLowerCase().includes(texto);
        return coincideCategoria && coincideTexto;
    });

    lista.sort(function (a, b) {
        if (orden === "antiguos") {
            return a.fecha.localeCompare(b.fecha);
        } else if (orden === "populares") {
            return (meGusta[b.id] || 0) - (meGusta[a.id] || 0);
        } else {
            return b.fecha.localeCompare(a.fecha);
        }
    });

    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = "<p class='sin-resultados'>😕 No hay artículos que coincidan con tu búsqueda.</p>";
        return;
    }

    lista.forEach(function (a) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "articulo";
        tarjeta.innerHTML =
            "<img src='" + a.imagen + "' alt='" + a.titulo + "'>" +
            "<div class='articulo-texto'>" +
                "<span class='articulo-categoria'>" + a.categoria + "</span>" +
                "<h3>" + a.titulo + "</h3>" +
                "<p class='articulo-meta'>📅 " + formatearFecha(a.fecha) + " · ⏱️ " + minutosDeLectura(a) + " min de lectura</p>" +
                "<p>" + a.resumen + "</p>" +
                "<div class='articulo-acciones'>" +
                    "<button type='button' class='btn-leer' data-id='" + a.id + "'>Leer más →</button>" +
                    "<button type='button' class='btn-megusta' data-id='" + a.id + "'>❤️ <span>" + (meGusta[a.id] || 0) + "</span></button>" +
                "</div>" +
            "</div>";
        contenedor.appendChild(tarjeta);
    });

    document.getElementById("conteo-articulos").textContent =
        lista.length + (lista.length === 1 ? " artículo" : " artículos");
}


/* =====================================================
   LEER MÁS Y ME GUSTA
   ===================================================== */

function abrirArticulo(id) {
    const a = buscarArticulo(id);
    if (a === null) {
        return;
    }

    let html = "<img class='ventana-imagen' src='" + a.imagen + "' alt=''>" +
               "<p class='articulo-meta'>" + a.categoria + " · " + formatearFecha(a.fecha) + "</p>";

    for (let i = 0; i < a.contenido.length; i++) {
        html += "<p>" + a.contenido[i] + "</p>";
    }

    abrirVentana(a.titulo, html, [
        { texto: "Cerrar", clase: "secundario" },
        {
            texto: "Ver productos",
            clase: "principal",
            accion: function () { window.location.href = "productos.html"; }
        }
    ]);
}

function darMeGusta(boton) {
    const id = Number(boton.dataset.id);
    meGusta[id] = (meGusta[id] || 0) + 1;
    guardarDato(CLAVE_ME_GUSTA, meGusta);

    boton.querySelector("span").textContent = meGusta[id];
    boton.classList.add("latido");
    setTimeout(function () { boton.classList.remove("latido"); }, 400);
    actualizarPopulares();
}

function actualizarPopulares() {
    const copia = articulos.slice().sort(function (a, b) {
        return (meGusta[b.id] || 0) - (meGusta[a.id] || 0);
    });

    const lista = document.getElementById("populares");
    lista.innerHTML = "";

    for (let i = 0; i < 3 && i < copia.length; i++) {
        const li = document.createElement("li");
        const enlace = document.createElement("a");
        enlace.href = "#";
        enlace.textContent = copia[i].titulo;
        enlace.addEventListener("click", function (evento) {
            evento.preventDefault();
            abrirArticulo(copia[i].id);
        });
        li.appendChild(enlace);
        li.insertAdjacentHTML("beforeend", " <small>❤️ " + (meGusta[copia[i].id] || 0) + "</small>");
        lista.appendChild(li);
    }
}


/* =====================================================
   REPRODUCTOR DE VIDEO
   ===================================================== */

function convertirTiempo(segundos) {
    if (isNaN(segundos)) {
        return "0:00";
    }
    const min = Math.floor(segundos / 60);
    const seg = Math.floor(segundos % 60);
    return min + ":" + (seg < 10 ? "0" + seg : seg);
}

function iniciarVideo() {
    const video     = document.getElementById("video-blog");
    const btnPlay   = document.getElementById("video-play");
    const btnMute   = document.getElementById("video-mute");
    const volumen   = document.getElementById("video-volumen");
    const progreso  = document.getElementById("video-progreso");
    const tiempo    = document.getElementById("video-tiempo");
    const btnPantalla = document.getElementById("video-pantalla");

    function alternarPlay() {
        if (video.paused) {
            video.play();
        } else {
            video.pause();
        }
    }
    btnPlay.addEventListener("click", alternarPlay);
    video.addEventListener("click", alternarPlay);

    video.addEventListener("play",  function () { btnPlay.textContent = "⏸️"; });
    video.addEventListener("pause", function () { btnPlay.textContent = "▶️"; });

    btnMute.addEventListener("click", function () {
        video.muted = !video.muted;
        btnMute.textContent = video.muted ? "🔇" : "🔊";
    });

    volumen.addEventListener("input", function () {
        video.volume = Number(volumen.value);
        video.muted = video.volume === 0;
        btnMute.textContent = video.muted ? "🔇" : "🔊";
    });

    video.addEventListener("timeupdate", function () {
        if (video.duration > 0) {
            progreso.value = (video.currentTime / video.duration) * 100;
        }
        tiempo.textContent = convertirTiempo(video.currentTime) + " / " + convertirTiempo(video.duration);
    });

    video.addEventListener("loadedmetadata", function () {
        tiempo.textContent = "0:00 / " + convertirTiempo(video.duration);
    });

    progreso.addEventListener("input", function () {
        if (video.duration > 0) {
            video.currentTime = (Number(progreso.value) / 100) * video.duration;
        }
    });

    btnPantalla.addEventListener("click", function () {
        if (video.requestFullscreen) {
            video.requestFullscreen();
        }
    });
}


/* =====================================================
   BOLETÍN DE NOVEDADES
   ===================================================== */

function suscribirBoletin(evento) {
    evento.preventDefault();
    const correo = document.getElementById("correo-boletin");
    const valor = correo.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor)) {
        alert("Escribe un correo válido para suscribirte.");
        correo.focus();
        return;
    }

    alert("¡Listo! 💌 Te enviaremos nuestros artículos a " + valor);
    correo.value = "";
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

    crearBotonesCategorias();
    dibujarArticulos();
    actualizarPopulares();
    iniciarVideo();

    document.getElementById("buscar-blog").addEventListener("input", dibujarArticulos);
    document.getElementById("orden-blog").addEventListener("change", dibujarArticulos);
    document.getElementById("form-boletin").addEventListener("submit", suscribirBoletin);

    document.getElementById("lista-articulos").addEventListener("click", function (evento) {
        const leer = evento.target.closest(".btn-leer");
        const gusta = evento.target.closest(".btn-megusta");
        if (leer !== null) {
            abrirArticulo(Number(leer.dataset.id));
        } else if (gusta !== null) {
            darMeGusta(gusta);
        }
    });
});
