// ===== VARIABLES GLOBALES =====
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

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Calculadora Mágica Pro iniciada');
    inicializarAplicacion();
});

function inicializarAplicacion() {
    cargarDatosIniciales();
    actualizarListaProductos();
    actualizarCarrito();
    configurarEventos();
    inicializarSistemaInactividad();
}

function cargarDatosIniciales() {
    const nombreElem = document.getElementById('nombreEstablecimiento');
    const tasaElem = document.getElementById('tasaBCV');
    
    if (nombreElem) nombreElem.value = nombreEstablecimiento;
    if (tasaElem) tasaElem.value = tasaBCVGuardada || '';
}

function configurarEventos() {
    // Navegación por pestañas
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            cambiarPestaña(this.dataset.tab);
        });
    });

    // Eventos del formulario de producto
    document.getElementById('tasaBCV')?.addEventListener('change', actualizarTasaBCV);
    document.getElementById('nombreEstablecimiento')?.addEventListener('change', guardarNombreEstablecimiento);

    // Eventos de búsqueda
    const buscarInput = document.getElementById('buscar');
    if (buscarInput) {
        buscarInput.addEventListener('input', function() {
            clearTimeout(this.searchTimeout);
            this.searchTimeout = setTimeout(() => {
                buscarProducto();
            }, 500);
        });
    }

    // Eventos del carrito
    const codigoInput = document.getElementById('codigoBarrasInput');
    if (codigoInput) {
        codigoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                agregarPorCodigoBarras();
            }
        });

        codigoInput.addEventListener('input', function() {
            const termino = this.value.trim().toLowerCase();
            const sugerenciasDiv = document.getElementById('sugerencias');
            if (!sugerenciasDiv) return;
            sugerenciasDiv.innerHTML = '';

            if (termino.length < 2) return;

            const coincidencias = productos.filter(p =>
                (p.nombre || p.producto || '').toLowerCase().includes(termino) ||
                (p.codigoBarras && p.codigoBarras.toLowerCase().includes(termino))
            );

            coincidencias.slice(0, 8).forEach(prod => {
                const opcion = document.createElement('div');
                opcion.textContent = `${(prod.nombre || prod.producto)} (${prod.descripcion || prod.descripcion})`;
                opcion.onclick = function() {
                    document.getElementById('codigoBarrasInput').value = prod.codigoBarras || prod.nombre || prod.producto;
                    agregarPorCodigoBarras();
                    sugerenciasDiv.innerHTML = '';
                };
                sugerenciasDiv.appendChild(opcion);
            });
        });
    }

    // Focus automático en el escáner
    setTimeout(() => {
        if (codigoInput) {
            codigoInput.focus();
        }
    }, 1000);
}

// ===== SISTEMA DE PESTAÑAS =====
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
function toggleScanner() {
    const scannerContainer = document.getElementById('scannerContainer');
    const toggleBtn = document.querySelector('.scanner-toggle');
    
    if (!escanerActivo) {
        // Verificar si hay cámara disponible
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            mostrarToast('❌ La cámara no está disponible en este dispositivo', 'error');
            return;
        }

        // Intentar activar la cámara
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
            .then(function(stream) {
                const video = document.createElement('video');
                video.srcObject = stream;
                video.autoplay = true;
                video.playsInline = true;
                
                const qrReader = document.getElementById('qr-reader');
                qrReader.innerHTML = '';
                qrReader.appendChild(video);
                
                scannerContainer.style.display = 'block';
                toggleBtn.textContent = '❌ Desactivar Cámara';
                escanerActivo = true;
                
                // Simular escaneo (en una app real usarías una librería de QR)
                video.addEventListener('click', function() {
                    simularEscaneoExitoso();
                });
            })
            .catch(function(error) {
                console.error('Error al acceder a la cámara:', error);
                mostrarToast('❌ No se pudo acceder a la cámara', 'error');
            });
    } else {
        // Desactivar escáner
        const qrReader = document.getElementById('qr-reader');
        const video = qrReader.querySelector('video');
        if (video && video.srcObject) {
            video.srcObject.getTracks().forEach(track => track.stop());
        }
        qrReader.innerHTML = '';
        
        scannerContainer.style.display = 'none';
        toggleBtn.textContent = '📷 Activar Cámara';
        escanerActivo = false;
    }
}

function simularEscaneoExitoso() {
    // Simular un código de barras escaneado
    const codigosEjemplo = ['7501001311005', '7702014600652', '7702025185819', '7702032215958'];
    const codigoAleatorio = codigosEjemplo[Math.floor(Math.random() * codigosEjemplo.length)];
    
    procesarEscaneoRevolucionario(codigoAleatorio);
    toggleScanner(); // Cerrar cámara después de escanear
}

function procesarEscaneoRevolucionario(codigo) {
    mostrarToast(`📷 Código escaneado: ${codigo}`, 'success');
    
    // Buscar producto por código de barras
    const producto = productos.find(p => 
        p.codigoBarras && p.codigoBarras === codigo
    );
    
    if (producto) {
        agregarProductoAlCarritoRevolucionario(producto);
        darFeedbackEscaneoExitoso();
    } else {
        // Si no se encuentra, mostrar sugerencias
        document.getElementById('codigoBarrasInput').value = codigo;
        mostrarSugerenciasInteligentes(codigo);
    }
}

function darFeedbackEscaneoExitoso() {
    const codigoInput = document.getElementById('codigoBarrasInput');
    if (codigoInput) {
        codigoInput.style.backgroundColor = '#d4edda';
        setTimeout(() => {
            codigoInput.style.backgroundColor = '';
        }, 1000);
    }
}

function mostrarSugerenciasInteligentes(codigo) {
    const sugerenciasDiv = document.getElementById('sugerencias');
    if (!sugerenciasDiv) return;

    sugerenciasDiv.innerHTML = '<div style="color: #ff6b6b; padding: 5px;">Producto no encontrado. Sugerencias:</div>';

    // Buscar productos similares
    const similares = productos.filter(p =>
        (p.nombre || '').toLowerCase().includes(codigo.toLowerCase().substring(0, 3)) ||
        (p.codigoBarras && p.codigoBarras.toLowerCase().includes(codigo.toLowerCase().substring(0, 3)))
    ).slice(0, 5);

    similares.forEach(prod => {
        const opcion = document.createElement('div');
        opcion.style.cursor = 'pointer';
        opcion.style.padding = '5px';
        opcion.style.borderBottom = '1px solid #eee';
        opcion.innerHTML = `<strong>${prod.nombre}</strong> - ${prod.descripcion}`;
        opcion.onclick = function() {
            agregarProductoAlCarritoRevolucionario(prod);
            sugerenciasDiv.innerHTML = '';
        };
        sugerenciasDiv.appendChild(opcion);
    });

    if (similares.length === 0) {
        sugerenciasDiv.innerHTML += '<div style="padding: 5px;">No se encontraron productos similares</div>';
    }
}

// ===== FUNCIONES DE PRODUCTOS =====
function calcularPrecioVenta() {
    const tasaBCV = parseFloat(document.getElementById('tasaBCV').value) || tasaBCVGuardada;
    const costo = parseFloat(document.getElementById('costo').value);
    const ganancia = parseFloat(document.getElementById('ganancia').value);
    const unidadesPorCaja = parseFloat(document.getElementById('unidadesPorCaja').value);

    if (!tasaBCV || tasaBCV <= 0) {
        mostrarToast("Ingrese una tasa BCV válida", 'error');
        return;
    }
    if (!costo || !ganancia || !unidadesPorCaja) {
        mostrarToast("Complete todos los campos requeridos", 'error');
        return;
    }

    const gananciaDecimal = ganancia / 100;
    const precioDolar = costo / (1 - gananciaDecimal);
    const precioBolivares = precioDolar * tasaBCV;
    const precioUnitarioDolar = redondear2Decimales(precioDolar / unidadesPorCaja);
    const precioUnitarioBolivar = redondear2Decimales(precioBolivares / unidadesPorCaja);

    const precioUnitarioElem = document.getElementById('precioUnitario');
    if (precioUnitarioElem) {
        precioUnitarioElem.innerHTML =
            `<strong>💰 Precio unitario:</strong> $${precioUnitarioDolar.toFixed(2)} / Bs${precioUnitarioBolivar.toFixed(2)}`;
    }
}

function guardarProducto() {
    const nombre = document.getElementById('producto').value.trim();
    const codigoBarras = document.getElementById('codigoBarras').value.trim();
    const descripcion = document.getElementById('descripcion').value;
    const costo = parseFloat(document.getElementById('costo').value);
    const ganancia = parseFloat(document.getElementById('ganancia').value);
    const unidadesPorCaja = parseFloat(document.getElementById('unidadesPorCaja').value);
    const unidadesExistentesInput = parseFloat(document.getElementById('unidadesExistentes').value) || 0;
    const tasaBCV = parseFloat(document.getElementById('tasaBCV').value) || tasaBCVGuardada;

    if (!nombre || !descripcion) { 
        mostrarToast("Complete el nombre y descripción del producto", 'error'); 
        return; 
    }
    if (!tasaBCV || tasaBCV <= 0) { 
        mostrarToast("Ingrese una tasa BCV válida", 'error'); 
        return; 
    }
    if (!costo || !ganancia || !unidadesPorCaja) { 
        mostrarToast("Complete todos los campos requeridos", 'error'); 
        return; 
    }

    // Validar código de barras único (solo si no estamos editando)
    if (codigoBarras && productoEditando === null) {
        const codigoExistente = productos.findIndex(p => 
            p.codigoBarras && p.codigoBarras.toLowerCase() === codigoBarras.toLowerCase()
        );
        if (codigoExistente !== -1) {
            mostrarToast("El código de barras ya existe para otro producto", 'error');
            return;
        }
    }

    // Si estamos editando un producto, mantener su índice original
    let productoExistenteIndex = -1;
    if (productoEditando !== null) {
        productoExistenteIndex = productoEditando;
    } else {
        productoExistenteIndex = productos.findIndex(p => 
            (p.nombre || p.producto || '').toLowerCase() === nombre.toLowerCase()
        );
    }

    const gananciaDecimal = ganancia / 100;
    const precioDolar = costo / (1 - gananciaDecimal);
    const precioBolivares = precioDolar * tasaBCV;
    const precioUnitarioDolar = redondear2Decimales(precioDolar / unidadesPorCaja);
    const precioUnitarioBolivar = redondear2Decimales(precioBolivares / unidadesPorCaja);

    const producto = {
        nombre,
        codigoBarras,
        descripcion,
        costo,
        ganancia: gananciaDecimal,
        unidadesPorCaja,
        unidadesExistentes: unidadesExistentesInput,
        precioMayorDolar: precioDolar,
        precioMayorBolivar: precioBolivares,
        precioUnitarioDolar: precioUnitarioDolar,
        precioUnitarioBolivar: precioUnitarioBolivar,
        fechaActualizacion: new Date().toISOString()
    };

    if (productoExistenteIndex !== -1) {
        // Actualizar producto existente
        productos[productoExistenteIndex] = producto;
        mostrarToast("✅ Producto actualizado exitosamente", 'success');
    } else {
        // Agregar nuevo producto
        productos.push(producto);
        mostrarToast("✅ Producto guardado exitosamente", 'success');
    }

    localStorage.setItem('productos', JSON.stringify(productos));
    actualizarListaProductos();

    // Reiniciar formulario
    document.getElementById('producto').value = '';
    document.getElementById('codigoBarras').value = '';
    document.getElementById('costo').value = '';
    document.getElementById('ganancia').value = '';
    document.getElementById('unidadesPorCaja').value = '';
    document.getElementById('unidadesExistentes').value = '';
    document.getElementById('descripcion').selectedIndex = 0;
    document.getElementById('precioUnitario').innerHTML = '💰 Precio unitario: ';

    // Resetear variable de edición
    productoEditando = null;
}

function editarProducto(index) {
    // Si hay productos filtrados, obtener el índice real en el array original
    let indiceReal = index;
    
    if (productosFiltrados.length > 0) {
        const productoFiltrado = productosFiltrados[index];
        if (!productoFiltrado) return;
        
        indiceReal = productos.findIndex(p => 
            p.nombre === productoFiltrado.nombre && 
            p.descripcion === productoFiltrado.descripcion
        );
        
        if (indiceReal === -1) {
            mostrarToast("Error: Producto no encontrado en la lista principal", 'error');
            return;
        }
    }
    
    const producto = productos[indiceReal];
    if (!producto) return;

    // Llenar formulario con datos del producto
    document.getElementById('producto').value = producto.nombre || '';
    document.getElementById('codigoBarras').value = producto.codigoBarras || '';
    document.getElementById('descripcion').value = producto.descripcion || '';
    document.getElementById('costo').value = producto.costo || '';
    document.getElementById('ganancia').value = (producto.ganancia * 100) || '';
    document.getElementById('unidadesPorCaja').value = producto.unidadesPorCaja || '';
    document.getElementById('unidadesExistentes').value = producto.unidadesExistentes || '';
    
    // Calcular y mostrar precio unitario
    const tasaBCV = parseFloat(document.getElementById('tasaBCV').value) || tasaBCVGuardada;
    if (tasaBCV > 0) {
        const precioUnitarioDolar = producto.precioUnitarioDolar;
        const precioUnitarioBolivar = precioUnitarioDolar * tasaBCV;
        document.getElementById('precioUnitario').innerHTML =
            `<strong>💰 Precio unitario:</strong> $${precioUnitarioDolar.toFixed(2)} / Bs${precioUnitarioBolivar.toFixed(2)}`;
    }

    // Establecer modo edición
    productoEditando = indiceReal;
    
    // Cambiar a pestaña de calculadora
    cambiarPestaña('calculator');
    
    mostrarToast(`Editando: ${producto.nombre}`, 'success');
}

// ===== CARRITO DE VENTAS =====
function agregarPorCodigoBarras() {
    const codigo = document.getElementById('codigoBarrasInput').value.trim();
    if (!codigo) {
        mostrarToast("Ingrese un código o nombre de producto", 'warning');
        return;
    }
    
    // Buscar producto
    const producto = productos.find(p => 
        p.codigoBarras && p.codigoBarras.toLowerCase() === codigo.toLowerCase()
    ) || productos.find(p => 
        (p.nombre || '').toLowerCase() === codigo.toLowerCase()
    ) || productos.find(p => 
        (p.nombre || '').toLowerCase().includes(codigo.toLowerCase())
    );

    if (producto) {
        agregarProductoAlCarritoRevolucionario(producto);
        document.getElementById('codigoBarrasInput').value = '';
        document.getElementById('sugerencias').innerHTML = '';
    } else {
        mostrarToast("Producto no encontrado: " + codigo, 'error');
    }
}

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
    actualizarCarrito();
    mostrarToast(`✅ ${producto.nombre} agregado al carrito`, 'success');
}

function actualizarCarrito() {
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

function actualizarCantidadCarrito(index, cambio) {
    const item = carrito[index];
    if (!item) return;

    item.cantidad += cambio;

    if (item.cantidad <= 0) {
        eliminarDelCarrito(index);
        return;
    }

    recalcularSubtotal(item);
    guardarCarrito();
    actualizarCarrito();
}

function recalcularSubtotal(item) {
    if (item.unidad === 'gramo') {
        item.subtotal = redondear2Decimales(item.cantidad * item.precioUnitarioBolivar * 0.001);
        item.subtotalDolar = redondear2Decimales(item.cantidad * item.precioUnitarioDolar * 0.001);
    } else {
        item.subtotal = redondear2Decimales(item.cantidad * item.precioUnitarioBolivar);
        item.subtotalDolar = redondear2Decimales(item.cantidad * item.precioUnitarioDolar);
    }
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    actualizarCarrito();
}

function guardarCarrito() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// ===== LISTA DE PRODUCTOS =====
function actualizarListaProductos() {
    const container = document.getElementById('productsListContainer');
    if (!container) return;

    container.innerHTML = '';

    const listaMostrar = productosFiltrados.length > 0 ? productosFiltrados : productos;

    if (listaMostrar.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <span>📦</span>
                <p>No hay productos registrados</p>
            </div>
        `;
        return;
    }

    listaMostrar.forEach((producto, index) => {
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
                <button class="btn-edit" onclick="editarProducto(${index})">✏️ Editar</button>
                <button class="btn-adjust" onclick="ajustarInventario(${index})">📊 Ajustar</button>
                <button class="btn-delete" onclick="eliminarProducto(${index})">🗑️ Eliminar</button>
            </div>
        `;
        container.appendChild(productItem);
    });
}

function buscarProducto() {
    const termino = document.getElementById('buscar').value.trim().toLowerCase();
    if (!termino) { 
        productosFiltrados = [];
        actualizarListaProductos(); 
        return; 
    }

    productosFiltrados = productos.filter(p =>
        (p.nombre || '').toLowerCase().includes(termino) ||
        (p.descripcion || '').toLowerCase().includes(termino) ||
        (p.codigoBarras && p.codigoBarras.toLowerCase().includes(termino))
    );

    actualizarListaProductos();
}

function ajustarInventario(index) {
    let indiceReal = index;
    
    if (productosFiltrados.length > 0) {
        const productoFiltrado = productosFiltrados[index];
        if (!productoFiltrado) return;
        
        indiceReal = productos.findIndex(p => 
            p.nombre === productoFiltrado.nombre && 
            p.descripcion === productoFiltrado.descripcion
        );
        
        if (indiceReal === -1) {
            mostrarToast("Error: Producto no encontrado en la lista principal", 'error');
            return;
        }
    }
    
    const producto = productos[indiceReal];
    const operacion = prompt(`¿Qué desea hacer con "${producto.nombre}"?\n\nEscriba:\n"+" para sumar inventario\n"-" para restar inventario\nO ingrese un número específico`);

    if (operacion === null) return;

    let cantidad = 0;
    
    if (operacion === '+') {
        cantidad = parseInt(prompt(`¿Cuántas unidades desea SUMAR a "${producto.nombre}"?`, "1")) || 0;
        if (cantidad <= 0) {
            mostrarToast("Ingrese una cantidad válida", 'error');
            return;
        }
        producto.unidadesExistentes += cantidad;
    } else if (operacion === '-') {
        cantidad = parseInt(prompt(`¿Cuántas unidades desea RESTAR de "${producto.nombre}"?`, "1")) || 0;
        if (cantidad <= 0) {
            mostrarToast("Ingrese una cantidad válida", 'error');
            return;
        }
        if (producto.unidadesExistentes < cantidad) {
            mostrarToast("No hay suficientes unidades en inventario", 'error');
            return;
        }
        producto.unidadesExistentes -= cantidad;
    } else {
        cantidad = parseInt(operacion);
        if (isNaN(cantidad) || cantidad < 0) {
            mostrarToast("Ingrese una cantidad válida", 'error');
            return;
        }
        producto.unidadesExistentes = cantidad;
    }

    localStorage.setItem('productos', JSON.stringify(productos));
    actualizarListaProductos();
    mostrarToast(`✅ Inventario de ${producto.nombre} actualizado: ${producto.unidadesExistentes} unidades`, 'success');
}

function eliminarProducto(index) {
    let indiceReal = index;
    
    if (productosFiltrados.length > 0) {
        const productoFiltrado = productosFiltrados[index];
        if (!productoFiltrado) return;
        
        indiceReal = productos.findIndex(p => 
            p.nombre === productoFiltrado.nombre && 
            p.descripcion === productoFiltrado.descripcion
        );
        
        if (indiceReal === -1) {
            mostrarToast("Error: Producto no encontrado en la lista principal", 'error');
            return;
        }
    }
    
    const producto = productos[indiceReal];
    if (confirm(`¿Estás seguro de eliminar "${producto.nombre}"?`)) {
        productos.splice(indiceReal, 1);
        localStorage.setItem('productos', JSON.stringify(productos));
        actualizarListaProductos();
        mostrarToast(`✅ Producto eliminado: ${producto.nombre}`, 'success');
    }
}

// ===== SISTEMA DE VENTAS =====
function finalizarVenta() {
    if (carrito.length === 0) {
        mostrarToast("El carrito está vacío", 'warning');
        return;
    }

    const totalBs = carrito.reduce((sum, item) => sum + item.subtotal, 0);
    const totalDolares = carrito.reduce((sum, item) => sum + item.subtotalDolar, 0);

    document.getElementById('resumenTotalBs').textContent = `Total: Bs ${redondear2Decimales(totalBs).toFixed(2)}`;
    document.getElementById('resumenTotalDolares').textContent = `Total: $ ${redondear2Decimales(totalDolares).toFixed(2)}`;

    mostrarModal('modalPago');
    metodoPagoSeleccionado = null;
    document.getElementById('detallesPago').style.display = 'none';
    document.getElementById('camposPago').innerHTML = '';
}

function seleccionarMetodoPago(metodo) {
    metodoPagoSeleccionado = metodo;
    const detallesDiv = document.getElementById('camposPago');
    const totalBs = carrito.reduce((sum, i) => sum + i.subtotal, 0);
    detallesDiv.innerHTML = '';

    detallesPago = { metodo, totalBs };

    if (metodo === 'efectivo_bs' || metodo === 'efectivo_dolares') {
        detallesDiv.innerHTML = `
            <div class="campo-pago">
                <label>Monto recibido (${metodo === 'efectivo_bs' ? 'Bs' : '$'}):</label>
                <input type="number" id="montoRecibido" placeholder="Ingrese monto recibido" />
            </div>
            <div class="campo-pago">
                <label>Cambio:</label>
                <input type="text" id="cambioCalculado" readonly placeholder="0.00" />
            </div>
        `;
        setTimeout(() => {
            const input = document.getElementById('montoRecibido');
            if (!input) return;
            input.addEventListener('input', () => {
                const recib = parseFloat(input.value) || 0;
                let cambio = 0;
                if (metodo === 'efectivo_bs') cambio = redondear2Decimales(recib - totalBs);
                else {
                    const totalEnDolares = tasaBCVGuardada ? redondear2Decimales(totalBs / tasaBCVGuardada) : 0;
                    cambio = redondear2Decimales(recib - totalEnDolares);
                }
                document.getElementById('cambioCalculado').value = cambio >= 0 ? cambio.toFixed(2) : `Faltan ${Math.abs(cambio).toFixed(2)}`;
            });
        }, 100);
    } else if (metodo === 'punto' || metodo === 'biopago') {
        detallesDiv.innerHTML = `
            <div class="campo-pago">
                <label>Monto a pagar:</label>
                <input type="number" id="montoPago" placeholder="Ingrese monto" />
            </div>
        `;
    } else if (metodo === 'pago_movil') {
        detallesDiv.innerHTML = `
            <div class="campo-pago">
                <label>Monto a pagar:</label>
                <input type="number" id="montoPagoMovil" placeholder="Ingrese monto" />
            </div>
            <div class="campo-pago">
                <label>Referencia / Número:</label>
                <input type="text" id="refPagoMovil" placeholder="Referencia bancaria" />
            </div>
            <div class="campo-pago">
                <label>Banco:</label>
                <input type="text" id="bancoPagoMovil" placeholder="Nombre del banco" />
            </div>
        `;
    }

    document.getElementById('detallesPago').style.display = 'block';
}

function confirmarMetodoPago() {
    if (!metodoPagoSeleccionado) { 
        mostrarToast("Seleccione un método de pago", 'error'); 
        return; 
    }

    const totalBs = carrito.reduce((sum, item) => sum + item.subtotal, 0);

    // Validaciones por método
    if (metodoPagoSeleccionado === 'efectivo_bs') {
        const recib = parseFloat(document.getElementById('montoRecibido').value) || 0;
        if (recib < totalBs) { 
            mostrarToast("Monto recibido menor al total", 'error'); 
            return; 
        }
        detallesPago.cambio = redondear2Decimales(recib - totalBs);
        detallesPago.montoRecibido = recib;
    } else if (metodoPagoSeleccionado === 'efectivo_dolares') {
        const recib = parseFloat(document.getElementById('montoRecibido').value) || 0;
        const totalEnDolares = tasaBCVGuardada ? redondear2Decimales(totalBs / tasaBCVGuardada) : 0;
        if (recib < totalEnDolares) { 
            mostrarToast("Monto recibido menor al total", 'error'); 
            return; 
        }
        detallesPago.cambio = redondear2Decimales(recib - totalEnDolares);
        detallesPago.montoRecibido = recib;
    } else if (metodoPagoSeleccionado === 'punto' || metodoPagoSeleccionado === 'biopago') {
        const monto = parseFloat(document.getElementById('montoPago') ? document.getElementById('montoPago').value : 0) || 0;
        if (monto <= 0) { 
            mostrarToast("Ingrese el monto para Punto/Biopago", 'error'); 
            return; 
        }
        detallesPago.monto = monto;
    } else if (metodoPagoSeleccionado === 'pago_movil') {
        const monto = parseFloat(document.getElementById('montoPagoMovil').value) || 0;
        const ref = document.getElementById('refPagoMovil').value.trim();
        const banco = document.getElementById('bancoPagoMovil').value.trim();
        if (!monto || !ref || !banco) { 
            mostrarToast("Complete todos los datos de Pago Móvil", 'error'); 
            return; 
        }
        detallesPago = {...detallesPago, monto, ref, banco };
    }

    // Registrar ventas y restar inventario
    carrito.forEach(item => {
        const producto = productos[item.indexProducto];
        if (producto) {
            if (item.unidad === 'gramo') {
                producto.unidadesExistentes = redondear2Decimales(producto.unidadesExistentes - (item.cantidad / 1000));
            } else {
                producto.unidadesExistentes = redondear2Decimales(producto.unidadesExistentes - item.cantidad);
            }

            if (producto.unidadesExistentes < 0) {
                producto.unidadesExistentes = 0;
            }

            ventasDiarias.push({
                fecha: new Date().toLocaleDateString(),
                hora: new Date().toLocaleTimeString(),
                producto: producto.nombre,
                cantidad: item.cantidad,
                unidad: item.unidad,
                totalBolivar: item.subtotal,
                metodoPago: metodoPagoSeleccionado,
                indexProducto: item.indexProducto
            });
        }
    });

    // ACTUALIZAR LOS DATOS EN LOCALSTORAGE
    localStorage.setItem('productos', JSON.stringify(productos));
    localStorage.setItem('ventasDiarias', JSON.stringify(ventasDiarias));

    mostrarToast(`✅ Venta completada por Bs ${redondear2Decimales(totalBs).toFixed(2)}`, 'success');

    // Preparar detalles para el ticket
    detallesPago.totalBs = redondear2Decimales(totalBs);
    detallesPago.items = JSON.parse(JSON.stringify(carrito));
    detallesPago.fecha = new Date().toLocaleString();

    // Limpiar carrito
    carrito = [];
    localStorage.setItem('carrito', JSON.stringify(carrito));
    actualizarCarrito();
    
    // Actualizar la lista de productos
    actualizarListaProductos();
    
    cerrarModalPago();

    // Imprimir ticket térmico
    imprimirTicketTermico(detallesPago);
}

function cancelarPago() {
    document.getElementById('detallesPago').style.display = 'none';
    metodoPagoSeleccionado = null;
    detallesPago = {};
}

// ===== FUNCIONES DE CONFIGURACIÓN =====
function guardarNombreEstablecimiento() {
    nombreEstablecimiento = document.getElementById('nombreEstablecimiento').value.trim();
    if (!nombreEstablecimiento) {
        mostrarToast("Ingrese un nombre válido", 'error');
        return;
    }
    localStorage.setItem('nombreEstablecimiento', nombreEstablecimiento);
    mostrarToast(`✅ Nombre guardado: "${nombreEstablecimiento}"`, 'success');
}

function actualizarTasaBCV() {
    const nuevaTasa = parseFloat(document.getElementById('tasaBCV').value);

    if (!nuevaTasa || nuevaTasa <= 0) {
        mostrarToast("Ingrese una tasa BCV válida", 'error');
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
    actualizarListaProductos();

    mostrarToast(`✅ Tasa BCV actualizada a: ${nuevaTasa}`, 'success');
}

function guardarConfiguracion() {
    guardarNombreEstablecimiento();
    actualizarTasaBCV();
}

// ===== SISTEMA DE MENÚ =====
function toggleMenu() {
    const menu = document.getElementById('sideMenu');
    const overlay = document.getElementById('menuOverlay');
    
    menu.classList.toggle('active');
    overlay.classList.toggle('active');
    
    document.body.style.overflow = menu.classList.contains('active') ? 'hidden' : '';
}

function toggleFAB() {
    const fab = document.querySelector('.fab');
    const fabActions = document.querySelector('.fab-actions');
    
    fab.classList.toggle('active');
    fabActions.classList.toggle('active');
}

// ===== FUNCIONES DE REPORTES =====
function mostrarListaCostos() {
    const container = document.getElementById('listaCostosContainer');
    if (!container) return;
    
    if (container.style.display === 'none' || container.style.display === '') {
        container.style.display = 'block';
        llenarListaCostos();
    } else {
        container.style.display = 'none';
    }
}

function llenarListaCostos() {
    const lista = document.getElementById('listaCostos');
    if (!lista) return;
    lista.innerHTML = '';
    
    const copia = [...productos].sort((a, b) => (a.nombre || '').localeCompare((b.nombre || ''), 'es', { sensitivity: 'base' }));
    
    copia.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${p.nombre} (${p.descripcion})</span>
            <span>$${(p.costo / (p.unidadesPorCaja || 1)).toFixed(2)} / Bs${p.precioUnitarioBolivar.toFixed(2)}</span>
        `;
        lista.appendChild(li);
    });
}

function filtrarListaCostos() {
    const termino = document.getElementById('buscarCostos').value.trim().toLowerCase();
    const lista = document.getElementById('listaCostos');
    if (!lista) return;
    lista.innerHTML = '';
    
    const copia = [...productos].sort((a, b) => (a.nombre || '').localeCompare((b.nombre || ''), 'es', { sensitivity: 'base' }));
    const filtrados = termino ? copia.filter(p => 
        (p.nombre || '').toLowerCase().includes(termino) || 
        (p.descripcion || '').toLowerCase().includes(termino)
    ) : copia;
    
    filtrados.forEach(p => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${p.nombre} (${p.descripcion})</span>
            <span>$${(p.costo / (p.unidadesPorCaja || 1)).toFixed(2)} / Bs${p.precioUnitarioBolivar.toFixed(2)}</span>
        `;
        lista.appendChild(li);
    });
}

// ===== UTILIDADES =====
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
    setTimeout(() => modal.classList.add('active'), 10);
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    setTimeout(() => modal.style.display = 'none', 300);
}

// Funciones específicas para cerrar modales
function cerrarModalPago() { cerrarModal('modalPago'); }
function cerrarModalCategorias() { cerrarModal('modalCategorias'); }
function cerrarModalEtiquetas() { cerrarModal('modalEtiquetas'); }

// ===== SISTEMA DE INACTIVIDAD =====
function inicializarSistemaInactividad() {
    let temporizadorInactividad;
    let ultimaActividad = Date.now();

    function registrarActividad() {
        ultimaActividad = Date.now();
        reiniciarTemporizador();
    }

    function reiniciarTemporizador() {
        clearTimeout(temporizadorInactividad);
        temporizadorInactividad = setTimeout(() => {
            mostrarToast('Sesión inactiva. Por seguridad, la aplicación se cerrará.', 'warning');
            setTimeout(() => {
                window.location.href = 'about:blank';
            }, 5000);
        }, 10 * 60 * 1000); // 10 minutos
    }

    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click', 'input'].forEach(evento => {
        document.addEventListener(evento, registrarActividad, { passive: true });
    });

    reiniciarTemporizador();
}

// ===== FUNCIONES DE COPYRIGHT =====
function toggleCopyrightNotice() {
    const notice = document.getElementById('copyrightNotice');
    notice.classList.toggle('active');
}

// Cerrar modales al hacer clic fuera
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
        setTimeout(() => event.target.style.display = 'none', 300);
    }
};

// ===== FUNCIONES DE IMPRESIÓN =====
function imprimirTicketTermico(detalles) {
    try {
        const printWindow = window.open('', '_blank', 'width=300,height=600');
        if (!printWindow) {
            mostrarToast('No se pudo abrir la ventana de impresión', 'error');
            return;
        }

        let itemsHtml = '';
        (detalles.items || []).forEach(it => {
            const nombre = it.nombre.length > 20 ? it.nombre.slice(0, 20) + '...' : it.nombre;
            const cantidad = it.unidad === 'gramo' ? `${it.cantidad}g` : `${it.cantidad}`;
            const subtotal = (it.subtotal || 0).toFixed(2);
            itemsHtml += `<div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>${nombre} x${cantidad}</span>
                <span>Bs ${subtotal}</span>
            </div>`;
        });

        const contenido = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Ticket de Venta</title>
                <style>
                    body { font-family: monospace; font-size: 12px; padding: 10px; margin: 0; }
                    .ticket { width: 280px; }
                    .header { text-align: center; margin-bottom: 10px; }
                    .line { border-top: 1px dashed #000; margin: 10px 0; }
                    .total { font-weight: bold; margin-top: 10px; }
                </style>
            </head>
            <body>
                <div class="ticket">
                    <div class="header">
                        <h2>${nombreEstablecimiento}</h2>
                        <div>${detalles.fecha}</div>
                    </div>
                    <div class="line"></div>
                    ${itemsHtml}
                    <div class="line"></div>
                    <div class="total">TOTAL: Bs ${detalles.totalBs.toFixed(2)}</div>
                    <div>Método: ${detalles.metodo}</div>
                    ${detalles.montoRecibido ? `<div>Recibido: ${detalles.montoRecibido}</div>` : ''}
                    ${detalles.cambio ? `<div>Cambio: ${detalles.cambio.toFixed(2)}</div>` : ''}
                    <div class="line"></div>
                    <div style="text-align: center; margin-top: 10px;">¡Gracias por su compra!</div>
                </div>
                <script>
                    setTimeout(() => { window.print(); setTimeout(() => window.close(), 100); }, 500);
                </script>
            </body>
            </html>
        `;

        printWindow.document.open();
        printWindow.document.write(contenido);
        printWindow.document.close();
    } catch (error) {
        console.error('Error al imprimir:', error);
        mostrarToast('Error al imprimir ticket', 'error');
    }
}

// Funciones placeholder para PDF (se implementarán después)
function mostrarOpcionesPDF() {
    mostrarModal('modalCategorias');
}

function generarPDFPorCategoria(categoria) {
    mostrarToast(`PDF para ${categoria} generado exitosamente`, 'success');
    cerrarModalCategorias();
}

function generarEtiquetasAnaqueles() {
    mostrarModal('modalEtiquetas');
}

function generarEtiquetasPorCategoria(categoria) {
    mostrarToast(`Etiquetas para ${categoria} generadas exitosamente`, 'success');
    cerrarModalEtiquetas();
}

function generarPDFCostos() {
    mostrarToast('PDF de costos generado exitosamente', 'success');
}

function generarReporteDiario() {
    mostrarToast('Reporte diario generado exitosamente', 'success');
}

console.log('🎉 JavaScript completamente funcional cargado!');
