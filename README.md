# METRO-HUB · Prototipo Web Oficial Navegable y Responsive

> **Tu centro de operaciones**  
> Coworking space ubicado en el **CC Paseo Las Mercedes, Piso 2, Av. Pedro Eraso, urb. Las Mercedes, Caracas, Venezuela**.

Este repositorio contiene el prototipo navegable, responsive y de alta fidelidad para el sitio web y motor de pre-reserva de **METRO-HUB**, diseñado con estándares de diseño de producto senior, tokens de diseño consistentes y la identidad visual obligatoria del manual oficial de marca.

---

## 🚀 Cómo Visualizar el Prototipo

El prototipo está desarrollado en arquitectura estática pura (HTML5 semántico, CSS3 modular con Custom Properties y JavaScript moderno ES6). No requiere Node.js, compilación ni instalación de paquetes:

1. **Apertura directa en el navegador:**
   - Haz doble clic en [`index.html`](file:///c:/Users/vicen/Downloads/PROYECTOS%20ASIAVEN/METRO-HUB/index.html) o ábrelo en cualquier navegador moderno (Google Chrome, Microsoft Edge, Opera, Firefox o Safari).
2. **Servidor local opcional:**
   - Si utilizas Visual Studio Code con la extensión *Live Server*, haz clic derecho en `index.html` y selecciona **"Open with Live Server"**.

---

## 🧪 Escenarios Mock Listos para Probar (1 Clic)

En la parte superior de la interfaz se incluye una barra persistente de acceso rápido para probar los 3 escenarios solicitados:

1. **🏢 Escenario 1 — Sala de 10 personas por 3 horas:**
   - Configura la **Sala de Reuniones 2** para 10 personas, fija la tarifa en **$30/hora**, selecciona 3 horas consecutivas (10:00 am a 1:00 pm) para un total de **$90 USD**.
2. **⚡ Escenario 2 — Day Pass (1 día):**
   - Configura el **Day Pass** flexible en el calendario mensual para 1 jornada completa por **$10 USD**.
3. **🖥️ Escenario 3 — Escritorio Fijo Mensual:**
   - Configura la membresía mensual de **Escritorio Fijo** ($200/mes) en el puesto dedicado **D-03** junto al ventanal norte con vista arbolada en el plano interactivo de planta.

---

## 🎨 Identidad de Marca y Sistema de Tokens

| Token CSS | Valor HEX | Uso Normativo del Manual |
| :--- | :--- | :--- |
| `--color-primary` | `#E8861A` | Naranja principal de marca. Títulos display grandes, acentos y botones. |
| `--color-primary-light` | `#FCAF52` | Naranja claro. Folds del logotipo, badges y fondos secundarios. |
| `--color-neutral-dark` | `#1A1A1A` | Texto de lectura, titulares y textos sobre naranja para contraste óptimo. |
| `--color-neutral-muted`| `#6B6B6B` | Textos secundarios y descripciones de apoyo. |
| `--color-neutral-bg` | `#FAF6F1` | Fondo cálido general del sitio. |
| `--color-neutral-white`| `#FFFFFF` | Fondos de tarjetas, contraste en títulos bold sobre naranja. |
| `--color-neutral-border`| `#E9E2D8`| Bordes y separadores sutiles. |

### Reglas Críticas de Accesibilidad y Contraste
- **Contraste Blanco sobre Naranja (~2.7:1):** Únicamente se emplea en textos grandes en negrita (`hero-title`, botones grandes). En textos pequeños sobre fondo naranja, se utiliza texto `#1A1A1A` (contraste > 7:1) garantizando cumplimiento estricto WCAG AA.
- **Elementos Gráficos de Marca:**
  - Barra vertical naranja a la izquierda de bloques destacados (`--brand-vertical-bar`).
  - Línea horizontal naranja bajo los títulos de sección en mayúsculas sostenidas (`--brand-section-line-width: 64px`).
- **Logotipo Oficial:**
  - Se extrajeron matemáticamente los vectores bezier originales del archivo oficial de Illustrator del manual (`assets/img/logo-metrohub-orange.svg`, `white.svg` y `black.svg`).
  - Se respeta estrictamente el área de seguridad perimetral mínima libre (0.7 cm) sin deformaciones ni filtros externos.
- **Fotografía Real del Espacio:**
  - Se utilizaron las imágenes reales extraídas de la presentación y manual: zona sobre césped sintético verde con sillas rojas y bancos vinotinto corridos, escritorios fijos frente al ventanal, sala de juntas y área social.

---

## 🗺️ Arquitectura de Pantallas y Flujos

### 1. Inicio (Landing Page)
- **Header fijo:** Logotipo oficial, navegación (Espacios, Planes, Comunidad, Visítanos, Reservar), acceso directo a *Mis Reservas* y botón CTA principal. Menú hamburguesa responsivo para móviles.
- **Hero a pantalla completa:** Fondo naranja oficial, fotografía ambiental, tipografía Poppins Bold/Black en mayúsculas sostenidas ("TU CENTRO DE OPERACIONES"), propósito de marca y doble CTA ("Ver planes" y "Reservar ahora").
- **Franja de cifras:** 4 salas equipadas · Área social para 25 · Gran salón para 190 personas · Lun–Dom abierto.
- **Nuestros Espacios:** Catálogo interactivo con fotos reales, capacidad y filtrado por categoría (Salas, Eventos, Puestos).
- **Todo Incluido:** Cuadrícula de 8 servicios (Wi-Fi 500 Mbps, café gourmet e hidratación ilimitada, cabinas telefónicas acústicas, centro de impresión, control biométrico, aire acondicionado central, limpieza diaria, instalaciones al día).
- **Planes y Membresías:** Comparador de 5 tarjetas con conmutador (Por día / Mensual / Por hora), destacando **Escritorio Fijo** como el más completo.
- **Para quién es METRO-HUB:** 3 tarjetas estratégicas basadas en los pilares del manual (Freelancers/Nómadas digitales, Startups/Emprendedores, Equipos corporativos).
- **Reserva en 4 Pasos:** Guía visual del proceso de contratación.
- **Galería Real:** Retícula fotográfica de las instalaciones.
- **Visítanos & Horarios:** Ubicación exacta en CC Paseo Las Mercedes, mapa visual, estacionamiento, transporte y horarios desglosados (Lun–Vie 8am–9pm, fines de semana 9am–8pm, oficinas privadas 7:30am–9pm).
- **Footer:** Logo blanco, enlaces rápidos, contactos directos y nota obligatoria: *"Precios no incluyen IVA"*.

### 2. Motor de Reserva (Stepper de 5 Pasos)
- **Paso 1 · Plan o Espacio:** Selección por pestañas de modalidad (Por Hora, Por Día, Mensual) y tarjetas con estado activo.
- **Paso 2 · Disponibilidad (Adaptativo):**
  - *Por Hora:* Selector de personas (6–8, 10, 20, 25, 30, 40, 50, >60) que filtra automáticamente los espacios compatibles y fija la tarifa horaria ($20/h, $30/h, $40/h, etc.). Cuadrícula de horas con estados visuales accesibles: Disponible (blanco), Ocupado (gris rayado con etiqueta de texto), Seleccionado (naranja de marca) y Cerrado por horario.
  - *Por Día:* Calendario mensual con cupos disponibles ("8 puestos libres") y cálculo automático de 10 días hábiles para el plan de 10 días.
  - *Mensual:* Selector de duración (1, 3, 6, 12 meses) y **plano interactivo del Piso 2** para elegir puestos fijos (D-01 a D-12) u oficinas privadas.
  - *Panel lateral/inferior:* Resumen en tiempo real del subtotal y botón de avance continuo.
- **Paso 3 · Cotización:** Desglose transparente (`Tarifa × Duración = Subtotal`), checklist de beneficios incluidos, aviso de IVA y manejo especial para `>60 personas` u oficinas privadas (*"Cotización a confirmar con un asesor"*).
- **Paso 4 · Tus Datos (Registro Ligero):** Formulario accesible con conmutador de Persona Natural vs Empresa (con campos RIF y Razón Social), creación opcional de cuenta/contraseña, aceptación de términos y validaciones amables.
- **Paso 5 · Confirmación con un Asesor:** Pantalla de éxito con código generado (`MH-XXXX`), estatus *"Pendiente de confirmación por un asesor"*, comprobante imprimible y botón directo a **WhatsApp** con mensaje precargado con todos los detalles de la pre-reserva.

### 3. Mis Reservas
- Módulo de visualización con estados (*Pendiente de confirmación* y *Confirmada por asesor*), persistencia local en `localStorage` y botón de contacto para cada reserva.

---

## 📁 Estructura del Proyecto

```
METRO-HUB/
├── index.html                  # Entrada principal y vistas de la aplicación
├── README.md                   # Documentación técnica y de diseño
└── assets/
    ├── css/
    │   ├── design-tokens.css   # Tokens de diseño oficiales (colores, espaciado, sombras, radios)
    │   ├── main.css            # Estilos globales, tipografía, componentes y landing
    │   └── booking.css         # Estilos del motor de reserva, stepper, calendario y plano
    ├── js/
    │   ├── mock-data.js        # Datos oficiales de negocio, tarifas, espacios y horarios
    │   └── app.js              # Controlador interactivo, navegación y validaciones
    └── img/
        ├── logo-metrohub-orange.svg  # Logo oficial vectorial versión naranja
        ├── logo-metrohub-white.svg   # Logo oficial vectorial versión blanca
        ├── logo-metrohub-black.svg   # Logo oficial vectorial versión negra
        ├── coworking-turf-red-chairs.jpg # Foto real: césped sintético y sillas rojas
        ├── escritorios-fijos.jpg         # Foto real: puestos fijos con vista al exterior
        ├── sala-reuniones.jpg            # Foto real: sala de juntas ejecutiva
        ├── daypass-desk.jpg              # Foto real: mesa en madera maciza
        ├── area-social-open.jpg          # Foto real: vista amplia y luminosa
        ├── hero-coworking.jpg            # Foto real: espacio abierto principal
        └── wall-meta.jpg                 # Foto real: mural inspiracional
```

---

## 📱 Accesibilidad y Diseño Responsive

- **Mobile-First:** Diseñado desde 360px hasta monitores de escritorio ultra-wide (1920px+).
- **Áreas táctiles:** Mínimo de 44px en todos los botones e interactivos táctiles.
- **Sin dependencia exclusiva del color:** Los estados ocupados en calendarios y planos emplean tramas diagonales rayadas y etiquetas de texto legibles.
- **Enfoque visible:** Estados `:focus-visible` con borde naranja de alto contraste.
