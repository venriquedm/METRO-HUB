-- ==============================================================================
-- METRO-HUB · Migración Idempotente: Fotografías Oficiales y Depuración de Inventario
-- Ejecutar en el SQL Editor de Supabase (NO borra reservas históricas existentes)
-- ==============================================================================

-- 1. Asegurar columna fotos (JSONB) en public.physical_units
ALTER TABLE public.physical_units
ADD COLUMN IF NOT EXISTS fotos JSONB NOT NULL DEFAULT '[]'::jsonb;

-- 2. Actualizar rutas oficiales de fotografías en public.spaces
UPDATE public.spaces SET fotos = '["assets/img/espacios/sala-beijing-1.jpeg", "assets/img/espacios/sala-beijing-2.jpeg"]'::jsonb WHERE id = 'beijing';
UPDATE public.spaces SET fotos = '["assets/img/espacios/sala-londres-1.jpeg", "assets/img/espacios/sala-londres-2.jpeg"]'::jsonb WHERE id = 'londres';
UPDATE public.spaces SET fotos = '["assets/img/espacios/sala-tokio-1.jpeg"]'::jsonb WHERE id = 'tokio';
UPDATE public.spaces SET fotos = '["assets/img/espacios/sala-berlin-1.jpeg"]'::jsonb WHERE id = 'berlin';
UPDATE public.spaces SET fotos = '["assets/img/espacios/area-social-1.jpeg"]'::jsonb WHERE id = 'area-social';
UPDATE public.spaces SET fotos = '["assets/img/espacios/sala-metropolis-1.jpeg", "assets/img/espacios/sala-metropolis-2.jpeg"]'::jsonb WHERE id = 'gran-salon';

-- 3. Desactivar cualquier espacio de prueba que no pertenezca al inventario real
UPDATE public.spaces
SET activo = false
WHERE id NOT IN ('beijing', 'londres', 'tokio', 'berlin', 'area-social', 'gran-salon');

-- 4. Actualizar rutas oficiales de fotografías en las 4 Oficinas Privadas y 12 Escritorios Fijos
UPDATE public.physical_units SET fotos = '["assets/img/espacios/oficina-hong-kong.jpeg"]'::jsonb WHERE id = 'oficina-privada-1';
UPDATE public.physical_units SET fotos = '["assets/img/espacios/oficina-5.jpeg"]'::jsonb WHERE id = 'oficina-privada-2';
UPDATE public.physical_units SET fotos = '["assets/img/espacios/oficina-10-escritorios-fijos.jpeg"]'::jsonb WHERE id = 'oficina-privada-3';
UPDATE public.physical_units SET fotos = '["assets/img/espacios/oficina-11-escritorios-fijos.jpeg"]'::jsonb WHERE id = 'oficina-privada-4';

UPDATE public.physical_units
SET fotos = '["assets/img/espacios/oficina-10-escritorios-fijos.jpeg", "assets/img/espacios/oficina-11-escritorios-fijos.jpeg"]'::jsonb
WHERE tipo = 'escritorio_fijo';

-- 5. Desactivar oficinas extra/prueba fuera de las 4 Oficinas Privadas oficiales (preserva reservas históricas)
UPDATE public.physical_units
SET activo = false
WHERE tipo IN ('oficina_ejecutiva_4', 'oficina_ejecutiva_6_8')
   OR id IN ('oficina-ejecutiva-a', 'oficina-ejecutiva-b')
   OR (tipo = 'oficina_privada' AND id NOT IN ('oficina-privada-1', 'oficina-privada-2', 'oficina-privada-3', 'oficina-privada-4'));
