-- ==============================================================================
-- METRO-HUB · Migración Idempotente v3: Galerías por Subcarpeta y Catálogo PDF Oficial
-- Ejecutar en el SQL Editor de Supabase
-- PRESERVACIÓN GARANTIZADA: NO borra usuarios, perfiles, reservas ni bolsas de horas.
-- ==============================================================================

BEGIN;

-- 1. Asegurar columna fotos en public.physical_units y lectura pública de nuevos settings
ALTER TABLE public.physical_units
ADD COLUMN IF NOT EXISTS fotos JSONB NOT NULL DEFAULT '[]'::jsonb;

DROP POLICY IF EXISTS "Public Read Public Settings" ON public.settings;
CREATE POLICY "Public Read Public Settings" ON public.settings
FOR SELECT USING (clave IN ('iva', 'igtf', 'general', 'credit_spaces', 'metropolis_tiers', 'contact', 'ambiente_gallery'));

-- 2. Actualizar espacios oficiales con galerías optimizadas 1 a 1 (portada horizontal mejor iluminada en índice 0)
INSERT INTO public.spaces
(id, nombre, slug, tipo, categoria, capacidad_max, capacidad_mesa, capacidad_sillas, equipamiento, descripcion, fotos, activo)
VALUES
('beijing', 'Sala Beijing', 'sala-beijing', 'sala', 'salas', 6, '1 mesa', '6 sillas',
 '["Agua/café", "Wi-Fi ilimitado", "Pantalla TV", "Pizarrón", "1 mesa y 6 sillas"]'::jsonb,
 'Sala privada para reuniones ejecutivas, entrevistas y asesorías de hasta 6 personas.',
 '["assets/img/espacios/sala-beijing/beijing.jpg", "assets/img/espacios/sala-beijing/sala-beijing-2.jpg", "assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg", "assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg", "assets/img/espacios/sala-beijing/sala-beijing.jpg"]'::jsonb, true),
('londres', 'Sala Londres', 'sala-londres', 'sala', 'salas', 15, '1 a 6 mesas (según montaje)', '12 a 20 sillas (según montaje)',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "Mobiliario configurable"]'::jsonb,
 'Sala ejecutiva configurable para reuniones y presentaciones de hasta 15 personas.',
 '["assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg", "assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg", "assets/img/espacios/sala-londres/sala-londres-2.jpg", "assets/img/espacios/sala-londres/sala-londres.jpg"]'::jsonb, true),
('tokio', 'Sala Tokio', 'sala-tokio', 'sala', 'salas', 15, '0 a 4 mesas (según montaje)', '10 a 15 sillas (según montaje)',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "Mobiliario configurable"]'::jsonb,
 'Sala flexible para capacitaciones, reuniones híbridas y dinámicas de equipo.',
 '["assets/img/espacios/sala-tokio/sala-tokio.jpg"]'::jsonb, true),
('berlin', 'Sala Berlín', 'sala-berlin', 'sala', 'salas', 15, '1 mesa grande', '16 a 17 sillas',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "1 mesa ejecutiva y 16–17 sillas"]'::jsonb,
 'Sala ejecutiva amplia y configurable para talleres y reuniones de hasta 15 personas.',
 '["assets/img/espacios/sala-berlin/img-4230.jpg", "assets/img/espacios/sala-berlin/img-4229.jpg", "assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg", "assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg", "assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg", "assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg", "assets/img/espacios/sala-berlin/sala-berlin.jpg"]'::jsonb, true),
('area-social', 'Área Social', 'area-social', 'social', 'area-social', 25, '10 mesas', '28 sillas y 4 muebles',
 '["Agua/café", "Wi-Fi ilimitado", "Cabina telefónica privada", "Zona lounge", "Mesas de trabajo"]'::jsonb,
 'Puestos flexibles para trabajo o estudio con Wi-Fi ilimitado, hidratación ilimitada y cabina telefónica privada mediante Day Pass o membresías.',
 '["assets/img/espacios/area-social/img-4240.jpg", "assets/img/espacios/area-social/img-4241.jpg", "assets/img/espacios/area-social/img-4231.jpg", "assets/img/espacios/area-social/img-4232.jpg", "assets/img/espacios/area-social/area-social.jpg", "assets/img/espacios/area-social/img-4239.jpg", "assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg"]'::jsonb, true),
('gran-salon', 'Sala Metrópolis', 'gran-salon-metropolis', 'conferencia', 'metropolis', 190, 'Según montaje del evento', 'Hasta 190 sillas según montaje',
 '["Sonido básico", "Wi-Fi", "Climatización", "Montaje configurable"]'::jsonb,
 'Salón versátil para formaciones, conferencias y eventos corporativos con tarifas por aforo (hasta 25, hasta 30 o hasta 190 personas). *Nuestros precios no incluyen IVA (16%)*',
 '["assets/img/espacios/metropolis/img-4243.jpg", "assets/img/espacios/metropolis/sala-metropolis.jpg", "assets/img/espacios/metropolis/img-4242.jpg", "assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg", "assets/img/espacios/metropolis/metropolis-2.jpg", "assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg", "assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg", "assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    slug = EXCLUDED.slug,
    tipo = EXCLUDED.tipo,
    categoria = EXCLUDED.categoria,
    capacidad_max = EXCLUDED.capacidad_max,
    capacidad_mesa = EXCLUDED.capacidad_mesa,
    capacidad_sillas = EXCLUDED.capacidad_sillas,
    equipamiento = EXCLUDED.equipamiento,
    descripcion = EXCLUDED.descripcion,
    fotos = EXCLUDED.fotos,
    activo = EXCLUDED.activo;

-- Desactivar espacios fuera del inventario oficial sin borrar registros
UPDATE public.spaces
SET activo = false
WHERE id NOT IN ('beijing', 'londres', 'tokio', 'berlin', 'area-social', 'gran-salon');

-- 3. Actualizar catálogo oficial de Planes y Membresías (PDF actualizado, precios + IVA 16%)
INSERT INTO public.plans
(id, nombre, tipo, precio, precio_periodo, frecuencia, espacio, horas_sala, horas_sala_mes, unit_type, badge, descripcion, beneficios, activo)
VALUES
('daypass', 'Day Pass', 'por_dia', 10, 'por día', 'Acceso puntual por día', 'Área Social (puestos flexibles)', 'No incluye salas (0h sala)', 0, NULL, 'Alquiler puntual',
 'Acceso puntual por día en Área Social con Wi-Fi ilimitado, hidratación ilimitada y cabina telefónica privada (0h sala). *Nuestros precios no incluyen IVA (16%)*',
 '["Wi-Fi ilimitado", "Acceso a Área Social", "Hidratación ilimitada", "Cabina telefónica privada"]'::jsonb, true),
('freelancer-flex', 'Freelancer Flex', 'mensual', 100, 'por mes', '12 días al mes (Lun–Sáb)', 'Área Social (puestos flexibles)', '1h de sala abonada al mes', 1, NULL, NULL,
 '12 días al mes en Área Social, Wi-Fi, hidratación, 1h de sala, cabina telefónica privada y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["12 días al mes en Área Social", "Wi-Fi e hidratación ilimitada", "1h de sala abonada al mes", "Cabina telefónica privada", "Acceso biométrico"]'::jsonb, true),
('freelancer-pro', 'Freelancer Pro', 'mensual', 160, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Área Social (puestos flexibles)', '4h de sala abonadas al mes', 4, NULL, NULL,
 'Acceso L–S en Área Social, Wi-Fi, hidratación, 4h de sala, 20 impresiones, cabina telefónica privada y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S en Área Social", "Wi-Fi e hidratación ilimitada", "4h de sala abonadas al mes", "20 impresiones al mes", "Cabina telefónica privada", "Acceso biométrico"]'::jsonb, true),
('espacio-compartido-fijo', 'Escritorio Fijo – Espacio Compartido', 'mensual', 180, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Escritorio fijo asignado en espacio compartido', '4h de sala abonadas al mes', 4, 'escritorio_fijo', 'Recomendado',
 'Acceso L–S a escritorio fijo en espacio compartido, Wi-Fi, hidratación, 4h de sala y acceso con huella biométrica. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S a escritorio fijo compartido", "Wi-Fi e hidratación ilimitada", "4h de sala abonadas al mes", "Acceso con huella biométrica"]'::jsonb, true),
('escritorio-fijo-oficina-privada', 'Escritorio Fijo – Oficina Privada', 'mensual', 200, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Escritorio fijo en oficina privada', '8h de sala abonadas al mes', 8, NULL, 'Nueva modalidad',
 'Acceso L–S a escritorio fijo en oficina privada, Wi-Fi, hidratación, 30 impresiones, 8h de sala y acceso con huella biométrica. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S a escritorio fijo en oficina privada", "Wi-Fi e hidratación ilimitada", "30 impresiones al mes", "8h de sala abonadas al mes", "Acceso con huella biométrica"]'::jsonb, true),
('oficinas-privadas', 'Oficinas Privadas', 'mensual', 550, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Oficina privada cerrada', '10h de sala abonadas al mes', 10, 'oficina_privada', 'Corporativo',
 'Desde $550/mes + IVA. Acceso L–S, Wi-Fi, hidratación, 50 impresiones, 10h de sala abonadas en Bolsa de Horas, acceso biométrico y branding de la empresa. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S a oficina privada cerrada", "Wi-Fi e hidratación ilimitada", "50 impresiones al mes", "10h de sala abonadas al mes", "Branding de la empresa", "Acceso biométrico"]'::jsonb, true),
('equipo-metrohub-4', 'Plan Equipo METRO-HUB – 4 Personas', 'mensual', 780, 'por mes', '4 personas · Lunes a Sábado (L–S)', 'Escritorios fijos compartidos en oficina privada (4 personas)', '7h de sala abonadas al mes', 7, NULL, 'Equipos',
 'Escritorios fijos compartidos en oficina privada para 4 personas L–S, 7h de sala, branding, prioridad de reservas, Wi-Fi, hidratación y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["Escritorios fijos compartidos en oficina privada (4 personas L–S)", "7h de sala abonadas al mes", "Branding de la empresa", "Prioridad de reservas", "Wi-Fi e hidratación ilimitada", "Acceso biométrico"]'::jsonb, true),
('equipo-metrohub-6', 'Plan Equipo METRO-HUB – 6 Personas', 'mensual', 850, 'por mes', '6 personas · Lunes a Sábado (L–S)', 'Escritorios fijos compartidos en un mismo espacio (6 personas)', '9h de sala abonadas al mes', 9, NULL, 'Equipos',
 'Escritorios fijos compartidos en un mismo espacio para 6 personas L–S, 9h de sala, branding, prioridad de reservas, Wi-Fi, hidratación y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["Escritorios fijos compartidos en un mismo espacio (6 personas L–S)", "9h de sala abonadas al mes", "Branding de la empresa", "Prioridad de reservas", "Wi-Fi e hidratación ilimitada", "Acceso biométrico"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    tipo = EXCLUDED.tipo,
    precio = EXCLUDED.precio,
    precio_periodo = EXCLUDED.precio_periodo,
    frecuencia = EXCLUDED.frecuencia,
    espacio = EXCLUDED.espacio,
    horas_sala = EXCLUDED.horas_sala,
    horas_sala_mes = EXCLUDED.horas_sala_mes,
    unit_type = EXCLUDED.unit_type,
    badge = EXCLUDED.badge,
    descripcion = EXCLUDED.descripcion,
    beneficios = EXCLUDED.beneficios,
    activo = EXCLUDED.activo;

-- Desactivar planes antiguos reemplazados sin eliminarlos (preserva integridad histórica)
UPDATE public.plans
SET activo = false
WHERE id IN ('equipo-metrohub-6-8', 'plan10', 'compartido', 'fijo', 'oficina');

-- 4. Actualizar las 4 Oficinas Privadas Cerradas (nombres literales de disco y fotos 1 a 1) y 12 Escritorios Fijos
INSERT INTO public.physical_units (id, nombre, tipo, plan_id, capacidad_min, capacidad_max, descripcion, fotos, activo) VALUES
('oficina-privada-1', 'Oficina Hong Kong', 'oficina_privada', 'oficinas-privadas', 1, 3, 'Oficina privada cerrada para 1 a 3 personas.', '["assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg"]'::jsonb, true),
('oficina-privada-2', 'Oficina 5', 'oficina_privada', 'oficinas-privadas', 1, 3, 'Oficina privada cerrada para 1 a 3 personas.', '["assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-5/oficina-5.jpg"]'::jsonb, true),
('oficina-privada-3', 'Oficina 10', 'oficina_privada', 'oficinas-privadas', 1, 3, 'Oficina privada cerrada para 1 a 3 personas.', '["assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg", "assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb, true),
('oficina-privada-4', 'Oficina 11', 'oficina_privada', 'oficinas-privadas', 1, 3, 'Oficina privada cerrada para 1 a 3 personas.', '["assets/img/espacios/oficina-11/img-4236.jpg", "assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb, true),
('escritorio-fijo-01', 'Escritorio Fijo 01', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-02', 'Escritorio Fijo 02', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-03', 'Escritorio Fijo 03', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-04', 'Escritorio Fijo 04', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-05', 'Escritorio Fijo 05', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-06', 'Escritorio Fijo 06', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-07', 'Escritorio Fijo 07', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-08', 'Escritorio Fijo 08', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-09', 'Escritorio Fijo 09', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-10', 'Escritorio Fijo 10', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-11', 'Escritorio Fijo 11', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true),
('escritorio-fijo-12', 'Escritorio Fijo 12', 'escritorio_fijo', 'espacio-compartido-fijo', 1, 1, 'Escritorio fijo asignado con división y archivador en zona compartida.', '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre,
    tipo = EXCLUDED.tipo,
    plan_id = EXCLUDED.plan_id,
    capacidad_min = EXCLUDED.capacidad_min,
    capacidad_max = EXCLUDED.capacidad_max,
    descripcion = EXCLUDED.descripcion,
    fotos = EXCLUDED.fotos,
    activo = EXCLUDED.activo;

-- Asegurar que todas las unidades activas de tipo escritorio_fijo usen exclusivamente las fotos reales de zona-escritorios-fijos-compartidos
UPDATE public.physical_units
SET fotos = '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb
WHERE tipo = 'escritorio_fijo';

-- Desactivar unidades físicas extra/prueba fuera de las 4 Oficinas Privadas y los 12 Escritorios Fijos oficiales
UPDATE public.physical_units
SET activo = false
WHERE tipo IN ('oficina_ejecutiva_4', 'oficina_ejecutiva_6_8')
   OR id IN ('oficina-ejecutiva-a', 'oficina-ejecutiva-b')
   OR (tipo = 'oficina_privada' AND id NOT IN ('oficina-privada-1', 'oficina-privada-2', 'oficina-privada-3', 'oficina-privada-4'));

-- 5. Reglas de precios de salas y regla base de Sala Metrópolis (Hasta 25 personas: L–V $40 1h / $34 desde 3h · Sáb $50 1h / $44 desde 3h)
INSERT INTO public.pricing_rules (space_id, tipo_dia, tarifa_1h, horas_umbral, tarifa_desde_umbral, tarifa_plana, requiere_asesor, activo) VALUES
('beijing', 'lun_vie', 15.00, 2, 10.00, NULL, false, true),
('beijing', 'sabado', 20.00, 2, 18.00, NULL, false, true),
('beijing', 'domingo_feriado', NULL, NULL, NULL, NULL, true, true),
('beijing', 'feriado', NULL, NULL, NULL, NULL, true, true),
('londres', 'lun_vie', 35.00, 2, 30.00, 250.00, false, true),
('londres', 'sabado', 41.00, 2, 38.00, 300.00, false, true),
('londres', 'domingo_feriado', NULL, NULL, NULL, NULL, true, true),
('londres', 'feriado', NULL, NULL, NULL, NULL, true, true),
('tokio', 'lun_vie', 35.00, 2, 30.00, 250.00, false, true),
('tokio', 'sabado', 41.00, 2, 38.00, 300.00, false, true),
('tokio', 'domingo_feriado', NULL, NULL, NULL, NULL, true, true),
('tokio', 'feriado', NULL, NULL, NULL, NULL, true, true),
('berlin', 'lun_vie', 35.00, 2, 30.00, 250.00, false, true),
('berlin', 'sabado', 41.00, 2, 38.00, 300.00, false, true),
('berlin', 'domingo_feriado', NULL, NULL, NULL, NULL, true, true),
('berlin', 'feriado', NULL, NULL, NULL, NULL, true, true),
('gran-salon', 'lun_vie', 40.00, 3, 34.00, NULL, false, true),
('gran-salon', 'sabado', 50.00, 3, 44.00, NULL, false, true),
('gran-salon', 'domingo_feriado', NULL, NULL, NULL, NULL, true, true),
('gran-salon', 'feriado', NULL, NULL, NULL, NULL, true, true)
ON CONFLICT (space_id, tipo_dia) DO UPDATE SET
    tarifa_1h = EXCLUDED.tarifa_1h,
    horas_umbral = EXCLUDED.horas_umbral,
    tarifa_desde_umbral = EXCLUDED.tarifa_desde_umbral,
    tarifa_plana = EXCLUDED.tarifa_plana,
    requiere_asesor = EXCLUDED.requiere_asesor,
    activo = EXCLUDED.activo;

-- 6. Configuración oficial en public.settings: modalidades por aforo de Metrópolis, contacto oficial y galería de ambiente
INSERT INTO public.settings (clave, valor, descripcion) VALUES
('iva', '{"alicuota": 16.00, "nombre": "IVA General Venezuela", "nota": "*Nuestros precios no incluyen IVA (16%)*"}'::jsonb, 'Alícuota oficial de Impuesto al Valor Agregado'),
('credit_spaces', '{"eligible_space_ids": ["beijing", "londres", "tokio", "berlin"]}'::jsonb, 'Salas elegibles para canje de horas abonadas de membresías'),
('metropolis_tiers', '{
  "tiers": [
    {
      "id": "hasta_25",
      "label": "Hasta 25 personas",
      "shortLabel": "Hasta 25 pers.",
      "min_people": 1,
      "max_people": 25,
      "requiere_asesor": false,
      "lun_vie": { "tarifa_1h": 40, "horas_umbral": 3, "tarifa_desde_umbral": 34, "tarifa_plana": null },
      "sabado": { "tarifa_1h": 50, "horas_umbral": 3, "tarifa_desde_umbral": 44, "tarifa_plana": null }
    },
    {
      "id": "hasta_30",
      "label": "Hasta 30 personas",
      "shortLabel": "Hasta 30 pers.",
      "min_people": 26,
      "max_people": 30,
      "requiere_asesor": false,
      "lun_vie": { "tarifa_1h": 55, "horas_umbral": 3, "tarifa_desde_umbral": 48, "tarifa_plana": null },
      "sabado": { "tarifa_1h": 60, "horas_umbral": 3, "tarifa_desde_umbral": 58, "tarifa_plana": null }
    },
    {
      "id": "mas_30",
      "label": "Más de 30 personas (hasta 190 pers.)",
      "shortLabel": "31 a 190 pers.",
      "min_people": 31,
      "max_people": 190,
      "requiere_asesor": true,
      "lun_vie": { "tarifa_1h": null, "horas_umbral": null, "tarifa_desde_umbral": null, "tarifa_plana": null },
      "sabado": { "tarifa_1h": null, "horas_umbral": null, "tarifa_desde_umbral": null, "tarifa_plana": null }
    }
  ]
}'::jsonb, 'Modalidades oficiales por aforo de Sala Metrópolis'),
('contact', '{
  "direccion": "Av. Pedro Eraso, Las Mercedes, Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas - Venezuela",
  "telefono_fijo": "+58 212 994 4327",
  "telefono_movil": "+58 424 283 8757",
  "whatsapp": "584242838757",
  "instagram": "@metrohub.ccs",
  "instagram_url": "https://instagram.com/metrohub.ccs",
  "email": "info@metrohubs.net",
  "nota_iva": "*Nuestros precios no incluyen IVA (16%)*"
}'::jsonb, 'Datos oficiales de ubicación, contacto y redes sociales de METRO-HUB'),
('ambiente_gallery', '{
  "categoria": "ambiente",
  "titulo": "Recepción y Áreas de Bienvenida",
  "fotos": [
    "assets/img/espacios/lobbys-y-recepcion/img-4226.jpg",
    "assets/img/espacios/lobbys-y-recepcion/img-4245.jpg",
    "assets/img/espacios/lobbys-y-recepcion/img-4237.jpg",
    "assets/img/espacios/lobbys-y-recepcion/img-4238.jpg",
    "assets/img/espacios/lobbys-y-recepcion/f4655ee8-ebc2-4687-be1e-8270c552c59c.jpg"
  ]
}'::jsonb, 'Fotografías de áreas comunes (Recepción, Lobbies de espera y Cafetería/Hidratación)')
ON CONFLICT (clave) DO UPDATE SET
    valor = EXCLUDED.valor,
    descripcion = EXCLUDED.descripcion,
    updated_at = now();

COMMIT;
