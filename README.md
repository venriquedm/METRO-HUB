# METRO-HUB · Sitio Web y Reservas

Sitio web de METRO-HUB, coworking en CC Paseo Las Mercedes, Piso 2, Av. Pedro Eraso, Las Mercedes, Caracas. La interfaz es estática; autenticación, perfiles y reservas requieren un proyecto Supabase.

---

## Cómo visualizar el sitio

El sitio usa HTML5, CSS modular y JavaScript moderno. No requiere compilación ni instalación de paquetes:

1. **Apertura directa en el navegador:**
   - Haz doble clic en [`index.html`](./index.html) o ábrelo en cualquier navegador moderno (Google Chrome, Microsoft Edge, Opera, Firefox o Safari).
2. **Servidor local opcional:**
   - Si utilizas Visual Studio Code con la extensión *Live Server*, haz clic derecho en `index.html` y selecciona **"Open with Live Server"**.

---

## Configuración de Supabase

1. Ejecuta `supabase/schema.sql` en el SQL Editor del proyecto.
2. En la plantilla de correo de Supabase Auth para OTP, utiliza `{{ .Token }}` para enviar un código numérico de 6 dígitos. Habilita autenticación por correo.
3. Configura la URL del proyecto y la clave pública `anon` antes de cargar `assets/js/db.js`:

   ```html
   <script>
     window.METROHUB_SUPABASE_CONFIG = {
       url: 'https://TU-PROYECTO.supabase.co',
       anonKey: 'TU_CLAVE_PUBLICA_ANON'
     };
   </script>
   ```

   No incluyas una clave `service_role` en el navegador ni en el repositorio.
4. Crea la cuenta del administrador mediante Auth y asígnale el rol desde el SQL Editor:

   ```sql
   UPDATE public.profiles SET rol = 'admin' WHERE email = 'correo-administrador';
   ```

Sin la configuración de Supabase, el catálogo público permanece disponible, pero las operaciones de cuenta y reserva informan que el servicio no está configurado.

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

### 1. Vistas principales
- **Inicio:** Hero, catálogo oficial de espacios y planes; CTA para iniciar una reserva.
- **Galería:** Fotografías reales de las instalaciones.
- **Ubicación:** Mapa embebido, dirección y horarios de atención.
- **Contacto:** Formulario que prepara un mensaje en el correo del visitante y canales directos.
- **Header:** Navegación por vistas sin recarga, acceso a *Mis Reservas*, sesión de usuario y CTA de reserva. `#admin` abre la pantalla de autenticación administrativa y no aparece como enlace público.
- **Hero:** Fondo naranja oficial, fotografía ambiental, tipografía Poppins y CTA para iniciar reserva.
- **Franja de cifras:** 4 salas equipadas · Área social para 25 · Gran salón para 190 personas · Lun–Dom abierto.
- **Nuestros Espacios:** Catálogo interactivo con fotos reales, capacidad y filtrado por categoría (Salas, Eventos, Puestos).
- **Planes y Membresías:** Cinco tarjetas filtrables por modalidad (por día / mensual), destacando **Escritorio Fijo**; cada plan permite solicitar la reserva por WhatsApp.
- **Footer:** Identidad de marca, navegación esencial, canales de contacto y nota legal.

### 2. Motor de Reserva (Stepper de 5 Pasos)
- **Paso 1 · Espacio:** Selección de una sala del catálogo oficial.
- **Paso 2 · Disponibilidad:** Selección de horas libres por día, dentro del rango de hoy a un año hacia el futuro.
- **Panel lateral/inferior:** Resumen en tiempo real del subtotal y botón de avance.
- **Paso 3 · Cotización:** Desglose transparente (`Tarifa × Duración = Subtotal`), checklist de beneficios incluidos, aviso de IVA y manejo especial para `>60 personas` u oficinas privadas (*"Cotización a confirmar con un asesor"*).
- **Paso 4 · Tus Datos:** Requiere una cuenta verificada por OTP de correo, y solicita los datos necesarios para la reserva y aceptación de términos.
- **Paso 5 · Confirmación:** Pantalla de éxito con código generado, estado de la reserva, comprobante imprimible y contacto por WhatsApp.

### 3. Cuentas y reservas
- Auth de Supabase permite crear cuenta/iniciar sesión con código OTP y login administrativo con correo y contraseña. RLS restringe consultas de reservas al propietario; el rol `admin` puede gestionar las reservas.
- El selector usa la fecha de `America/Caracas` y restringe las reservas al intervalo desde hoy hasta un año exacto.

---

## 📁 Estructura del Proyecto

```
METRO-HUB/
├── index.html                  # Entrada principal y vistas de la aplicación
├── README.md                   # Documentación técnica y de diseño
├── assets/
    ├── css/
    │   ├── design-tokens.css   # Tokens de diseño oficiales (colores, espaciado, sombras, radios)
    │   ├── main.css            # Estilos globales, tipografía, componentes y landing
    │   └── booking.css         # Estilos del motor de reserva, stepper, calendario y plano
    ├── js/
    │   ├── app.js                  # Controlador interactivo, navegación y autenticación
    │   └── db.js                   # Adaptador de datos y cliente Supabase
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
└── supabase/
    └── schema.sql                  # Perfiles, reservas, triggers y políticas RLS
```

---

## 📱 Accesibilidad y Diseño Responsive

- **Mobile-First:** Diseñado desde 360px hasta monitores de escritorio ultra-wide (1920px+).
- **Áreas táctiles:** Mínimo de 44px en todos los botones e interactivos táctiles.
- **Sin dependencia exclusiva del color:** Los estados ocupados en calendarios y planos emplean tramas diagonales rayadas y etiquetas de texto legibles.
- **Enfoque visible:** Estados `:focus-visible` con borde naranja de alto contraste.
