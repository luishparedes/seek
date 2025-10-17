// ===== VARIABLES GLOBALES OPTIMIZADAS =====
let productos = JSON.parse(localStorage.getItem('productos')) || [];
let nombreEstablecimiento = localStorage.getItem('nombreEstablecimiento') || '';
let tasaBCVGuardada = parseFloat(localStorage.getItem('tasaBCV')) || 0;
let ventasDiarias = JSON.parse(localStorage.getItem('ventasDiarias')) || [];
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
let metodoPagoSeleccionado = null;
let detallesPago = {};
let productoEditando = null;
let productosFiltrados = [];
let escanerActivo = false;
let html5QrCode = null;

// ===== INICIALIZACIÓN REVOLUCIONARIA =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Calculadora Mágica Pro iniciada');
    inicializarAplicacion();
    configurarEventosRevolucionarios();
    cargarDatosIniciales();
    actualizarInterfazCompleta();
});

function inicializarAplicacion() {
    // Sistema de seguridad
    inicializarProteccion();
    
    // Sistema de inactividad
    inicializarSistemaInactividad();
    
    // Cargar datos iniciales
    cargarDatosIniciales();
    
    // Configurar PWA
    inicializarPWA();
    
    // Configurar escáner
    inicializarEscanner();
}

function configurarEventosRevolucionarios() {
    // Navegación por pestañas
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            cambiarPestaña(this.dataset.tab);
        });
    });

    // Eventos táctiles mejorados
    document.addEventListener('touchstart', manejarTouchStart, { passive: true });
    document.addEventListener('touchend', manejarTouchEnd, { passive: true });

    // Eventos de teclado para escáner
    document.addEventListener('keydown', manejarTecladoEscanner);

    // Eventos de formularios
    configurarEventosFormularios();

    // Eventos de búsqueda en tiempo real
    configurarBusquedaTiempoReal();

    // Gestos deslizantes
    configurarGestosDeslizantes();
}

// ===== SISTEMA DE PESTAÑAS REVOLUCIONARIO =====
function cambiarPestaña(tabId) {
    // Actualizar botones de pestañas
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');

    // Actualizar contenido
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabId).classList.add('active');

    // Efectos visuales
    mostrarToast(`Cambiado a: ${obtenerNombrePestaña(tabId)}`, 'success');
}

function obtenerNombrePestaña(tabId) {
    const nombres = {
        'calculator': 'Calculadora',
        'inventory': 'Inventario',
        'sales': 'Ventas',
        'reports': 'Reportes'
    };
    return nombres[tabId] || tabId;
}

// ===== SISTEMA DE ESCÁNER REVOLUCIONARIO =====
function inicializarEscanner() {
    if (typeof Html5QrcodeScanner !== 'undefined') {
        html5QrCode = new Html5QrcodeScanner(
            "qr-reader",
            { 
                fps: 10, 
                qrbox: { width: 250, height: 250 },
                supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_QR_CODE]
            },
            false
        );
    }
}

function toggleScanner() {
    const scannerContainer = document.getElementById('scannerContainer');
    const toggleBtn = document.querySelector('.scanner-toggle');
    
    if (!escanerActivo) {
        // Activar escáner
        if (html5QrCode) {
            html5QrCode.render(
                codigoEscaneado => {
                    procesarEscaneoRevolucionario(codigoEscaneado);
                    toggleScanner(); // Cerrar después de escanear
                },
                error => {
                    console.log('Error escaneo:', error);
                }
            );
        }
        scannerContainer.style.display = 'block';
        toggleBtn.textContent = '❌ Desactivar Cámara';
        escanerActivo = true;
    } else {
        // Desactivar escáner
        if (html5QrCode) {
            html5QrCode.clear();
        }
        scannerContainer.style.display = 'none';
        toggleBtn.textContent = '🎥 Activar Cámara';
        escanerActivo = false;
    }
}

function procesarEscaneoRevolucionario(codigo) {
    mostrarToast(`📷 Código escaneado: ${codigo}`, 'success');
    
    // Buscar producto
    const producto = buscarProductoPorCodigo(codigo);
    
    if (producto) {
        agregarProductoAlCarritoRevolucionario(producto);
        darFeedbackEscaneoExitoso();
    } else {
        mostrarSugerenciasInteligentes(codigo);
    }
}

function buscarProductoPorCodigo(codigo) {
    return productos.find(p => 
        p.codigoBarras?.toLowerCase() === codigo.toLowerCase() ||
        p.nombre?.toLowerCase() === codigo.toLowerCase() ||
        p.nombre?.toLowerCase().includes(codigo.toLowerCase())
    );
}

// ===== CARRITO DE VENTAS REVOLUCIONARIO =====
function agregarProductoAlCarritoRevolucionario(producto) {
    const itemExistente = carrito.find(item => 
        item.nombre === producto.nombre && item.unidad === 'unidad'
    );

    if (itemExistente) {
        // Actualizar cantidad
        itemExistente.cantidad += 1;
        recalcularSubtotal(itemExistente);
    } else {
        // Agregar nuevo item
        carrito.push({
            nombre: producto.nombre,
            descripcion: producto.descripcion,
            precioUnitarioBolivar: producto.precioUnitarioBolivar,
            precioUnitarioDolar: producto.precioUnitarioDolar,
            cantidad: 1,
            unidad: 'unidad',
            subtotal: producto.precioUnitarioBolivar,
            subtotalDolar: producto.precioUnitarioDolar,
            indexProducto: productos.findIndex(p => p.nombre === producto.nombre)
        });
    }

    guardarCarrito();
    actualizarCarritoRevolucionario();
    mostrarToast(`✅ ${producto.nombre} agregado al carrito`, 'success');
}

function actualizarCarritoRevolucionario() {
    const carritoBody = document.getElementById('carritoBody');
    const totalCarritoBs = document.getElementById('totalCarritoBs');
    const totalCarritoDolares = document.getElementById('totalCarritoDolares');

    if (!carritoBody) return;

    carritoBody.innerHTML = '';

    if (carrito.length === 0) {
        carritoBody.innerHTML = `
            <div class="empty-cart">
                <span>🛒</span>
                <p>El carrito está vacío</p>
            </div>
        `;
        if (totalCarritoBs) totalCarritoBs.textContent = 'Total: Bs 0,00';
        if (totalCarritoDolares) totalCarritoDolares.textContent = 'Total: $ 0,00';
        return;
    }

    let totalBs = 0;
    let totalDolares = 0;

    carrito.forEach((item, index) => {
        totalBs += item.subtotal;
        totalDolares += item.subtotalDolar;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.nombre}</div>
                <div class="cart-item-details">
                    <span>Bs ${item.precioUnitarioBolivar.toFixed(2)}</span>
                    <span>${item.unidad === 'gramo' ? `${item.cantidad}g` : `x${item.cantidad}`}</span>
                </div>
            </div>
            <div class="cart-item-actions">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="actualizarCantidadCarrito(${index}, -1)">-</button>
                    <span class="quantity-display">${item.unidad === 'gramo' ? `${item.cantidad}g` : item.cantidad}</span>
                    <button class="quantity-btn" onclick="actualizarCantidadCarrito(${index}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="eliminarDelCarrito(${index})">×</button>
            </div>
        `;
        carritoBody.appendChild(cartItem);
    });

    if (totalCarritoBs) totalCarritoBs.textContent = `Total: Bs ${redondear2Decimales(totalBs).toFixed(2)}`;
    if (totalCarritoDolares) totalCarritoDolares.textContent = `Total: $ ${redondear2Decimales(totalDolares).toFixed(2)}`;
}

// ===== SISTEMA DE BÚSQUEDA INTELIGENTE =====
function configurarBusquedaTiempoReal() {
    const buscarInput = document.getElementById('buscar');
    const codigoBarrasInput = document.getElementById('codigoBarrasInput');

    if (buscarInput) {
        let timeout;
        buscarInput.addEventListener('input', function() {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                buscarProductoInteligente(this.value);
            }, 300);
        });
    }

    if (codigoBarrasInput) {
        codigoBarrasInput.addEventListener('input', function() {
            mostrarSugerenciasEnTiempoReal(this.value);
        });
    }
}

function buscarProductoInteligente(termino) {
    if (!termino.trim()) {
        actualizarListaProductosRevolucionaria(productos);
        return;
    }

    const terminoLower = termino.toLowerCase();
    productosFiltrados = productos.filter(p =>
        (p.nombre || '').toLowerCase().includes(terminoLower) ||
        (p.descripcion || '').toLowerCase().includes(terminoLower) ||
        (p.codigoBarras && p.codigoBarras.toLowerCase().includes(terminoLower))
    );

    actualizarListaProductosRevolucionaria(productosFiltrados);
}

function actualizarListaProductosRevolucionaria(listaProductos) {
    const container = document.getElementById('productsListContainer');
    if (!container) return;

    container.innerHTML = '';

    if (listaProductos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span>📦</span>
                <p>No se encontraron productos</p>
            </div>
        `;
        return;
    }

    listaProductos.forEach((producto, index) => {
        const productItem = document.createElement('div');
        productItem.className = 'product-item';
        productItem.innerHTML = `
            <div class="product-header">
                <div class="product-name">${producto.nombre}</div>
                <div class="product-category">${producto.descripcion}</div>
            </div>
            <div class="product-details">
                <div class="detail-item">
                    <span class="detail-label">Precio</span>
                    <span class="detail-value">Bs ${producto.precioUnitarioBolivar.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Existencias</span>
                    <span class="detail-value ${producto.unidadesExistentes <= 5 ? 'inventario-bajo' : ''}">
                        ${producto.unidadesExistentes}
                    </span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Código</span>
                    <span class="detail-value">${producto.codigoBarras || 'N/A'}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Ganancia</span>
                    <span class="detail-value">${(producto.ganancia * 100).toFixed(0)}%</span>
                </div>
            </div>
            <div class="product-actions">
                <button class="btn-edit" onclick="editarProductoRevolucionario(${index})">✏️ Editar</button>
                <button class="btn-adjust" onclick="ajustarInventarioRevolucionario(${index})">📊 Ajustar</button>
                <button class="btn-delete" onclick="eliminarProductoRevolucionario(${index})">🗑️ Eliminar</button>
            </div>
        `;
        container.appendChild(productItem);
    });
}

// ===== SISTEMA DE MENÚ Y NAVEGACIÓN =====
function toggleMenu() {
    const menu = document.getElementById('sideMenu');
    const overlay = document.getElementById('menuOverlay');
    
    menu.classList.toggle('active');
    overlay.classList.toggle('active');
    
    // Prevenir scroll del body cuando el menú está abierto
    document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
}

function toggleFAB() {
    const fab = document.querySelector('.fab');
    const fabActions = document.querySelector('.fab-actions');
    
    fab.classList.toggle('active');
    fabActions.classList.toggle('active');
}

// ===== FUNCIONES DE PRODUCTOS REVOLUCIONARIAS =====
function guardarProducto() {
    const datos = obtenerDatosFormulario();
    
    if (!validarDatosProducto(datos)) return;
    
    if (productoEditando !== null) {
        actualizarProductoExistente(datos);
    } else {
        crearNuevoProducto(datos);
    }
    
    limpiarFormulario();
    actualizarInterfazCompleta();
    mostrarToast(`✅ Producto ${productoEditando !== null ? 'actualizado' : 'guardado'} exitosamente`, 'success');
}

function obtenerDatosFormulario() {
    return {
        nombre: document.getElementById('producto').value.trim(),
        codigoBarras: document.getElementById('codigoBarras').value.trim(),
        descripcion: document.getElementById('descripcion').value,
        costo: parseFloat(document.getElementById('costo').value),
        ganancia: parseFloat(document.getElementById('ganancia').value),
        unidadesPorCaja: parseFloat(document.getElementById('unidadesPorCaja').value),
        unidadesExistentes: parseFloat(document.getElementById('unidadesExistentes').value) || 0
    };
}

function validarDatosProducto(datos) {
    if (!datos.nombre || !datos.descripcion) {
        mostrarToast('❌ Complete el nombre y descripción del producto', 'error');
        return false;
    }
    
    if (!tasaBCVGuardada || tasaBCVGuardada <= 0) {
        mostrarToast('❌ Ingrese una tasa BCV válida', 'error');
        return false;
    }
    
    if (!datos.costo || !datos.ganancia || !datos.unidadesPorCaja) {
        mostrarToast('❌ Complete todos los campos requeridos', 'error');
        return false;
    }
    
    return true;
}

function calcularPrecioVenta() {
    const tasaBCV = parseFloat(document.getElementById('tasaBCV').value) || tasaBCVGuardada;
    const costo = parseFloat(document.getElementById('costo').value);
    const ganancia = parseFloat(document.getElementById('ganancia').value);
    const unidadesPorCaja = parseFloat(document.getElementById('unidadesPorCaja').value);

    if (!validarCalculoPrecio(tasaBCV, costo, ganancia, unidadesPorCaja)) return;

    const gananciaDecimal = ganancia / 100;
    const precioDolar = costo / (1 - gananciaDecimal);
    const precioBolivares = precioDolar * tasaBCV;
    const precioUnitarioDolar = redondear2Decimales(precioDolar / unidadesPorCaja);
    const precioUnitarioBolivar = redondear2Decimales(precioBolivares / unidadesPorCaja);

    mostrarResultadoPrecio(precioUnitarioDolar, precioUnitarioBolivar);
}

// ===== SISTEMA DE VENTAS REVOLUCIONARIO =====
function finalizarVenta() {
    if (carrito.length === 0) {
        mostrarToast('🛒 El carrito está vacío', 'warning');
        return;
    }

    const totalBs = carrito.reduce((sum, item) => sum + item.subtotal, 0);
    const totalDolares = carrito.reduce((sum, item) => sum + item.subtotalDolar, 0);

    document.getElementById('resumenTotalBs').textContent = `Total: Bs ${redondear2Decimales(totalBs).toFixed(2)}`;
    document.getElementById('resumenTotalDolares').textContent = `Total: $ ${redondear2Decimales(totalDolares).toFixed(2)}`;

    mostrarModal('modalPago');
}

function seleccionarMetodoPago(metodo) {
    metodoPagoSeleccionado = metodo;
    detallesPago = { metodo };
    
    const camposPago = document.getElementById('camposPago');
    camposPago.innerHTML = generarCamposPago(metodo);
    
    document.getElementById('detallesPago').style.display = 'block';
}

function generarCamposPago(metodo) {
    const totalBs = carrito.reduce((sum, i) => sum + i.subtotal, 0);
    
    switch(metodo) {
        case 'efectivo_bs':
        case 'efectivo_dolares':
            return `
                <div class="campo-pago">
                    <label>Monto recibido (${metodo === 'efectivo_bs' ? 'Bs' : '$'}):</label>
                    <input type="number" id="montoRecibido" placeholder="Ingrese monto" />
                </div>
                <div class="campo-pago">
                    <label>Cambio:</label>
                    <input type="text" id="cambioCalculado" readonly />
                </div>
            `;
        case 'pago_movil':
            return `
                <div class="campo-pago">
                    <label>Monto:</label>
                    <input type="number" id="montoPagoMovil" placeholder="Monto a pagar" />
                </div>
                <div class="campo-pago">
                    <label>Referencia:</label>
                    <input type="text" id="refPagoMovil" placeholder="Número de referencia" />
                </div>
                <div class="campo-pago">
                    <label>Banco:</label>
                    <input type="text" id="bancoPagoMovil" placeholder="Nombre del banco" />
                </div>
            `;
        default:
            return `
                <div class="campo-pago">
                    <label>Monto:</label>
                    <input type="number" id="montoPago" placeholder="Monto a pagar" />
                </div>
            `;
    }
}

// ===== UTILIDADES REVOLUCIONARIAS =====
function mostrarToast(mensaje, tipo = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    
    toast.className = `toast ${tipo}`;
    toast.innerHTML = `
        <span>${tipo === 'success' ? '✅' : tipo === 'error' ? '❌' : '⚠️'}</span>
        <span>${mensaje}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function redondear2Decimales(numero) {
    if (isNaN(numero)) return 0;
    return Math.round((numero + Number.EPSILON) * 100) / 100;
}

function mostrarModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'block';
    modal.classList.add('active');
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
    modal.classList.remove('active');
}

// ===== SISTEMA DE RESPALDO MEJORADO =====
function descargarBackup() {
    try {
        const backupData = {
            productos: productos,
            nombreEstablecimiento: nombreEstablecimiento,
            tasaBCV: tasaBCVGuardada,
            ventasDiarias: ventasDiarias,
            carrito: carrito,
            fechaBackup: new Date().toISOString(),
            version: '2.0'
        };

        const dataStr = JSON.stringify(backupData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `respaldo_calculadora_pro_${new Date().toISOString().slice(0, 10)}.json`;
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        mostrarToast('💾 Respaldo descargado exitosamente', 'success');
    } catch (error) {
        console.error('Error al descargar respaldo:', error);
        mostrarToast('❌ Error al descargar el respaldo', 'error');
    }
}

// ===== SISTEMA PWA =====
function inicializarPWA() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => console.log('SW registered'))
            .catch(error => console.log('SW registration failed'));
    }
}

// ===== GESTOS TÁCTILES =====
function configurarGestosDeslizantes() {
    let startX = 0;
    let startY = 0;

    document.addEventListener('touchstart', e => {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
    });

    document.addEventListener('touchend', e => {
        if (!startX || !startY) return;

        const endX = e.changedTouches[0].clientX;
        const endY = e.changedTouches[0].clientY;
        const diffX = startX - endX;
        const diffY = startY - endY;

        // Detectar deslizamiento horizontal (cambio de pestañas)
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
            cambiarPestañaPorGestos(diffX > 0);
        }

        startX = 0;
        startY = 0;
    });
}

function cambiarPestañaPorGestos(direccionDerecha) {
    const tabs = ['calculator', 'inventory', 'sales', 'reports'];
    const currentTab = document.querySelector('.tab-content.active').id;
    const currentIndex = tabs.indexOf(currentTab);
    
    let newIndex;
    if (direccionDerecha) {
        newIndex = currentIndex > 0 ? currentIndex - 1 : tabs.length - 1;
    } else {
        newIndex = currentIndex < tabs.length - 1 ? currentIndex + 1 : 0;
    }
    
    cambiarPestaña(tabs[newIndex]);
}

// ===== FUNCIONES DE ACTUALIZACIÓN =====
function actualizarInterfazCompleta() {
    actualizarListaProductosRevolucionaria(productos);
    actualizarCarritoRevolucionario();
    cargarDatosIniciales();
}

function cargarDatosIniciales() {
    const nombreElem = document.getElementById('nombreEstablecimiento');
    const tasaElem = document.getElementById('tasaBCV');
    
    if (nombreElem) nombreElem.value = nombreEstablecimiento;
    if (tasaElem) tasaElem.value = tasaBCVGuardada || '';
}

// ===== PROTECCIÓN Y SEGURIDAD =====
function inicializarProteccion() {
    // Protección contra F12 y herramientas de desarrollo
    document.addEventListener('keydown', function(e) {
        if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C'))) {
            e.preventDefault();
            mostrarAdvertenciaSeguridad();
        }
    });

    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        mostrarAdvertenciaSeguridad();
    });
}

function mostrarAdvertenciaSeguridad() {
    mostrarToast('⚠️ Acceso restringido - Uso no autorizado detectado', 'error');
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
        event.target.classList.remove('active');
    }
};

// ===== FUNCIONES GLOBALES PARA HTML =====
// Nota: Estas funciones deben mantenerse compatibles con el HTML existente
function toggleCopyrightNotice() {
    const notice = document.getElementById('copyrightNotice');
    notice.classList.toggle('active');
}

function guardarConfiguracion() {
    guardarNombreEstablecimiento();
    actualizarTasaBCV();
}

function iniciarEscaneo() {
    toggleScanner();
}

function agregarPorCodigoBarras() {
    const codigo = document.getElementById('codigoBarrasInput').value.trim();
    if (codigo) {
        procesarEscaneoRevolucionario(codigo);
        document.getElementById('codigoBarrasInput').value = '';
    }
}

// Mantener compatibilidad con funciones existentes
function guardarNombreEstablecimiento() {
    nombreEstablecimiento = document.getElementById('nombreEstablecimiento').value.trim();
    if (!nombreEstablecimiento) {
        mostrarToast('❌ Ingrese un nombre válido', 'error');
        return;
    }
    localStorage.setItem('nombreEstablecimiento', nombreEstablecimiento);
    mostrarToast(`✅ Nombre guardado: "${nombreEstablecimiento}"`, 'success');
}

function actualizarTasaBCV() {
    const nuevaTasa = parseFloat(document.getElementById('tasaBCV').value);

    if (!nuevaTasa || nuevaTasa <= 0) {
        mostrarToast('❌ Ingrese una tasa BCV válida', 'error');
        return;
    }

    tasaBCVGuardada = nuevaTasa;
    localStorage.setItem('tasaBCV', tasaBCVGuardada);

    // Recalcular precios de todos los productos
    productos.forEach(producto => {
        producto.precioUnitarioBolivar = producto.precioUnitarioDolar * nuevaTasa;
        producto.precioMayorBolivar = producto.precioMayorDolar * nuevaTasa;
    });

    localStorage.setItem('productos', JSON.stringify(productos));
    actualizarInterfazCompleta();
    mostrarToast(`✅ Tasa BCV actualizada a: ${nuevaTasa}`, 'success');
}

// Función de compatibilidad para cerrar modales específicos
function cerrarModalPago() { cerrarModal('modalPago'); }
function cerrarModalCategorias() { cerrarModal('modalCategorias'); }
function cerrarModalEtiquetas() { cerrarModal('modalEtiquetas'); }

console.log('🎉 CSS y JavaScript revolucionarios cargados exitosamente!');
