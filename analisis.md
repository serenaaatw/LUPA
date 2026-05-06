# Análisis App LUPA

## Descripción General
App web responsive para gestión diaria de un pequeño negocio.
- Sin login ni registro de usuarios
- Almacenamiento local (localStorage)
- Tipografía: Inter (Google Fonts)

## Logo
- Lupa con símbolo $ y flecha de ganancia
- Texto "LUPA" en azul marino
- Subtítulo: "Gestión de Costos para Pequeños Negocios en Argentina"
- Colores: Azul marino (#1A237E) y Cian (#00E5FF)

## Secciones / Menú Principal
1. **Productos** (Gestión: altas, bajas, modificaciones)
2. **Registrar Ventas**
3. **Resumen Semanal**
4. **Lista de Compras**

## Sección 1: Productos
- Agregar, editar, eliminar productos
- Campos obligatorios: nombre, costo, mayorista
- Campos opcionales: marca, imagen
- Edición rápida y accesible
- Sin descripciones extensas

## Sección 2: Registrar Ventas
- Lista única del día
- Buscador con filtrado automático al escribir
- Indicación visual si producto ya fue agregado (evita duplicados)
- Controles suma/resta + ingreso manual de cantidades
- Eliminar productos de la lista
- Al finalizar: Cierre del día
  - Ingresar dinero en efectivo (obligatorio, puede ser 0)
  - Ingresar dinero en billetera virtual (obligatorio, puede ser 0)
  - Calcula ganancia estimada = dinero ingresado - costo total productos vendidos

## Sección 3: Resumen Semanal
- Historial de cierres diarios
- Ganancia estimada por día

## Sección 4: Lista de Compras
- Generada automáticamente desde ventas del día
- Agrupada por mayorista
- Cantidades para reposición
- Gasto estimado por proveedor + total general
- Exportar PDF (hoja A4: título, secciones por mayorista, productos, totales)
- Copiar como texto simple para mensajería

## Validaciones
- No crear productos sin datos obligatorios
- No cantidades inválidas o negativas
- No duplicar productos en lista de ventas
- Ingreso correcto de valores de dinero en cierre

## Colores Tema Claro (del usuario)
- Fondo: #F8F9FA
- Contenedores/Tarjetas: #FFFFFF
- Azul Marino (principal): #1A237E
- Cian: #00E5FF
- Verde: #00C853
- Texto: #263238
- Bordes: #ECEFF1

## Colores Tema Oscuro (del usuario)
- Fondo: #101820
- Contenedores/Tarjetas: #1A222D
- Azul Claro: #7986CB
- Cian Eléctrico: #84FFFF
- Verde Neón: #B9F6CA
- Texto: #E1E4E8
- Bordes: #2D3748

## Colores adicionales (del PDF)
- Error/Eliminar: #DC2626 (claro) / #EF4444 (oscuro)
- Advertencia: #F59E0B (claro) / #FBBF24 (oscuro)

## Tipografía
- Inter (Google Fonts) - principal
- Fuentes sugeridas adicionales: Nunito, Poppins como alternativas

## Imágenes necesarias
- Logo SVG/PNG de LUPA (extraído del PDF)
- Icono de lupa con $ para favicon
- Imagen de fondo o hero (opcional)
- Iconos de productos de ejemplo (placeholder)
