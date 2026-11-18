-- ==============================================================================
-- METRO-HUB · Esquema de Base de Datos PostgreSQL / Supabase
-- Ubicación: CC Paseo Las Mercedes, Piso 2, Caracas, Venezuela
-- Zona Horaria: America/Caracas
-- Versión: 2.0 (Fase de Pulido en Producción)
-- ==============================================================================

-- 1. Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Configuración de zona horaria por defecto para la sesión
SET timezone = 'America/Caracas';

-- ==============================================================================
-- 2. TABLA: spaces (Catálogo Real de Espacios)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.spaces (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    tipo TEXT NOT NULL CHECK (tipo IN ('sala', 'social', 'conferencia', 'coworking')),
    cap_maxima INTEGER NOT NULL CHECK (cap_maxima > 0),
    cap_mesa INTEGER CHECK (cap_mesa >= 0),
    cap_sillas INTEGER CHECK (cap_sillas >= 0),
    descripcion TEXT NOT NULL,
    incluye JSONB NOT NULL DEFAULT '[]'::jsonb,
    fotos JSONB NOT NULL DEFAULT '[]'::jsonb,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

-- ==============================================================================
-- 3. TABLA: plans (Planes por día y Membresías Mensuales)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.plans (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('day', 'month')),
    precio NUMERIC(10, 2),
    precio_periodo TEXT NOT NULL,
    badge TEXT,
    es_popular BOOLEAN NOT NULL DEFAULT false,
    descripcion TEXT NOT NULL,
    beneficios JSONB NOT NULL DEFAULT '[]'::jsonb,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

-- ==============================================================================
-- 4. TABLA: pricing_rules (Reglas de Tarifas Reales por Sala)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id TEXT NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    tipo_dia TEXT NOT NULL CHECK (tipo_dia IN ('lun_vie', 'sabado', 'domingo_feriado')),
    tarifa_1h NUMERIC(10, 2), -- Puede ser NULL si requiere confirmación con asesor
    horas_umbral INTEGER CHECK (horas_umbral > 0), -- N horas
    tarifa_desde_umbral NUMERIC(10, 2), -- Tarifa reducida aplicada a todas las horas
    tarifa_plana NUMERIC(10, 2), -- Tope máximo por día (si aplica)
    requiere_asesor BOOLEAN NOT NULL DEFAULT false,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    UNIQUE(space_id, tipo_dia)
);

-- ==============================================================================
-- 5. TABLA: business_hours (Horarios de Operación)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.business_hours (
    dia_semana INTEGER PRIMARY KEY CHECK (dia_semana BETWEEN 0 AND 6), -- 0=Domingo, 1=Lunes... 6=Sábado
    nombre_dia TEXT NOT NULL,
    apertura TIME NOT NULL,
    cierre TIME NOT NULL,
    activo BOOLEAN NOT NULL DEFAULT true
);

-- Tabla de días feriados venezolanos
CREATE TABLE IF NOT EXISTS public.holidays (
    fecha DATE PRIMARY KEY,
    descripcion TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

-- ==============================================================================
-- 6. TABLA: settings (Configuraciones del Sistema, IVA e IGTF)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.settings (
    clave TEXT PRIMARY KEY,
    valor JSONB NOT NULL,
    descripcion TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    updated_by TEXT
);

-- ==============================================================================
-- 7. TABLA: reservations (Reservas Reales - Inicia con CERO datos)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    telefono TEXT NOT NULL DEFAULT '',
    rol TEXT NOT NULL DEFAULT 'client' CHECK (rol IN ('client', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

CREATE OR REPLACE FUNCTION public.fn_create_profile_for_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, nombre, email, telefono)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'nombre', ''),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'telefono', '')
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_create_profile_for_user ON auth.users;
CREATE TRIGGER tr_create_profile_for_user
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.fn_create_profile_for_user();

INSERT INTO public.profiles (id, nombre, email, telefono)
SELECT id, COALESCE(raw_user_meta_data->>'nombre', ''), email,
       COALESCE(raw_user_meta_data->>'telefono', '')
FROM auth.users
ON CONFLICT (id) DO NOTHING;

CREATE SEQUENCE IF NOT EXISTS public.reservation_code_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    codigo TEXT NOT NULL UNIQUE, -- MH-0001 correlativo
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    days_map JSONB NOT NULL DEFAULT '{}'::jsonb,
    space_id TEXT REFERENCES public.spaces(id),
    plan_id TEXT REFERENCES public.plans(id),
    tipo TEXT NOT NULL CHECK (tipo IN ('hour', 'day', 'month')),
    fecha_inicio TIMESTAMPTZ NOT NULL,
    fecha_fin TIMESTAMPTZ NOT NULL,
    horas_total INTEGER NOT NULL DEFAULT 1,
    personas INTEGER NOT NULL CHECK (personas > 0),
    estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'cancelada', 'rechazada')),
    
    -- Cálculos económicos
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    alicuota_iva NUMERIC(5, 2) NOT NULL DEFAULT 16.00,
    monto_iva NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    igtf_activo BOOLEAN NOT NULL DEFAULT false,
    igtf_porcentaje NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    monto_igtf NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    desglose_oferta JSONB NOT NULL DEFAULT '{}'::jsonb,
    requiere_confirmacion_asesor BOOLEAN NOT NULL DEFAULT false,
    
    -- Datos de la cuenta autenticada y de su reserva
    cliente_nombre TEXT NOT NULL,
    cliente_email TEXT NOT NULL,
    cliente_telefono TEXT NOT NULL,
    cliente_cedula TEXT NOT NULL,
    cliente_tipo TEXT NOT NULL DEFAULT 'individual' CHECK (cliente_tipo IN ('individual', 'company')),
    empresa_nombre TEXT,
    empresa_rif TEXT,
    comentarios TEXT,
    
    -- Términos y condiciones
    terminos_version TEXT NOT NULL DEFAULT '1.0',
    terminos_aceptados_en TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    
    -- Metadatos y Auditoría
    ip_origen TEXT,
    notas_internas TEXT,
    creada_en TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now()),
    confirmada_en TIMESTAMPTZ,
    confirmada_por TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

ALTER TABLE public.reservations
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.reservations
ADD COLUMN IF NOT EXISTS days_map JSONB NOT NULL DEFAULT '{}'::jsonb;

-- ==============================================================================
-- 8. PREVENCIÓN DE DOBLE RESERVA (Exclusión sobre rangos temporales por espacio)
-- Evita colisiones de reservas solapadas en estados 'pendiente' y 'confirmada'
-- ==============================================================================
ALTER TABLE public.reservations
ADD CONSTRAINT no_double_booking_reservations
EXCLUDE USING gist (
    space_id WITH =,
    tstzrange(fecha_inicio, fecha_fin, '[)') WITH &&
)
WHERE (estado IN ('pendiente', 'confirmada') AND space_id IS NOT NULL);

-- ==============================================================================
-- 9. TABLA: blocked_slots (Bloqueo manual de horarios por mantenimiento o eventos)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.blocked_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id TEXT NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    fecha_inicio TIMESTAMPTZ NOT NULL,
    fecha_fin TIMESTAMPTZ NOT NULL,
    motivo TEXT NOT NULL, -- P. ej.: "Mantenimiento proyector", "Reserva WhatsApp", "VIP Event"
    creado_por TEXT NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

ALTER TABLE public.blocked_slots
ADD CONSTRAINT no_double_booking_blocked_slots
EXCLUDE USING gist (
    space_id WITH =,
    tstzrange(fecha_inicio, fecha_fin, '[)') WITH &&
);

-- ==============================================================================
-- 10. TABLA: audit_log (Bitácora de Auditoría para Administradores)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tabla TEXT NOT NULL,
    registro_id TEXT NOT NULL,
    accion TEXT NOT NULL CHECK (accion IN ('INSERT', 'UPDATE', 'DELETE', 'STATUS_CHANGE', 'BLOCK_SLOT', 'SETTING_CHANGE')),
    realizado_por TEXT NOT NULL,
    detalles JSONB NOT NULL DEFAULT '{}'::jsonb,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT timezone('America/Caracas', now())
);

-- ==============================================================================
-- 11. FUNCIONES Y TRIGGERS AUTOMÁTICOS
-- ==============================================================================

-- A) Generador correlativo del código de reserva MH-0001
CREATE OR REPLACE FUNCTION public.fn_assign_reservation_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
        NEW.codigo := 'MH-' || LPAD(nextval('public.reservation_code_seq')::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS tr_assign_reservation_code ON public.reservations;
CREATE TRIGGER tr_assign_reservation_code
BEFORE INSERT ON public.reservations
FOR EACH ROW
EXECUTE FUNCTION public.fn_assign_reservation_code();

-- B) Recálculo estricto de precios en el servidor (Seguridad contra manipulación)
CREATE OR REPLACE FUNCTION public.fn_calculate_and_validate_reservation()
RETURNS TRIGGER AS $$
DECLARE
    v_space public.spaces%ROWTYPE;
    v_tipo_dia TEXT;
    v_dow INTEGER;
    v_rule public.pricing_rules%ROWTYPE;
    v_is_holiday BOOLEAN;
    v_rate NUMERIC(10,2);
    v_subtotal NUMERIC(10,2);
    v_day RECORD;
    v_day_date DATE;
    v_day_count INTEGER;
    v_day_type TEXT;
    v_day_rule public.pricing_rules%ROWTYPE;
    v_day_rate NUMERIC(10,2);
    v_day_cost NUMERIC(10,2);
    v_needs_advisor BOOLEAN := false;
    v_today DATE;
    v_iva_alicuota NUMERIC(5,2);
    v_igtf_active BOOLEAN;
    v_igtf_pct NUMERIC(5,2);
BEGIN
    -- Validar que no supere capacidad máxima
    IF NEW.space_id IS NOT NULL THEN
        SELECT * INTO v_space FROM public.spaces WHERE id = NEW.space_id;
        IF NEW.personas > v_space.cap_maxima THEN
            RAISE EXCEPTION 'El aforo de % personas supera la capacidad máxima publicada de % (% personas).', 
                NEW.personas, v_space.nombre, v_space.cap_maxima;
        END IF;
    END IF;

    -- Obtener configuraciones de IVA e IGTF
    SELECT COALESCE((valor->>'alicuota')::NUMERIC, 16.00) INTO v_iva_alicuota 
    FROM public.settings WHERE clave = 'iva';
    
    SELECT COALESCE((valor->>'activo')::BOOLEAN, false), COALESCE((valor->>'porcentaje')::NUMERIC, 3.00)
    INTO v_igtf_active, v_igtf_pct 
    FROM public.settings WHERE clave = 'igtf';

    NEW.alicuota_iva := COALESCE(v_iva_alicuota, 16.00);
    NEW.igtf_activo := COALESCE(v_igtf_active, false);
    NEW.igtf_porcentaje := COALESCE(v_igtf_pct, 0.00);

    -- Determinar día de la semana
    v_dow := EXTRACT(DOW FROM NEW.fecha_inicio AT TIME ZONE 'America/Caracas');
    SELECT EXISTS(SELECT 1 FROM public.holidays WHERE fecha = (NEW.fecha_inicio AT TIME ZONE 'America/Caracas')::DATE)
    INTO v_is_holiday;

    IF v_is_holiday OR v_dow = 0 THEN
        v_tipo_dia := 'domingo_feriado';
    ELSIF v_dow = 6 THEN
        v_tipo_dia := 'sabado';
    ELSE
        v_tipo_dia := 'lun_vie';
    END IF;

    -- Cálculo para reservas por hora
    IF NEW.tipo = 'hour' THEN
        v_today := (now() AT TIME ZONE 'America/Caracas')::DATE;
        IF NEW.days_map <> '{}'::jsonb THEN
            v_subtotal := 0.00;
            FOR v_day IN SELECT key, value FROM jsonb_each(NEW.days_map) LOOP
                v_day_date := v_day.key::DATE;
                IF v_day_date < v_today OR v_day_date > (v_today + INTERVAL '1 year')::DATE THEN
                    RAISE EXCEPTION 'La fecha de reserva debe estar entre hoy y un año hacia el futuro.';
                END IF;
                v_day_count := jsonb_array_length(v_day.value);
                IF v_day_count = 0 THEN
                    CONTINUE;
                END IF;

                v_dow := EXTRACT(DOW FROM v_day_date);
                SELECT EXISTS(SELECT 1 FROM public.holidays WHERE fecha = v_day_date) INTO v_is_holiday;
                IF v_is_holiday OR v_dow = 0 THEN
                    v_day_type := 'domingo_feriado';
                ELSIF v_dow = 6 THEN
                    v_day_type := 'sabado';
                ELSE
                    v_day_type := 'lun_vie';
                END IF;

                IF NEW.space_id = 'gran-salon' OR v_day_type = 'domingo_feriado' THEN
                    v_needs_advisor := true;
                    CONTINUE;
                END IF;

                SELECT * INTO v_day_rule FROM public.pricing_rules
                WHERE space_id = NEW.space_id AND tipo_dia = v_day_type AND activo = true;
                IF NOT FOUND OR v_day_rule.tarifa_1h IS NULL THEN
                    v_needs_advisor := true;
                    CONTINUE;
                END IF;

                IF v_day_rule.horas_umbral IS NOT NULL AND v_day_count >= v_day_rule.horas_umbral THEN
                    v_day_rate := v_day_rule.tarifa_desde_umbral;
                ELSE
                    v_day_rate := v_day_rule.tarifa_1h;
                END IF;
                v_day_cost := v_day_count * v_day_rate;
                IF v_day_rule.tarifa_plana IS NOT NULL AND v_day_cost > v_day_rule.tarifa_plana THEN
                    v_day_cost := v_day_rule.tarifa_plana;
                END IF;
                v_subtotal := v_subtotal + v_day_cost;
            END LOOP;

            IF v_needs_advisor THEN
                NEW.requiere_confirmacion_asesor := true;
                NEW.subtotal := 0.00;
                NEW.monto_iva := 0.00;
                NEW.monto_igtf := 0.00;
                NEW.total := 0.00;
            ELSE
                NEW.requiere_confirmacion_asesor := false;
                NEW.subtotal := ROUND(v_subtotal, 2);
                NEW.monto_iva := ROUND(NEW.subtotal * (NEW.alicuota_iva / 100.00), 2);
                IF NEW.igtf_activo THEN
                    NEW.monto_igtf := ROUND((NEW.subtotal + NEW.monto_iva) * (NEW.igtf_porcentaje / 100.00), 2);
                ELSE
                    NEW.monto_igtf := 0.00;
                END IF;
                NEW.total := NEW.subtotal + NEW.monto_iva + NEW.monto_igtf;
            END IF;
        ELSIF (NEW.fecha_inicio AT TIME ZONE 'America/Caracas')::DATE < v_today
           OR (NEW.fecha_inicio AT TIME ZONE 'America/Caracas')::DATE > (v_today + INTERVAL '1 year')::DATE THEN
            RAISE EXCEPTION 'La fecha de reserva debe estar entre hoy y un año hacia el futuro.';
        ELSIF NEW.space_id = 'gran-salon' OR v_tipo_dia = 'domingo_feriado' THEN
            NEW.requiere_confirmacion_asesor := true;
            NEW.subtotal := 0.00;
            NEW.monto_iva := 0.00;
            NEW.monto_igtf := 0.00;
            NEW.total := 0.00;
        ELSE
            SELECT * INTO v_rule FROM public.pricing_rules 
            WHERE space_id = NEW.space_id AND tipo_dia = v_tipo_dia AND activo = true;

            IF NOT FOUND OR v_rule.tarifa_1h IS NULL THEN
                NEW.requiere_confirmacion_asesor := true;
            ELSE
                -- Regla: desde N horas se aplica tarifa reducida a todas las horas
                IF v_rule.horas_umbral IS NOT NULL AND NEW.horas_total >= v_rule.horas_umbral THEN
                    v_rate := v_rule.tarifa_desde_umbral;
                ELSE
                    v_rate := v_rule.tarifa_1h;
                END IF;

                v_subtotal := NEW.horas_total * v_rate;

                -- Regla: tarifa plana como tope máximo
                IF v_rule.tarifa_plana IS NOT NULL AND v_subtotal > v_rule.tarifa_plana THEN
                    v_subtotal := v_rule.tarifa_plana;
                END IF;

                NEW.subtotal := ROUND(v_subtotal, 2);
                NEW.monto_iva := ROUND(NEW.subtotal * (NEW.alicuota_iva / 100.00), 2);
                
                IF NEW.igtf_activo THEN
                    NEW.monto_igtf := ROUND((NEW.subtotal + NEW.monto_iva) * (NEW.igtf_porcentaje / 100.00), 2);
                ELSE
                    NEW.monto_igtf := 0.00;
                END IF;

                NEW.total := NEW.subtotal + NEW.monto_iva + NEW.monto_igtf;
            END IF;
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tr_validate_reservation_pricing ON public.reservations;
CREATE TRIGGER tr_validate_reservation_pricing
BEFORE INSERT OR UPDATE ON public.reservations
FOR EACH ROW
EXECUTE FUNCTION public.fn_calculate_and_validate_reservation();

-- ==============================================================================
-- 12. CONSULTA PÚBLICA SEGURA: Disponibilidad sin exponer datos personales
-- Devuelve únicamente franjas ocupadas para la sala solicitada
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.get_occupied_slots(
    p_space_id TEXT,
    p_date_start DATE,
    p_date_end DATE
)
RETURNS TABLE (
    space_id TEXT,
    inicio TIMESTAMPTZ,
    fin TIMESTAMPTZ,
    estado TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT r.space_id,
           (entry.key::DATE + make_interval(hours => slot.value::INTEGER)) AT TIME ZONE 'America/Caracas',
           (entry.key::DATE + make_interval(hours => slot.value::INTEGER) + INTERVAL '1 hour') AT TIME ZONE 'America/Caracas',
           'ocupado'::TEXT
    FROM public.reservations r
    CROSS JOIN LATERAL jsonb_each(r.days_map) AS entry
    CROSS JOIN LATERAL jsonb_array_elements_text(entry.value) AS slot(value)
    WHERE r.space_id = p_space_id
      AND r.estado IN ('pendiente', 'confirmada')
      AND r.days_map <> '{}'::jsonb
      AND entry.key::DATE BETWEEN p_date_start AND p_date_end
    UNION ALL
    SELECT r.space_id, r.fecha_inicio, r.fecha_fin, 'ocupado'::TEXT
    FROM public.reservations r
    WHERE r.space_id = p_space_id
      AND r.estado IN ('pendiente', 'confirmada')
      AND r.days_map = '{}'::jsonb
      AND (r.fecha_inicio AT TIME ZONE 'America/Caracas')::DATE BETWEEN p_date_start AND p_date_end
    UNION ALL
    SELECT b.space_id, b.fecha_inicio, b.fecha_fin, 'bloqueado'::TEXT
    FROM public.blocked_slots b
    WHERE b.space_id = p_space_id
      AND (b.fecha_inicio AT TIME ZONE 'America/Caracas')::DATE BETWEEN p_date_start AND p_date_end;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP FUNCTION IF EXISTS public.lookup_reservation(TEXT, TEXT);

-- ==============================================================================
-- 13. POLÍTICAS DE SEGURIDAD A NIVEL DE FILA (RLS)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND rol = 'admin'
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

ALTER TABLE public.spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Catálogos: Lectura pública anónima
DROP POLICY IF EXISTS "Public Read Spaces" ON public.spaces;
DROP POLICY IF EXISTS "Public Read Plans" ON public.plans;
DROP POLICY IF EXISTS "Public Read Pricing Rules" ON public.pricing_rules;
DROP POLICY IF EXISTS "Public Read Hours" ON public.business_hours;
DROP POLICY IF EXISTS "Public Read Holidays" ON public.holidays;
DROP POLICY IF EXISTS "Public Read Public Settings" ON public.settings;
CREATE POLICY "Public Read Spaces" ON public.spaces FOR SELECT USING (activo = true);
CREATE POLICY "Public Read Plans" ON public.plans FOR SELECT USING (activo = true);
CREATE POLICY "Public Read Pricing Rules" ON public.pricing_rules FOR SELECT USING (activo = true);
CREATE POLICY "Public Read Hours" ON public.business_hours FOR SELECT USING (activo = true);
CREATE POLICY "Public Read Holidays" ON public.holidays FOR SELECT USING (true);
CREATE POLICY "Public Read Public Settings" ON public.settings FOR SELECT USING (clave IN ('iva', 'igtf', 'general'));

-- Reservas:
-- 1) Los clientes autenticados solo pueden insertar sus propias reservas pendientes
DROP POLICY IF EXISTS "Public Insert Reservation" ON public.reservations;
DROP POLICY IF EXISTS "Admin Full Access Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Client Read Own Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Client Insert Own Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Admin Full Access Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users Read Own Profile" ON public.profiles;
DROP POLICY IF EXISTS "Users Update Own Profile" ON public.profiles;

CREATE POLICY "Users Read Own Profile" ON public.profiles
FOR SELECT TO authenticated USING (id = auth.uid() OR public.is_admin());
CREATE POLICY "Users Update Own Profile" ON public.profiles
FOR UPDATE TO authenticated USING (id = auth.uid() AND rol = 'client')
WITH CHECK (id = auth.uid() AND rol = 'client');
CREATE POLICY "Admin Full Access Profiles" ON public.profiles
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Client Read Own Reservations" ON public.reservations
FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Client Insert Own Reservations" ON public.reservations
FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid() AND estado = 'pendiente');
CREATE POLICY "Admin Full Access Reservations" ON public.reservations 
FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Blocked Slots y Audit Log: Solo administradores
DROP POLICY IF EXISTS "Admin Full Blocked Slots" ON public.blocked_slots;
DROP POLICY IF EXISTS "Admin Full Audit Log" ON public.audit_log;
CREATE POLICY "Admin Full Blocked Slots" ON public.blocked_slots FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin Full Audit Log" ON public.audit_log FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reservations TO authenticated;
GRANT SELECT ON public.spaces, public.plans, public.pricing_rules, public.business_hours, public.holidays, public.settings TO anon, authenticated;

-- ==============================================================================
-- 14. SEED DATA OFICIAL (CONFIGURACIÓN REAL - CERO RESERVAS DE PRUEBA)
-- ==============================================================================

-- A) Espacios Oficiales
INSERT INTO public.spaces (id, nombre, slug, tipo, cap_maxima, cap_mesa, cap_sillas, descripcion, incluye, fotos) VALUES
('beijing', 'Sala Beijing', 'sala-beijing', 'sala', 6, 6, 6, 
 'Espacio privado e insonorizado ideal para juntas directivas reducidas, entrevistas, consultorías y sesiones de trabajo ágiles de hasta 6 personas.',
 '["Agua y café gourmet ilimitados", "Wi-Fi corporativo de 500 Mbps", "Pantalla Smart TV / Video Beam", "Pizarrón acrílico y marcadores", "Mesa ejecutiva y sillas ergonómicas", "Climatización continua"]'::jsonb,
 '["assets/img/sala-reuniones.jpg"]'::jsonb),

('londres', 'Sala Londres', 'sala-londres', 'sala', 15, 12, 15, 
 'Sala ejecutiva de formato medio con mesa central de conferencias en madera noble, pantalla 4K y climatización independiente para presentaciones de impacto.',
 '["Agua y café gourmet ilimitados", "Wi-Fi corporativo de 500 Mbps", "Pantalla 4K / Video Beam HD", "Pizarrón móvil de vidrio templado", "Mesa de conferencias y sillas ergonómicas", "Tomas eléctricas integradas"]'::jsonb,
 '["assets/img/sala-reuniones.jpg"]'::jsonb),

('tokio', 'Sala Tokio', 'sala-tokio', 'sala', 15, 12, 15, 
 'Diseñada para capacitaciones grupales, dinámicas de equipo y reuniones híbridas con cámara gran angular y microfonía para videollamadas.',
 '["Agua y café gourmet ilimitados", "Wi-Fi corporativo de 500 Mbps", "Sistema de videoconferencia 4K", "Pizarrón acrílico doble", "Mesa ejecutiva y sillas de soporte lumbar", "Aire acondicionado"]'::jsonb,
 '["assets/img/sala-reuniones.jpg"]'::jsonb),

('berlin', 'Sala Berlín', 'sala-berlin', 'sala', 15, 12, 15, 
 'Amplitud, acústica optimizada y mobiliario reconfigurable para talleres de estrategia, presentaciones corporativas y juntas de hasta 15 participantes.',
 '["Agua y café gourmet ilimitados", "Wi-Fi corporativo de 500 Mbps", "Video Beam de alta luminosidad", "Pizarrón de vidrio templado", "Mesa modular y sillas confortables", "Soporte técnico al inicio"]'::jsonb,
 '["assets/img/sala-reuniones.jpg"]'::jsonb),

('area-social', 'Área Social', 'area-social', 'social', 25, 16, 25, 
 'Nuestra icónica zona sobre césped sintético verde con bancos vinotinto corridos, mesas negras y sillas rojas de diseño. Perfecta para meetups, after-offices y dinámicas.',
 '["Barra de café y refrigerios cercana", "Césped sintético y sofás vinotinto exclusivos", "Mesas y sillas de diseño", "Iluminación cálida y sonido ambiental", "Wi-Fi ilimitado de 500 Mbps", "Climatización"]'::jsonb,
 '["assets/img/coworking-turf-red-chairs.jpg"]'::jsonb),

('gran-salon', 'Gran Salón de Conferencias', 'gran-salon', 'conferencia', 190, NULL, 190, 
 'El espacio más imponente de Las Mercedes para conferencias masivas, asambleas, lanzamientos de producto y foros empresariales hasta 190 personas.',
 '["Escenario, podio y atril institucional", "Sistema de sonido profesional para eventos", "Doble proyección sincronizada", "Climatización industrial", "Área anexa para acreditación y coffee break", "Operadores técnicos en sitio"]'::jsonb,
 '["assets/img/area-social-open.jpg"]'::jsonb)
ON CONFLICT (id) DO UPDATE SET 
    nombre = EXCLUDED.nombre,
    cap_maxima = EXCLUDED.cap_maxima,
    cap_mesa = EXCLUDED.cap_mesa,
    cap_sillas = EXCLUDED.cap_sillas,
    descripcion = EXCLUDED.descripcion,
    incluye = EXCLUDED.incluye,
    fotos = EXCLUDED.fotos;

-- B) Reglas de Tarifas Reales (Sección 4 de la Consigna)
INSERT INTO public.pricing_rules (space_id, tipo_dia, tarifa_1h, horas_umbral, tarifa_desde_umbral, tarifa_plana, requiere_asesor) VALUES
-- Beijing: Lun-Vie 1h=$15, desde 2h=$10; Sab 1h=$20, desde 2h=$18
('beijing', 'lun_vie', 15.00, 2, 10.00, NULL, false),
('beijing', 'sabado', 20.00, 2, 18.00, NULL, false),
('beijing', 'domingo_feriado', NULL, NULL, NULL, NULL, true),

-- Londres: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
('londres', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('londres', 'sabado', 41.00, 2, 38.00, 300.00, false),
('londres', 'domingo_feriado', NULL, NULL, NULL, NULL, true),

-- Tokio: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
('tokio', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('tokio', 'sabado', 41.00, 2, 38.00, 300.00, false),
('tokio', 'domingo_feriado', NULL, NULL, NULL, NULL, true),

-- Berlín: Lun-Vie 1h=$35, desde 2h=$30, Plana=$250; Sab 1h=$41, desde 2h=$38, Plana=$300
('berlin', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('berlin', 'sabado', 41.00, 2, 38.00, 300.00, false),
('berlin', 'domingo_feriado', NULL, NULL, NULL, NULL, true),

-- Área Social: Lun-Vie 1h=$55, desde 3h=$40; Sab 1h=$65, desde 3h=$55
('area-social', 'lun_vie', 55.00, 3, 40.00, NULL, false),
('area-social', 'sabado', 65.00, 3, 55.00, NULL, false),
('area-social', 'domingo_feriado', NULL, NULL, NULL, NULL, true),

-- Gran Salón: Tarifa a confirmar con un asesor siempre
('gran-salon', 'lun_vie', NULL, NULL, NULL, NULL, true),
('gran-salon', 'sabado', NULL, NULL, NULL, NULL, true),
('gran-salon', 'domingo_feriado', NULL, NULL, NULL, NULL, true)
ON CONFLICT (space_id, tipo_dia) DO UPDATE SET
    tarifa_1h = EXCLUDED.tarifa_1h,
    horas_umbral = EXCLUDED.horas_umbral,
    tarifa_desde_umbral = EXCLUDED.tarifa_desde_umbral,
    tarifa_plana = EXCLUDED.tarifa_plana,
    requiere_asesor = EXCLUDED.requiere_asesor;

-- C) Horarios de Negocio (Lun-Vie 8:00 a 21:00, Sáb-Dom 9:00 a 20:00)
INSERT INTO public.business_hours (dia_semana, nombre_dia, apertura, cierre) VALUES
(1, 'Lunes', '08:00:00', '21:00:00'),
(2, 'Martes', '08:00:00', '21:00:00'),
(3, 'Miércoles', '08:00:00', '21:00:00'),
(4, 'Jueves', '08:00:00', '21:00:00'),
(5, 'Viernes', '08:00:00', '21:00:00'),
(6, 'Sábado', '09:00:00', '20:00:00'),
(0, 'Domingo', '09:00:00', '20:00:00')
ON CONFLICT (dia_semana) DO UPDATE SET apertura = EXCLUDED.apertura, cierre = EXCLUDED.cierre;

-- D) Configuraciones del Sistema (IVA al 16% configurable, IGTF apagado por defecto)
INSERT INTO public.settings (clave, valor, descripcion) VALUES
('iva', '{"alicuota": 16.00, "nombre": "IVA General Venezuela"}'::jsonb, 'Alícuota oficial de Impuesto al Valor Agregado'),
('igtf', '{"activo": false, "porcentaje": 3.00, "nombre": "IGTF Divisas"}'::jsonb, 'Impuesto a Grandes Transacciones Financieras en divisas'),
('general', '{"horas_bloqueo_temporal": 24, "notificacion_email": "info@metrohubs.net"}'::jsonb, 'Configuración general de reservas y notificaciones')
ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor;
