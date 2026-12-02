/* =====================================================================
   BABYSHOWER.JS - BabyShop
   Lista de Baby Shower: lista de regalos, regalos recibidos y comparación.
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
   DATOS DE LA LISTA
   ===================================================== */

const CLAVE_DESEOS = "babyshop_shower_deseos";
const CLAVE_REGALOS = "babyshop_shower_regalos";
const CLAVE_CODIGO = "babyshop_shower_codigo";
const MAXIMO_ITEMS = 30;

const LISTA_SUGERIDA = [
    ["Coche de paseo", "coche"],
    ["Silla de auto", "silla"],
    ["Cuna corral", "cuna"],
    ["Cojín de lactancia", "cojín"],
    ["Extractor de leche", "extractor"],
    ["Pañales", "pañales"],
    ["Toallitas húmedas", "toallitas"],
    ["Gimnasio musical", "gimnasio"],
    ["Sonajero", "sonajero"]
];

let deseos = leerDato(CLAVE_DESEOS, []);
let regalos = leerDato(CLAVE_REGALOS, []);


/* =====================================================
   FUNCIONES DE APOYO
   ===================================================== */

function normalizar(texto) {
    return texto.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function contiene(lista, texto) {
    const buscado = normalizar(texto);
    for (let i = 0; i < lista.length; i++) {
        if (normalizar(lista[i]) === buscado) {
            return true;
        }
    }
    return false;
}

function terminoDeBusqueda(item) {
    for (let i = 0; i < LISTA_SUGERIDA.length; i++) {
        if (normalizar(LISTA_SUGERIDA[i][0]) === normalizar(item)) {
            return LISTA_SUGERIDA[i][1];
        }
    }
    return item.split(" ")[0];
}

function codigoDeLista() {
    let codigo = leerDato(CLAVE_CODIGO, null);
    if (codigo === null) {
        codigo = "BS-" + Math.floor(1000 + Math.random() * 9000);
        guardarDato(CLAVE_CODIGO, codigo);
    }
    return codigo;
}


/* =====================================================
   ORDENAR Y COMPARAR
   ===================================================== */

function ordenarBurbuja(lista) {
    const copia = lista.map(normalizar);
    for (let i = 0; i < copia.length - 1; i++) {
        for (let j = 0; j < copia.length - 1 - i; j++) {
            if (copia[j] > copia[j + 1]) {
                const auxiliar = copia[j];
                copia[j] = copia[j + 1];
                copia[j + 1] = auxiliar;
            }
        }
    }
    return copia;
}

function sonIguales(listaA, listaB) {
    if (listaA.length !== listaB.length) {
        return false;
    }
    const a = ordenarBurbuja(listaA);
    const b = ordenarBurbuja(listaB);
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false;
        }
    }
    return true;
}

function compararListas() {
    const faltantes = [];
    const recibidos = [];
    const extras = [];

    deseos.forEach(function (item) {
        if (contiene(regalos, item)) {
            recibidos.push(item);
        } else {
            faltantes.push(item);
        }
    });

    regalos.forEach(function (item) {
        if (!contiene(deseos, item)) {
            extras.push(item);
        }
    });

    return {
        iguales: sonIguales(deseos, regalos),
        faltantes: faltantes,
        recibidos: recibidos,
        extras: extras,
        avance: deseos.length === 0 ? 0 : Math.round(recibidos.length / deseos.length * 100)
    };
}


/* =====================================================
   DIBUJAR LAS LISTAS
   ===================================================== */

function dibujarLista(lista, idContenedor, clave, textoVacio) {
    const contenedor = document.getElementById(idContenedor);
    contenedor.innerHTML = "";

    if (lista.length === 0) {
        contenedor.innerHTML = "<li class='vacia'>" + textoVacio + "</li>";
        return;
    }

    lista.forEach(function (item, posicion) {
        const li = document.createElement("li");
        const texto = document.createElement("span");
        texto.textContent = item;

        const quitar = document.createElement("button");
        quitar.type = "button";
        quitar.className = "btn-quitar";
        quitar.setAttribute("aria-label", "Quitar " + item);
        quitar.innerHTML = "&#10005;";
        quitar.addEventListener("click", function () {
            lista.splice(posicion, 1);
            guardarDato(clave, lista);
            dibujarTodo();
        });

        li.appendChild(texto);
        li.appendChild(quitar);
        contenedor.appendChild(li);
    });
}

function dibujarTodo() {
    dibujarLista(deseos, "lista-deseos", CLAVE_DESEOS, "Tu lista está vacía. Agrega lo que necesitas para tu bebé.");
    dibujarLista(regalos, "lista-regalos", CLAVE_REGALOS, "Todavía no registras regalos.");
}

function llenarSugerencias() {
    const datalist = document.getElementById("sugerencias");
    LISTA_SUGERIDA.forEach(function (fila) {
        const opcion = document.createElement("option");
        opcion.value = fila[0];
        datalist.appendChild(opcion);
    });
}


/* =====================================================
   AGREGAR PRODUCTOS
   ===================================================== */

function agregarItem(lista, clave, texto) {
    const limpio = texto.trim();
    if (limpio === "") {
        mostrarAviso("Escribe el nombre de un producto");
        return false;
    }
    if (lista.length >= MAXIMO_ITEMS) {
        mostrarAviso("La lista admite hasta " + MAXIMO_ITEMS + " productos");
        return false;
    }
    if (contiene(lista, limpio)) {
        mostrarAviso("“" + limpio + "” ya está en la lista");
        return false;
    }
    lista.push(limpio.charAt(0).toUpperCase() + limpio.slice(1));
    guardarDato(clave, lista);
    return true;
}

function conectarFormulario(idFormulario, idCampo, lista, clave) {
    document.getElementById(idFormulario).addEventListener("submit", function (evento) {
        evento.preventDefault();
        const campo = document.getElementById(idCampo);
        if (agregarItem(lista, clave, campo.value)) {
            campo.value = "";
            dibujarTodo();
        }
        campo.focus();
    });
}

function agregarVarios() {
    alert("Escribe un producto a la vez.\nDeja el campo vacío o presiona Cancelar para terminar.");
    let agregados = 0;
    let producto = prompt("Producto 1:");

    while (producto !== null && producto.trim() !== "") {
        if (agregarItem(deseos, CLAVE_DESEOS, producto)) {
            agregados++;
        }
        if (deseos.length >= MAXIMO_ITEMS) {
            break;
        }
        producto = prompt("Producto " + (agregados + 1) + ":");
    }

    dibujarTodo();
    if (agregados > 0) {
        mostrarAviso("✅ Se agregaron " + agregados + " producto(s) a tu lista");
    }
}

function usarListaSugerida() {
    if (deseos.length > 0 && !confirm("¿Reemplazar tu lista actual por la lista sugerida?")) {
        return;
    }
    deseos.length = 0;
    for (const fila of LISTA_SUGERIDA) {
        deseos.push(fila[0]);
    }
    guardarDato(CLAVE_DESEOS, deseos);
    dibujarTodo();
    mostrarAviso("⭐ Lista sugerida cargada");
}

function vaciar(cual) {
    const esDeseos = cual === "deseos";
    const lista = esDeseos ? deseos : regalos;
    if (lista.length === 0) {
        return;
    }
    if (confirm(esDeseos ? "¿Vaciar tu lista de regalos?" : "¿Borrar los regalos registrados?")) {
        lista.length = 0;
        guardarDato(esDeseos ? CLAVE_DESEOS : CLAVE_REGALOS, lista);
        dibujarTodo();
        document.getElementById("resultado-shower").innerHTML =
            "<p class='ayuda'>Agrega productos en las dos listas y presiona <b>Comparar</b>.</p>";
    }
}


/* =====================================================
   RESULTADO DE LA COMPARACIÓN
   ===================================================== */

function mostrarComparacion() {
    const salida = document.getElementById("resultado-shower");

    if (deseos.length === 0) {
        salida.innerHTML = "<p class='ayuda'>Primero arma tu lista de regalos.</p>";
        return;
    }

    const r = compararListas();
    let html = "<div class='avance'><div class='avance-barra'></div></div>" +
        "<p class='avance-texto'>Tienes <b>" + r.recibidos.length + " de " + deseos.length + "</b> regalos de tu lista (" + r.avance + "%).</p>";

    if (r.iguales) {
        html += "<div class='mensaje-shower exito'>🎉 <b>¡Tu lista está completa!</b> Los regalos recibidos son exactamente los de tu lista.</div>";
    } else if (r.faltantes.length === 0) {
        html += "<div class='mensaje-shower exito'>🎉 <b>¡Ya recibiste todo lo de tu lista!</b> Además te regalaron cosas extra.</div>";
    } else {
        html += "<div class='mensaje-shower'>Las listas <b>no son iguales</b>: todavía te faltan " + r.faltantes.length + " producto(s).</div>";
    }

    if (r.faltantes.length > 0) {
        html += "<h3>Te falta</h3><table class='tabla-faltantes'><thead><tr><th>Producto</th><th></th></tr></thead><tbody>";
        r.faltantes.forEach(function (item) {
            html += "<tr><td>" + item + "</td><td><a class='btn-buscar' href='productos.html?buscar=" +
                encodeURIComponent(terminoDeBusqueda(item)) + "'>Ver en la tienda</a></td></tr>";
        });
        html += "</tbody></table>";
    }

    if (r.extras.length > 0) {
        html += "<h3>Regalos que no estaban en tu lista</h3><p class='extras'>" + r.extras.join(" · ") + "</p>";
    }

    salida.innerHTML = html;
    salida.querySelector(".avance-barra").style.width = r.avance + "%";
}

function compartirLista() {
    const codigo = codigoDeLista();
    abrirVentana(
        "🎀 Comparte tu lista",
        "<p>Envía este código a tu familia para que vean tu lista en la tienda:</p>" +
        "<p class='codigo-grande'>" + codigo + "</p>" +
        "<p>Tu lista tiene <b>" + deseos.length + "</b> producto(s).</p>",
        [{ texto: "Listo", clase: "principal" }]
    );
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

    document.getElementById("codigo-lista").textContent = codigoDeLista();
    llenarSugerencias();
    dibujarTodo();

    conectarFormulario("form-deseos", "nuevo-deseo", deseos, CLAVE_DESEOS);
    conectarFormulario("form-regalos", "nuevo-regalo", regalos, CLAVE_REGALOS);

    document.getElementById("btn-varios").addEventListener("click", agregarVarios);
    document.getElementById("btn-sugerida").addEventListener("click", usarListaSugerida);
    document.getElementById("btn-vaciar-deseos").addEventListener("click", function () { vaciar("deseos"); });
    document.getElementById("btn-vaciar-regalos").addEventListener("click", function () { vaciar("regalos"); });
    document.getElementById("btn-comparar").addEventListener("click", mostrarComparacion);
    document.getElementById("btn-compartir").addEventListener("click", compartirLista);
});
