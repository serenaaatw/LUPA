
const PLACEHOLDER_B64 = "https://via.placeholder.com/150";
const LOGO_B64 = "./img/logo.png";
/* ============================================================
   LUPA – Gestión de Costos | app.js
   Almacenamiento: localStorage
   ============================================================ */

'use strict';

// ─── Constantes de localStorage ────────────────────────────
const LS_PRODUCTOS  = 'lupa_productos';
const LS_VENTAS_HOY = 'lupa_ventas_hoy';
const LS_HISTORIAL  = 'lupa_historial';
const LS_THEME      = 'lupa_theme';

// ─── Estado global ──────────────────────────────────────────
let productos  = [];
let ventasHoy  = [];
let historial  = [];
let editingId  = null;
let confirmCallback = null;

// ─── Bootstrap instances ────────────────────────────────────
let productModalBS  = null;
let cierreModalBS   = null;
let confirmModalBS  = null;
let detalleModalBS  = null;

// ═══════════════════════════════════════════════════════════
// INICIALIZACIÓN
// ═══════════════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  loadData();
  initTheme();
  initModals();
  setFechaHoy();
  renderHomeStats();
  renderProductos();
  renderVentas();
  renderResumen();
  renderCompras();

  // Logo
  document.getElementById('navLogo').src   = LOGO_B64;
  document.getElementById('homeLogo').src  = LOGO_B64;

  // Cerrar dropdown de búsqueda al hacer clic fuera
  document.addEventListener('click', (e) => {
    const searchBox = document.getElementById('searchVentas');
    const dropdown  = document.getElementById('ventasSearchResults');
    if (!searchBox.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add('d-none');
    }
  });

  // Fuente compras
  document.getElementById('comprasFuente').addEventListener('change', function() {
    const sel = document.getElementById('comprasHistorialSelector');
    if (this.value === 'historial') {
      sel.style.display = '';
      populateComprasCierreSelect();
    } else {
      sel.style.display = 'none';
    }
    renderCompras();
  });
});

// ─── Cargar datos desde localStorage ───────────────────────
function loadData() {
  productos = JSON.parse(localStorage.getItem(LS_PRODUCTOS)  || '[]');
  ventasHoy = JSON.parse(localStorage.getItem(LS_VENTAS_HOY) || '[]');
  historial = JSON.parse(localStorage.getItem(LS_HISTORIAL)  || '[]');

  // Cargar datos de ejemplo si es la primera vez
  if (productos.length === 0 && !localStorage.getItem('lupa_initialized')) {
    loadSampleData();
    localStorage.setItem('lupa_initialized', '1');
  }
}

function loadSampleData() {
  const ejemplos = [
    { nombre: 'Arroz Largo Fino 1kg',    costo: 850,  mayorista: 'Distribuidora Norte', marca: 'Molinos',        imagen: null },
    { nombre: 'Aceite de Girasol 900ml', costo: 1200, mayorista: 'Distribuidora Norte', marca: 'Cocinero',       imagen: null },
    { nombre: 'Fideos Spaghetti 500g',   costo: 450,  mayorista: 'Distribuidora Norte', marca: 'Matarazzo',      imagen: null },
    { nombre: 'Yerba Mate 500g',         costo: 980,  mayorista: 'Mayorista Sur',        marca: 'Taragüi',        imagen: null },
    { nombre: 'Azúcar 1kg',              costo: 620,  mayorista: 'Mayorista Sur',        marca: 'Ledesma',        imagen: null },
    { nombre: 'Harina 000 1kg',          costo: 540,  mayorista: 'Mayorista Sur',        marca: 'Cañuelas',       imagen: null },
    { nombre: 'Sal Fina 500g',           costo: 280,  mayorista: 'Distribuidora Norte', marca: 'Celusal',        imagen: null },
    { nombre: 'Tomate Triturado 400g',   costo: 390,  mayorista: 'Mayorista Sur',        marca: 'Arcor',          imagen: null },
  ];
  productos = ejemplos.map(p => ({ ...p, id: generateId(), createdAt: new Date().toISOString() }));
  saveProductos();
}

// ─── Guardar datos en localStorage ─────────────────────────
function saveProductos()  { localStorage.setItem(LS_PRODUCTOS,  JSON.stringify(productos)); }
function saveVentasHoy()  { localStorage.setItem(LS_VENTAS_HOY, JSON.stringify(ventasHoy)); }
function saveHistorial()  { localStorage.setItem(LS_HISTORIAL,  JSON.stringify(historial)); }

// ─── Inicializar modales Bootstrap ─────────────────────────
function initModals() {
  productModalBS  = new bootstrap.Modal(document.getElementById('productModal'));
  cierreModalBS   = new bootstrap.Modal(document.getElementById('cierreModal'));
  confirmModalBS  = new bootstrap.Modal(document.getElementById('confirmModal'));
  detalleModalBS  = new bootstrap.Modal(document.getElementById('detalleModal'));
}

// ─── Fecha de hoy ───────────────────────────────────────────
function setFechaHoy() {
  const hoy = new Date();
  const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
  document.getElementById('fechaHoy').textContent = hoy.toLocaleDateString('es-AR', opts);
}

function getTodayKey() {
  const d = new Date();
  return d.toISOString().split('T')[0]; // YYYY-MM-DD
}

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

// ═══════════════════════════════════════════════════════════
// TEMA CLARO / OSCURO
// ═══════════════════════════════════════════════════════════
function initTheme() {
  const saved = localStorage.getItem(LS_THEME) || 'light';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(LS_THEME, theme);
  const icon = document.getElementById('themeIcon');
  if (theme === 'dark') {
    icon.className = 'bi bi-sun-fill';
  } else {
    icon.className = 'bi bi-moon-stars-fill';
  }
}

document.getElementById('themeToggle').addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ═══════════════════════════════════════════════════════════
// NAVEGACIÓN
// ═══════════════════════════════════════════════════════════
function showSection(name) {
  document.querySelectorAll('.lupa-section').forEach(s => s.classList.remove('active'));
  document.getElementById(`section-${name}`).classList.add('active');

  // Actualizar nav links activos
  document.querySelectorAll('.nav-btn').forEach(a => a.classList.remove('active'));

  // Cerrar menú móvil
  const navMenu = document.getElementById('navMenu');
  if (navMenu.classList.contains('show')) {
    bootstrap.Collapse.getInstance(navMenu)?.hide();
  }

  // Refresh según sección
  if (name === 'home')      renderHomeStats();
  if (name === 'productos') renderProductos();
  if (name === 'ventas')    renderVentas();
  if (name === 'resumen')   renderResumen();
  if (name === 'compras')   renderCompras();

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════════════════════════════════════════════
// HOME STATS
// ═══════════════════════════════════════════════════════════
function renderHomeStats() {
  const mayoristas = [...new Set(productos.map(p => p.mayorista))];
  document.getElementById('statProductos').textContent  = productos.length;
  document.getElementById('statMayoristas').textContent = mayoristas.length;

  const totalItems = ventasHoy.reduce((s, v) => s + v.cantidad, 0);
  document.getElementById('statVentasHoy').textContent = totalItems;

  // Ganancia del último cierre del día de hoy
  const todayKey = getTodayKey();
  const cierreHoy = historial.find(h => h.fecha === todayKey);
  if (cierreHoy) {
    const g = cierreHoy.ganancia;
    const el = document.getElementById('statGanancia');
    el.textContent = formatMoney(g);
    el.className = 'stat-value ' + (g >= 0 ? 'gain-value' : 'loss-value');
  } else {
    document.getElementById('statGanancia').textContent = '$0';
    document.getElementById('statGanancia').className = 'stat-value gain-value';
  }
}

// ═══════════════════════════════════════════════════════════
// PRODUCTOS
// ═══════════════════════════════════════════════════════════
function renderProductos() {
  const search    = (document.getElementById('searchProductos').value || '').toLowerCase();
  const filterMay = document.getElementById('filterMayorista').value;
  const sortBy    = document.getElementById('sortProductos').value;

  // Actualizar datalist de mayoristas
  updateMayoristaFilter();

  let filtered = productos.filter(p => {
    const matchSearch = !search ||
      p.nombre.toLowerCase().includes(search) ||
      (p.marca || '').toLowerCase().includes(search);
    const matchMay = !filterMay || p.mayorista === filterMay;
    return matchSearch && matchMay;
  });

  // Ordenar
  filtered.sort((a, b) => {
    if (sortBy === 'nombre')      return a.nombre.localeCompare(b.nombre);
    if (sortBy === 'costo_asc')   return a.costo - b.costo;
    if (sortBy === 'costo_desc')  return b.costo - a.costo;
    if (sortBy === 'mayorista')   return a.mayorista.localeCompare(b.mayorista);
    return 0;
  });

  const grid  = document.getElementById('productosGrid');
  const empty = document.getElementById('productosEmpty');
  const count = document.getElementById('productosCount');

  count.textContent = `${filtered.length} producto${filtered.length !== 1 ? 's' : ''} encontrado${filtered.length !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }

  empty.classList.add('d-none');
  grid.innerHTML = filtered.map(p => productCardHTML(p)).join('');
}

function productCardHTML(p) {
  const imgHTML = p.imagen
    ? `<img src="${p.imagen}" class="product-card-img" alt="${escapeHtml(p.nombre)}" />`
    : `<div class="product-card-img-placeholder"><img src="${PLACEHOLDER_B64}" alt="Sin imagen" /></div>`;

  const marcaHTML = p.marca
    ? `<div class="product-brand">${escapeHtml(p.marca)}</div>`
    : '';

  return `
    <div class="col-12 col-sm-6 col-md-4 col-lg-3">
      <div class="product-card h-100">
        ${imgHTML}
        <div class="product-card-body">
          <div class="product-name" title="${escapeHtml(p.nombre)}">${escapeHtml(p.nombre)}</div>
          ${marcaHTML}
          <div class="product-mayorista">${escapeHtml(p.mayorista)}</div>
          <div class="product-cost">${formatMoney(p.costo)}</div>
          <div class="product-actions">
            <button class="btn btn-icon flex-fill" onclick="openProductModal('${p.id}')" title="Editar">
              <i class="bi bi-pencil me-1"></i>Editar
            </button>
            <button class="btn btn-icon btn-icon-danger" onclick="confirmDeleteProduct('${p.id}')" title="Eliminar">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

function updateMayoristaFilter() {
  const sel = document.getElementById('filterMayorista');
  const current = sel.value;
  const mayoristas = [...new Set(productos.map(p => p.mayorista))].sort();
  sel.innerHTML = '<option value="">Todos los mayoristas</option>' +
    mayoristas.map(m => `<option value="${escapeHtml(m)}" ${current === m ? 'selected' : ''}>${escapeHtml(m)}</option>`).join('');

  // Datalist para el modal
  const dl = document.getElementById('mayoristasList');
  if (dl) {
    dl.innerHTML = mayoristas.map(m => `<option value="${escapeHtml(m)}">`).join('');
  }
}

// ─── Modal Producto ─────────────────────────────────────────
function openProductModal(id = null) {
  editingId = id;
  const form = document.getElementById('productForm');
  form.classList.remove('was-validated');

  if (id) {
    const p = productos.find(x => x.id === id);
    if (!p) return;
    document.getElementById('productModalLabel').textContent = 'Editar Producto';
    document.getElementById('productId').value      = p.id;
    document.getElementById('productNombre').value  = p.nombre;
    document.getElementById('productCosto').value   = p.costo;
    document.getElementById('productMayorista').value = p.mayorista;
    document.getElementById('productMarca').value   = p.marca || '';
    document.getElementById('productImagen').value  = '';
    const preview = document.getElementById('productImagePreview');
    if (p.imagen) {
      preview.innerHTML = `<img src="${p.imagen}" alt="Preview" />`;
    } else {
      preview.innerHTML = '';
    }
  } else {
    document.getElementById('productModalLabel').textContent = 'Nuevo Producto';
    document.getElementById('productId').value      = '';
    document.getElementById('productNombre').value  = '';
    document.getElementById('productCosto').value   = '';
    document.getElementById('productMayorista').value = '';
    document.getElementById('productMarca').value   = '';
    document.getElementById('productImagen').value  = '';
    document.getElementById('productImagePreview').innerHTML = '';
  }

  updateMayoristaFilter();
  productModalBS.show();
}

function previewProductImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    document.getElementById('productImagePreview').innerHTML =
      `<img src="${e.target.result}" alt="Preview" />`;
  };
  reader.readAsDataURL(file);
}

function saveProduct() {
  const form = document.getElementById('productForm');
  const nombre    = document.getElementById('productNombre').value.trim();
  const costoStr  = document.getElementById('productCosto').value;
  const mayorista = document.getElementById('productMayorista').value.trim();
  const marca     = document.getElementById('productMarca').value.trim();
  const imgFile   = document.getElementById('productImagen').files[0];

  // Validación
  let valid = true;
  if (!nombre) {
    document.getElementById('productNombre').classList.add('is-invalid');
    valid = false;
  } else {
    document.getElementById('productNombre').classList.remove('is-invalid');
  }

  const costo = parseFloat(costoStr);
  if (costoStr === '' || isNaN(costo) || costo < 0) {
    document.getElementById('productCosto').classList.add('is-invalid');
    valid = false;
  } else {
    document.getElementById('productCosto').classList.remove('is-invalid');
  }

  if (!mayorista) {
    document.getElementById('productMayorista').classList.add('is-invalid');
    valid = false;
  } else {
    document.getElementById('productMayorista').classList.remove('is-invalid');
  }

  if (!valid) return;

  const saveAndClose = (imagenBase64) => {
    if (editingId) {
      const idx = productos.findIndex(p => p.id === editingId);
      if (idx !== -1) {
        productos[idx].nombre    = nombre;
        productos[idx].costo     = costo;
        productos[idx].mayorista = mayorista;
        productos[idx].marca     = marca;
        if (imagenBase64 !== null) productos[idx].imagen = imagenBase64;
      }
      showToast('Producto actualizado correctamente.', 'success');
    } else {
      const newProduct = {
        id:        generateId(),
        nombre,
        costo,
        mayorista,
        marca,
        imagen:    imagenBase64 || null,
        createdAt: new Date().toISOString()
      };
      productos.push(newProduct);
      showToast('Producto agregado correctamente.', 'success');
    }
    saveProductos();
    productModalBS.hide();
    renderProductos();
    renderHomeStats();
  };

  if (imgFile) {
    const reader = new FileReader();
    reader.onload = (e) => saveAndClose(e.target.result);
    reader.readAsDataURL(imgFile);
  } else {
    saveAndClose(null);
  }
}

function confirmDeleteProduct(id) {
  const p = productos.find(x => x.id === id);
  if (!p) return;
  showConfirm(
    'Eliminar Producto',
    `¿Eliminás el producto "<strong>${escapeHtml(p.nombre)}</strong>"? Esta acción no se puede deshacer.`,
    () => {
      productos = productos.filter(x => x.id !== id);
      // También quitar de ventas del día si estaba
      ventasHoy = ventasHoy.filter(v => v.productoId !== id);
      saveProductos();
      saveVentasHoy();
      renderProductos();
      renderVentas();
      renderHomeStats();
      showToast('Producto eliminado.', 'error');
    }
  );
}

// ═══════════════════════════════════════════════════════════
// VENTAS
// ═══════════════════════════════════════════════════════════
function filterVentasSearch() {
  const query    = document.getElementById('searchVentas').value.trim().toLowerCase();
  const dropdown = document.getElementById('ventasSearchResults');

  if (!query) {
    dropdown.classList.add('d-none');
    dropdown.innerHTML = '';
    return;
  }

  const results = productos.filter(p =>
    p.nombre.toLowerCase().includes(query) ||
    (p.marca || '').toLowerCase().includes(query) ||
    p.mayorista.toLowerCase().includes(query)
  ).slice(0, 10);

  if (results.length === 0) {
    dropdown.innerHTML = `<div class="p-3 text-muted text-center small">No se encontraron productos.</div>`;
    dropdown.classList.remove('d-none');
    return;
  }

  const alreadyIds = new Set(ventasHoy.map(v => v.productoId));

  dropdown.innerHTML = results.map(p => {
    const added = alreadyIds.has(p.id);
    const imgHTML = p.imagen
      ? `<img src="${p.imagen}" class="search-result-img" alt="" />`
      : `<img src="${PLACEHOLDER_B64}" class="search-result-img" alt="" style="opacity:0.4" />`;

    const badge = added
      ? `<span class="already-badge"><i class="bi bi-check me-1"></i>Ya agregado</span>`
      : `<span class="search-result-badge">${formatMoney(p.costo)}</span>`;

    const cls = added ? 'search-result-item already-added' : 'search-result-item';
    const onclick = added
      ? `scrollToVentaItem('${p.id}')`
      : `addToVentas('${p.id}')`;

    return `
      <div class="${cls}" onclick="${onclick}">
        ${imgHTML}
        <div class="search-result-info">
          <div class="search-result-name">${escapeHtml(p.nombre)}</div>
          <div class="search-result-sub">${escapeHtml(p.mayorista)}${p.marca ? ' · ' + escapeHtml(p.marca) : ''}</div>
        </div>
        ${badge}
      </div>`;
  }).join('');

  dropdown.classList.remove('d-none');
}

function addToVentas(productoId) {
  // Verificar que no esté ya
  if (ventasHoy.find(v => v.productoId === productoId)) {
    showToast('Este producto ya está en la lista.', 'warning');
    scrollToVentaItem(productoId);
    return;
  }

  const p = productos.find(x => x.id === productoId);
  if (!p) return;

  ventasHoy.push({
    productoId,
    nombre:    p.nombre,
    costo:     p.costo,
    mayorista: p.mayorista,
    marca:     p.marca || '',
    imagen:    p.imagen || null,
    cantidad:  1
  });

  saveVentasHoy();
  renderVentas();
  renderHomeStats();

  // Limpiar búsqueda
  document.getElementById('searchVentas').value = '';
  document.getElementById('ventasSearchResults').classList.add('d-none');
  document.getElementById('ventasSearchResults').innerHTML = '';

  showToast(`"${p.nombre}" agregado a la lista.`, 'success');
}

function scrollToVentaItem(productoId) {
  document.getElementById('searchVentas').value = '';
  document.getElementById('ventasSearchResults').classList.add('d-none');
  const el = document.getElementById(`venta-item-${productoId}`);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.style.outline = '2px solid var(--color-cyan)';
    setTimeout(() => { el.style.outline = ''; }, 1500);
  }
}

function renderVentas() {
  const list  = document.getElementById('ventasList');
  const empty = document.getElementById('ventasEmpty');
  const count = document.getElementById('ventasCount');
  const totalesDiv = document.getElementById('ventasTotales');
  const btnCierre  = document.getElementById('btnCierre');

  if (ventasHoy.length === 0) {
    list.innerHTML = '';
    empty.style.display = '';
    totalesDiv.classList.add('d-none');
    count.textContent = '0 productos';
    btnCierre.disabled = true;
    return;
  }

  empty.style.display = 'none';
  totalesDiv.classList.remove('d-none');
  btnCierre.disabled = false;
  count.textContent = `${ventasHoy.length} producto${ventasHoy.length !== 1 ? 's' : ''}`;

  let costoTotal = 0;
  list.innerHTML = ventasHoy.map(v => {
    const subtotal = v.costo * v.cantidad;
    costoTotal += subtotal;
    const imgHTML = v.imagen
      ? `<img src="${v.imagen}" class="venta-img" alt="" />`
      : `<img src="${PLACEHOLDER_B64}" class="venta-img" alt="" style="opacity:0.35" />`;

    return `
      <div class="venta-item" id="venta-item-${v.productoId}">
        ${imgHTML}
        <div class="venta-info">
          <div class="venta-name">${escapeHtml(v.nombre)}</div>
          <div class="venta-sub">${escapeHtml(v.mayorista)}${v.marca ? ' · ' + escapeHtml(v.marca) : ''} · ${formatMoney(v.costo)} c/u</div>
        </div>
        <div class="venta-qty-controls">
          <button class="qty-btn" onclick="changeQty('${v.productoId}', -1)">−</button>
          <input type="number" class="qty-input" value="${v.cantidad}" min="1"
            onchange="setQty('${v.productoId}', this.value)"
            onclick="this.select()" />
          <button class="qty-btn" onclick="changeQty('${v.productoId}', 1)">+</button>
        </div>
        <div class="venta-subtotal">${formatMoney(subtotal)}</div>
        <button class="btn btn-icon btn-icon-danger ms-1" onclick="removeFromVentas('${v.productoId}')" title="Quitar">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>`;
  }).join('');

  document.getElementById('ventasCostoTotal').textContent = formatMoney(costoTotal);
}

function changeQty(productoId, delta) {
  const v = ventasHoy.find(x => x.productoId === productoId);
  if (!v) return;
  const newQty = v.cantidad + delta;
  if (newQty < 1) {
    showToast('La cantidad mínima es 1.', 'warning');
    return;
  }
  v.cantidad = newQty;
  saveVentasHoy();
  renderVentas();
  renderHomeStats();
}

function setQty(productoId, val) {
  const v = ventasHoy.find(x => x.productoId === productoId);
  if (!v) return;
  const qty = parseInt(val);
  if (isNaN(qty) || qty < 1) {
    showToast('Ingresá una cantidad válida (mínimo 1).', 'warning');
    renderVentas();
    return;
  }
  v.cantidad = qty;
  saveVentasHoy();
  renderVentas();
  renderHomeStats();
}

function removeFromVentas(productoId) {
  ventasHoy = ventasHoy.filter(v => v.productoId !== productoId);
  saveVentasHoy();
  renderVentas();
  renderHomeStats();
}

// ─── Cierre del Día ─────────────────────────────────────────
function openCierreModal() {
  if (ventasHoy.length === 0) {
    showToast('No hay productos en la lista del día.', 'warning');
    return;
  }
  const costoTotal = ventasHoy.reduce((s, v) => s + v.costo * v.cantidad, 0);
  document.getElementById('cierreCostoTotal').textContent = formatMoney(costoTotal);
  document.getElementById('cierreEfectivo').value  = '0';
  document.getElementById('cierreVirtual').value   = '0';
  calcularGanancia();
  cierreModalBS.show();
}

function calcularGanancia() {
  const costoTotal = ventasHoy.reduce((s, v) => s + v.costo * v.cantidad, 0);
  const efectivo   = parseFloat(document.getElementById('cierreEfectivo').value) || 0;
  const virtual    = parseFloat(document.getElementById('cierreVirtual').value)  || 0;
  const total      = efectivo + virtual;
  const ganancia   = total - costoTotal;

  const el = document.getElementById('cierreGanancia');
  el.textContent = formatMoney(ganancia);
  el.style.color = ganancia >= 0 ? 'var(--color-green)' : 'var(--color-danger)';

  document.getElementById('cierreGananciaDetalle').textContent =
    `(${formatMoney(total)} cobrado − ${formatMoney(costoTotal)} en costos)`;
}

function confirmarCierre() {
  const efectivoStr = document.getElementById('cierreEfectivo').value;
  const virtualStr  = document.getElementById('cierreVirtual').value;

  const efectivo = parseFloat(efectivoStr);
  const virtual  = parseFloat(virtualStr);

  if (efectivoStr === '' || isNaN(efectivo) || efectivo < 0) {
    document.getElementById('cierreEfectivo').classList.add('is-invalid');
    showToast('Ingresá un valor válido para efectivo (puede ser 0).', 'warning');
    return;
  }
  if (virtualStr === '' || isNaN(virtual) || virtual < 0) {
    document.getElementById('cierreVirtual').classList.add('is-invalid');
    showToast('Ingresá un valor válido para billetera virtual (puede ser 0).', 'warning');
    return;
  }

  document.getElementById('cierreEfectivo').classList.remove('is-invalid');
  document.getElementById('cierreVirtual').classList.remove('is-invalid');

  const costoTotal = ventasHoy.reduce((s, v) => s + v.costo * v.cantidad, 0);
  const totalCobrado = efectivo + virtual;
  const ganancia = totalCobrado - costoTotal;
  const fecha = getTodayKey();

  // Guardar en historial
  const registro = {
    id:           generateId(),
    fecha,
    ventas:       JSON.parse(JSON.stringify(ventasHoy)),
    costoTotal,
    efectivo,
    virtual,
    totalCobrado,
    ganancia,
    cerradoAt:    new Date().toISOString()
  };

  // Si ya existe un cierre hoy, reemplazarlo
  const idx = historial.findIndex(h => h.fecha === fecha);
  if (idx !== -1) {
    historial[idx] = registro;
  } else {
    historial.unshift(registro);
  }

  saveHistorial();

  // Limpiar ventas del día
  ventasHoy = [];
  saveVentasHoy();

  cierreModalBS.hide();
  renderVentas();
  renderResumen();
  renderHomeStats();
  renderCompras();

  showToast(`Cierre registrado. Ganancia estimada: ${formatMoney(ganancia)}`, 'success');
}

// ═══════════════════════════════════════════════════════════
// RESUMEN SEMANAL
// ═══════════════════════════════════════════════════════════
function renderResumen() {
  const body  = document.getElementById('resumenBody');
  const empty = document.getElementById('resumenEmpty');

  if (historial.length === 0) {
    body.innerHTML = '';
    empty.classList.remove('d-none');
    document.getElementById('resumenDias').textContent         = '0';
    document.getElementById('resumenGananciaTotal').textContent = '$0';
    document.getElementById('resumenPromedio').textContent     = '$0';
    document.getElementById('resumenMejorDia').textContent     = '$0';
    return;
  }

  empty.classList.add('d-none');

  // Estadísticas
  const ganancias = historial.map(h => h.ganancia);
  const totalG    = ganancias.reduce((s, g) => s + g, 0);
  const promedio  = totalG / ganancias.length;
  const mejor     = Math.max(...ganancias);

  document.getElementById('resumenDias').textContent          = historial.length;
  document.getElementById('resumenGananciaTotal').textContent = formatMoney(totalG);
  document.getElementById('resumenPromedio').textContent      = formatMoney(promedio);
  document.getElementById('resumenMejorDia').textContent      = formatMoney(mejor);

  // Color de ganancia total
  const gtEl = document.getElementById('resumenGananciaTotal');
  gtEl.className = 'stat-value ' + (totalG >= 0 ? 'gain-value' : 'loss-value');

  body.innerHTML = historial.map(h => {
    const totalItems = h.ventas.reduce((s, v) => s + v.cantidad, 0);
    const gClass = h.ganancia >= 0 ? 'text-green-lupa fw-bold' : 'text-danger-lupa fw-bold';
    return `
      <tr>
        <td><strong>${formatDate(h.fecha)}</strong></td>
        <td>${totalItems} ítem${totalItems !== 1 ? 's' : ''} (${h.ventas.length} prod.)</td>
        <td>${formatMoney(h.costoTotal)}</td>
        <td>${formatMoney(h.efectivo)} + ${formatMoney(h.virtual)}</td>
        <td class="${gClass}">${formatMoney(h.ganancia)}</td>
        <td>
          <button class="btn btn-icon btn-sm" onclick="verDetalleCierre('${h.id}')" title="Ver detalle">
            <i class="bi bi-eye"></i>
          </button>
          <button class="btn btn-icon btn-icon-danger btn-sm ms-1" onclick="confirmDeleteCierre('${h.id}')" title="Eliminar">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      </tr>`;
  }).join('');
}

function verDetalleCierre(id) {
  const h = historial.find(x => x.id === id);
  if (!h) return;

  document.getElementById('detalleModalTitle').textContent = `Cierre del ${formatDate(h.fecha)}`;

  const rows = h.ventas.map(v => `
    <div class="detalle-item">
      <span>${escapeHtml(v.nombre)}${v.marca ? ' <small class="text-muted">· ' + escapeHtml(v.marca) + '</small>' : ''}</span>
      <span>${v.cantidad} × ${formatMoney(v.costo)} = <strong>${formatMoney(v.costo * v.cantidad)}</strong></span>
    </div>`).join('');

  const gClass = h.ganancia >= 0 ? 'text-green-lupa' : 'text-danger-lupa';

  document.getElementById('detalleModalBody').innerHTML = `
    <div class="mb-3">${rows}</div>
    <div class="border-top pt-3">
      <div class="d-flex justify-content-between mb-1">
        <span class="text-muted">Costo total:</span>
        <strong>${formatMoney(h.costoTotal)}</strong>
      </div>
      <div class="d-flex justify-content-between mb-1">
        <span class="text-muted">Efectivo:</span>
        <strong>${formatMoney(h.efectivo)}</strong>
      </div>
      <div class="d-flex justify-content-between mb-1">
        <span class="text-muted">Billetera virtual:</span>
        <strong>${formatMoney(h.virtual)}</strong>
      </div>
      <div class="d-flex justify-content-between mt-2 pt-2 border-top">
        <span class="fw-bold">Ganancia estimada:</span>
        <span class="fw-bold fs-5 ${gClass}">${formatMoney(h.ganancia)}</span>
      </div>
    </div>`;

  detalleModalBS.show();
}

function confirmDeleteCierre(id) {
  const h = historial.find(x => x.id === id);
  if (!h) return;
  showConfirm(
    'Eliminar Cierre',
    `¿Eliminás el cierre del <strong>${formatDate(h.fecha)}</strong>? Esta acción no se puede deshacer.`,
    () => {
      historial = historial.filter(x => x.id !== id);
      saveHistorial();
      renderResumen();
      renderHomeStats();
      renderCompras();
      showToast('Cierre eliminado.', 'error');
    }
  );
}

function confirmLimpiarHistorial() {
  if (historial.length === 0) {
    showToast('No hay historial para limpiar.', 'warning');
    return;
  }
  showConfirm(
    'Limpiar Historial',
    '¿Eliminás <strong>todo el historial</strong> de cierres? Esta acción no se puede deshacer.',
    () => {
      historial = [];
      saveHistorial();
      renderResumen();
      renderHomeStats();
      renderCompras();
      showToast('Historial eliminado.', 'error');
    }
  );
}

// ═══════════════════════════════════════════════════════════
// LISTA DE COMPRAS
// ═══════════════════════════════════════════════════════════
function populateComprasCierreSelect() {
  const sel = document.getElementById('comprasCierreSelect');
  sel.innerHTML = historial.map(h =>
    `<option value="${h.id}">${formatDate(h.fecha)} — ${formatMoney(h.ganancia)}</option>`
  ).join('');
}

function getComprasData() {
  const fuente = document.getElementById('comprasFuente').value;
  if (fuente === 'hoy') {
    return ventasHoy;
  } else {
    const selId = document.getElementById('comprasCierreSelect').value;
    const h = historial.find(x => x.id === selId);
    return h ? h.ventas : [];
  }
}

function renderCompras() {
  const fuente = document.getElementById('comprasFuente').value;
  if (fuente === 'historial') {
    populateComprasCierreSelect();
  }

  const ventas  = getComprasData();
  const content = document.getElementById('comprasContent');
  const empty   = document.getElementById('comprasEmpty');

  if (ventas.length === 0) {
    content.innerHTML = '';
    empty.classList.remove('d-none');
    return;
  }

  empty.classList.add('d-none');

  // Agrupar por mayorista
  const grupos = {};
  ventas.forEach(v => {
    if (!grupos[v.mayorista]) grupos[v.mayorista] = [];
    grupos[v.mayorista].push(v);
  });

  let totalGeneral = 0;
  let html = '';

  Object.keys(grupos).sort().forEach(mayorista => {
    const items = grupos[mayorista];
    const subtotal = items.reduce((s, v) => s + v.costo * v.cantidad, 0);
    totalGeneral += subtotal;

    const rows = items.map(v => `
      <div class="compra-item">
        <span class="compra-name">${escapeHtml(v.nombre)}${v.marca ? ' <small class="text-muted">· ' + escapeHtml(v.marca) + '</small>' : ''}</span>
        <span class="compra-qty">× ${v.cantidad}</span>
        <span class="compra-cost">${formatMoney(v.costo * v.cantidad)}</span>
      </div>`).join('');

    html += `
      <div class="mayorista-section">
        <div class="mayorista-header">
          <span class="mayorista-name"><i class="bi bi-building me-2"></i>${escapeHtml(mayorista)}</span>
          <span class="mayorista-total"><i class="bi bi-cash me-1"></i>${formatMoney(subtotal)}</span>
        </div>
        ${rows}
      </div>`;
  });

  html += `
    <div class="compras-total-bar">
      <span class="compras-total-label"><i class="bi bi-calculator me-2"></i>Total general de compras estimado</span>
      <span class="compras-total-value">${formatMoney(totalGeneral)}</span>
    </div>`;

  content.innerHTML = html;
}

// ─── Copiar como texto ──────────────────────────────────────
function copiarListaTexto() {
  const ventas = getComprasData();
  if (ventas.length === 0) {
    showToast('No hay datos para copiar.', 'warning');
    return;
  }

  const grupos = {};
  ventas.forEach(v => {
    if (!grupos[v.mayorista]) grupos[v.mayorista] = [];
    grupos[v.mayorista].push(v);
  });

  let texto = '📋 *LISTA DE COMPRAS – LUPA*\n';
  texto += `📅 ${new Date().toLocaleDateString('es-AR')}\n\n`;

  let totalGeneral = 0;
  Object.keys(grupos).sort().forEach(mayorista => {
    const items = grupos[mayorista];
    const subtotal = items.reduce((s, v) => s + v.costo * v.cantidad, 0);
    totalGeneral += subtotal;
    texto += `🏪 *${mayorista}*\n`;
    items.forEach(v => {
      texto += `  • ${v.nombre}${v.marca ? ' (' + v.marca + ')' : ''}: ${v.cantidad} unid. — ${formatMoney(v.costo * v.cantidad)}\n`;
    });
    texto += `  💰 Subtotal: ${formatMoney(subtotal)}\n\n`;
  });

  texto += `━━━━━━━━━━━━━━━━━━━━\n`;
  texto += `💵 *TOTAL GENERAL: ${formatMoney(totalGeneral)}*`;

  navigator.clipboard.writeText(texto).then(() => {
    showToast('Lista copiada al portapapeles.', 'success');
  }).catch(() => {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = texto;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Lista copiada al portapapeles.', 'success');
  });
}

// ─── Exportar PDF ───────────────────────────────────────────
function exportarPDF() {
  const ventas = getComprasData();
  if (ventas.length === 0) {
    showToast('No hay datos para exportar.', 'warning');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageW  = doc.internal.pageSize.getWidth();
  const margin = 18;
  let y = 20;

  // Título
  doc.setFillColor(26, 35, 126);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('LUPA – Lista de Compras', margin, 16);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleDateString('es-AR')}`, margin, 23);
  y = 38;

  // Agrupar
  const grupos = {};
  ventas.forEach(v => {
    if (!grupos[v.mayorista]) grupos[v.mayorista] = [];
    grupos[v.mayorista].push(v);
  });

  let totalGeneral = 0;
  doc.setTextColor(38, 50, 56);

  Object.keys(grupos).sort().forEach(mayorista => {
    const items = grupos[mayorista];
    const subtotal = items.reduce((s, v) => s + v.costo * v.cantidad, 0);
    totalGeneral += subtotal;

    // Verificar espacio
    if (y > 250) { doc.addPage(); y = 20; }

    // Header mayorista
    doc.setFillColor(232, 234, 246);
    doc.roundedRect(margin - 2, y - 5, pageW - (margin * 2) + 4, 10, 2, 2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(26, 35, 126);
    doc.text(mayorista, margin, y + 1);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(formatMoney(subtotal), pageW - margin, y + 1, { align: 'right' });
    y += 12;

    // Items
    doc.setTextColor(38, 50, 56);
    doc.setFontSize(9.5);
    items.forEach(v => {
      if (y > 270) { doc.addPage(); y = 20; }
      const nombre = v.nombre + (v.marca ? ` (${v.marca})` : '');
      doc.setFont('helvetica', 'normal');
      doc.text(`• ${nombre}`, margin + 2, y);
      doc.text(`${v.cantidad} unid.`, pageW - margin - 30, y, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(formatMoney(v.costo * v.cantidad), pageW - margin, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      y += 7;
    });

    y += 4;
  });

  // Total general
  if (y > 255) { doc.addPage(); y = 20; }
  doc.setFillColor(26, 35, 126);
  doc.roundedRect(margin - 2, y - 4, pageW - (margin * 2) + 4, 12, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('TOTAL GENERAL:', margin, y + 4);
  doc.text(formatMoney(totalGeneral), pageW - margin, y + 4, { align: 'right' });

  doc.save(`LUPA_Lista_Compras_${getTodayKey()}.pdf`);
  showToast('PDF generado y descargado.', 'success');
}

// ═══════════════════════════════════════════════════════════
// MODAL CONFIRMAR
// ═══════════════════════════════════════════════════════════
function showConfirm(title, body, callback) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmBody').innerHTML    = body;
  confirmCallback = callback;
  confirmModalBS.show();
}

document.getElementById('confirmBtn').addEventListener('click', () => {
  if (typeof confirmCallback === 'function') {
    confirmCallback();
    confirmCallback = null;
  }
  confirmModalBS.hide();
});

// ═══════════════════════════════════════════════════════════
// TOAST
// ═══════════════════════════════════════════════════════════
function showToast(msg, type = 'info') {
  const toastEl = document.getElementById('lupa-toast');
  const msgEl   = document.getElementById('toastMsg');
  msgEl.textContent = msg;
  toastEl.className = `toast align-items-center border-0 toast-${type}`;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 3000 });
  toast.show();
}

// ═══════════════════════════════════════════════════════════
// UTILIDADES
// ═══════════════════════════════════════════════════════════
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function formatMoney(n) {
  const num = parseFloat(n) || 0;
  return '$' + num.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
