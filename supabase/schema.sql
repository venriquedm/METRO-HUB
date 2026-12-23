-- ==============================================================================
-- METRO-HUB · Esquema Definitivo de Base de Datos PostgreSQL / Supabase
-- Ubicación: Av. Pedro Eraso, Las Mercedes, Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas - Venezuela
-- Zona Horaria: America/Caracas
-- Ejecutar completo en el SQL Editor de Supabase (idempotente)
-- ==============================================================================

-- 1. Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

SET timezone = 'America/Caracas';

-- ==============================================================================
-- 2. TABLA: public.profiles (Perfiles de Clientes, Asesores y Administradores)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    document_id TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin', 'asesor')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Compatibilidad si existía una versión anterior de profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name TEXT NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS document_id TEXT NOT NULL DEFAULT '';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'client';
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_role_check CHECK (role IN ('client', 'admin', 'asesor'));

-- Trigger automático para crear perfil al registrarse en auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, phone, document_id, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'nombre', ''),
        COALESCE(NEW.email, ''),
        COALESCE(NEW.raw_user_meta_data->>'phone', NEW.raw_user_meta_data->>'telefono', ''),
        COALESCE(NEW.raw_user_meta_data->>'document_id', NEW.raw_user_meta_data->>'cedula', ''),
        'client'
    )
    ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        email = COALESCE(NULLIF(EXCLUDED.email, ''), public.profiles.email),
        phone = COALESCE(NULLIF(EXCLUDED.phone, ''), public.profiles.phone),
        document_id = COALESCE(NULLIF(EXCLUDED.document_id, ''), public.profiles.document_id);

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_create_profile_for_user ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Backfill seguro para usuarios ya existentes en auth.users
INSERT INTO public.profiles (id, full_name, email, phone, document_id, role)
SELECT
    u.id,
    COALESCE(u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'nombre', ''),
    COALESCE(u.email, ''),
    COALESCE(u.raw_user_meta_data->>'phone', u.raw_user_meta_data->>'telefono', ''),
    COALESCE(u.raw_user_meta_data->>'document_id', u.raw_user_meta_data->>'cedula', ''),
    'client'
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- ==============================================================================
-- 3. CATÁLOGOS BASE (spaces, plans, pricing_rules, physical_units, business_hours, holidays, settings)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.spaces (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    tipo TEXT NOT NULL CHECK (tipo IN ('sala', 'social', 'conferencia', 'coworking')),
    categoria TEXT NOT NULL CHECK (categoria IN ('area-social', 'salas', 'eventos', 'metropolis', 'coworking')),
    capacidad_max INTEGER NOT NULL CHECK (capacidad_max > 0),
    capacidad_mesa TEXT,
    capacidad_sillas TEXT,
    equipamiento JSONB NOT NULL DEFAULT '[]'::jsonb,
    descripcion TEXT NOT NULL,
    fotos JSONB NOT NULL DEFAULT '[]'::jsonb,
    elegible_bolsa_horas BOOLEAN NOT NULL DEFAULT false,
    cover_image TEXT,
    gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_desks INTEGER NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.spaces ADD COLUMN IF NOT EXISTS elegible_bolsa_horas BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.spaces ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE public.spaces ADD COLUMN IF NOT EXISTS gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.spaces ADD COLUMN IF NOT EXISTS total_desks INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.plans (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('por_dia', 'mensual')),
    precio NUMERIC(10, 2),
    precio_periodo TEXT NOT NULL,
    frecuencia TEXT NOT NULL DEFAULT '',
    espacio TEXT NOT NULL DEFAULT '',
    horas_sala TEXT NOT NULL DEFAULT '',
    horas_sala_mes INTEGER NOT NULL DEFAULT 0,
    unit_type TEXT,
    badge TEXT,
    es_popular BOOLEAN NOT NULL DEFAULT false,
    descripcion TEXT NOT NULL,
    beneficios JSONB NOT NULL DEFAULT '[]'::jsonb,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.physical_units (
    id TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('oficina_privada', 'oficina_ejecutiva_4', 'oficina_ejecutiva_6_8', 'escritorio_fijo')),
    plan_id TEXT REFERENCES public.plans(id) ON DELETE SET NULL,
    capacidad_min INTEGER NOT NULL DEFAULT 1 CHECK (capacidad_min > 0),
    capacidad_max INTEGER NOT NULL DEFAULT 1 CHECK (capacidad_max >= capacidad_min),
    descripcion TEXT NOT NULL DEFAULT '',
    fotos JSONB NOT NULL DEFAULT '[]'::jsonb,
    monthly_price NUMERIC(10, 2),
    total_desks INTEGER NOT NULL DEFAULT 0,
    supports_fixed_desk BOOLEAN NOT NULL DEFAULT false,
    supports_team_4_plan BOOLEAN NOT NULL DEFAULT false,
    cover_image TEXT,
    gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS fotos JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS monthly_price NUMERIC(10, 2);
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS total_desks INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS supports_fixed_desk BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS supports_team_4_plan BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE public.physical_units ADD COLUMN IF NOT EXISTS gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS public.pricing_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id TEXT NOT NULL REFERENCES public.spaces(id) ON DELETE CASCADE,
    tipo_dia TEXT NOT NULL CHECK (tipo_dia IN ('lun_vie', 'sabado', 'domingo_feriado', 'feriado')),
    tarifa_1h NUMERIC(10, 2),
    horas_umbral INTEGER CHECK (horas_umbral > 0),
    tarifa_desde_umbral NUMERIC(10, 2),
    tarifa_plana NUMERIC(10, 2),
    requiere_asesor BOOLEAN NOT NULL DEFAULT false,
    activo BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (space_id, tipo_dia)
);

CREATE TABLE IF NOT EXISTS public.business_hours (
    dia_semana INTEGER PRIMARY KEY CHECK (dia_semana BETWEEN 0 AND 6),
    nombre_dia TEXT NOT NULL,
    apertura TIME NOT NULL,
    cierre TIME NOT NULL,
    abierto BOOLEAN NOT NULL DEFAULT true,
    activo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS public.holidays (
    fecha DATE PRIMARY KEY,
    descripcion TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.settings (
    clave TEXT PRIMARY KEY,
    valor JSONB NOT NULL,
    descripcion TEXT,
    social_daily_individual_limit INTEGER NOT NULL DEFAULT 20,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.settings ADD COLUMN IF NOT EXISTS social_daily_individual_limit INTEGER NOT NULL DEFAULT 20;

-- ==============================================================================
-- 4. TABLA: public.reservations (Correlativo MH-0001)
-- ==============================================================================
CREATE SEQUENCE IF NOT EXISTS public.reservation_code_seq START WITH 1 INCREMENT BY 1;
CREATE SEQUENCE IF NOT EXISTS public.hour_redemption_code_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.reservations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code TEXT NOT NULL UNIQUE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    space_id TEXT,
    plan_id TEXT,
    reservation_type TEXT NOT NULL CHECK (reservation_type IN ('puntual', 'mensual', 'canje_horas')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    iva NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    included_room_hours INTEGER NOT NULL DEFAULT 0 CHECK (included_room_hours >= 0),
    desks_count INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'pendiente' CHECK (status IN ('pendiente', 'confirmada', 'cancelada', 'rechazada')),
    client_comments TEXT DEFAULT '',
    admin_notes TEXT DEFAULT '',
    terms_version TEXT NOT NULL DEFAULT '1.0',
    terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    confirmed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Asegurar columnas en caso de actualización sobre tabla existente
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS code TEXT;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS space_id TEXT;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS plan_id TEXT;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS reservation_type TEXT DEFAULT 'puntual';
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS end_date DATE;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS details_json JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS iva NUMERIC(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS total NUMERIC(10, 2) NOT NULL DEFAULT 0.00;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS included_room_hours INTEGER NOT NULL DEFAULT 0;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS desks_count INTEGER NOT NULL DEFAULT 1;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'pendiente';
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS client_comments TEXT DEFAULT '';
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS admin_notes TEXT DEFAULT '';
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS terms_version TEXT NOT NULL DEFAULT '1.0';
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS confirmed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;
ALTER TABLE public.reservations ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_reservations_user_id ON public.reservations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reservations_space_dates ON public.reservations (space_id, start_date, end_date) WHERE status IN ('pendiente', 'confirmada');
CREATE INDEX IF NOT EXISTS idx_reservations_status ON public.reservations (status, created_at DESC);

-- Trigger generador de código correlativo (MH-0001 para reservas / CH-0001 para canje_horas)
CREATE OR REPLACE FUNCTION public.fn_assign_reservation_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF NEW.code IS NULL OR btrim(NEW.code) = '' THEN
        IF NEW.reservation_type = 'canje_horas' THEN
            NEW.code := 'CH-' || LPAD(nextval('public.hour_redemption_code_seq')::TEXT, 4, '0');
        ELSE
            NEW.code := 'MH-' || LPAD(nextval('public.reservation_code_seq')::TEXT, 4, '0');
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS tr_assign_reservation_code ON public.reservations;
CREATE TRIGGER tr_assign_reservation_code
BEFORE INSERT ON public.reservations
FOR EACH ROW EXECUTE FUNCTION public.fn_assign_reservation_code();

-- ==============================================================================
-- 5. TABLA: public.hour_wallets (Bolsa de Horas de Sala)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.hour_wallets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reservation_id UUID UNIQUE REFERENCES public.reservations(id) ON DELETE CASCADE,
    plan_name TEXT NOT NULL DEFAULT '',
    total_hours INTEGER NOT NULL CHECK (total_hours > 0),
    used_hours INTEGER NOT NULL DEFAULT 0 CHECK (used_hours >= 0 AND used_hours <= total_hours),
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    eligible_spaces TEXT[] NOT NULL DEFAULT ARRAY['beijing', 'londres'],
    status TEXT NOT NULL DEFAULT 'activa' CHECK (status IN ('activa', 'agotada', 'vencida')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hour_wallets_user_id ON public.hour_wallets (user_id, status);

-- ==============================================================================
-- 6. TABLAS AUXILIARES: public.blocked_slots y public.audit_log
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.blocked_slots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    space_id TEXT NOT NULL,
    slot_date DATE NOT NULL,
    blocked_hours JSONB NOT NULL DEFAULT '[]'::jsonb,
    reason TEXT NOT NULL DEFAULT '',
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.audit_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    action TEXT NOT NULL,
    performed_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ==============================================================================
-- 7. FUNCIÓN HELPER DE ROLES (Admin / Asesor)
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role IN ('admin', 'asesor')
    );
$$;

-- ==============================================================================
-- 8. FUNCIONES RPC (SECURITY DEFINER)
-- ==============================================================================

-- 8A) Confirmar reserva y abonar horas automáticamente a hour_wallets
CREATE OR REPLACE FUNCTION public.confirm_reservation_and_credit_hours(
    p_reservation_id UUID,
    p_admin_note TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_role TEXT;
    v_res public.reservations%ROWTYPE;
    v_wallet public.hour_wallets%ROWTYPE;
    v_wallet_created BOOLEAN := false;
    v_plan_name TEXT;
    v_eligible_spaces TEXT[] := ARRAY['beijing', 'londres'];
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Debes iniciar sesión para realizar esta acción.';
    END IF;

    SELECT role INTO v_role FROM public.profiles WHERE id = v_uid;
    IF v_role IS NULL OR v_role NOT IN ('admin', 'asesor') THEN
        RAISE EXCEPTION 'Acceso denegado: solo administradores o asesores pueden confirmar reservas.';
    END IF;

    SELECT COALESCE(array_agg(id ORDER BY id), ARRAY['beijing', 'londres'])
    INTO v_eligible_spaces
    FROM public.spaces
    WHERE elegible_bolsa_horas = true AND activo = true;

    SELECT * INTO v_res FROM public.reservations WHERE id = p_reservation_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Reserva no encontrada.';
    END IF;

    UPDATE public.reservations
    SET status = 'confirmada',
        admin_notes = COALESCE(NULLIF(p_admin_note, ''), admin_notes),
        confirmed_by = v_uid,
        confirmed_at = now()
    WHERE id = p_reservation_id
    RETURNING * INTO v_res;

    INSERT INTO public.audit_log (table_name, record_id, action, performed_by, details)
    VALUES (
        'reservations',
        v_res.id::TEXT,
        'CONFIRM_RESERVATION',
        v_uid,
        jsonb_build_object(
            'code', v_res.code,
            'admin_note', COALESCE(p_admin_note, ''),
            'included_room_hours', v_res.included_room_hours
        )
    );

    IF COALESCE(v_res.included_room_hours, 0) > 0 THEN
        SELECT * INTO v_wallet FROM public.hour_wallets WHERE reservation_id = v_res.id;
        IF NOT FOUND THEN
            SELECT COALESCE(p.nombre, v_res.details_json->>'plan_name', v_res.plan_id, 'Membresía METRO-HUB')
            INTO v_plan_name
            FROM public.plans p
            WHERE p.id = v_res.plan_id;

            v_plan_name := COALESCE(v_plan_name, v_res.details_json->>'plan_name', 'Membresía METRO-HUB');

            INSERT INTO public.hour_wallets (
                user_id,
                reservation_id,
                plan_name,
                total_hours,
                used_hours,
                valid_from,
                valid_until,
                eligible_spaces,
                status
            ) VALUES (
                v_res.user_id,
                v_res.id,
                v_plan_name,
                v_res.included_room_hours,
                0,
                v_res.start_date,
                v_res.end_date,
                v_eligible_spaces,
                'activa'
            )
            RETURNING * INTO v_wallet;

            v_wallet_created := true;

            INSERT INTO public.audit_log (table_name, record_id, action, performed_by, details)
            VALUES (
                'hour_wallets',
                v_wallet.id::TEXT,
                'CREDIT_HOURS',
                v_uid,
                jsonb_build_object(
                    'reservation_code', v_res.code,
                    'total_hours', v_wallet.total_hours,
                    'valid_from', v_wallet.valid_from,
                    'valid_until', v_wallet.valid_until
                )
            );
        END IF;
    END IF;

    RETURN jsonb_build_object(
        'reservation', row_to_json(v_res),
        'wallet', CASE WHEN v_wallet.id IS NOT NULL THEN row_to_json(v_wallet) ELSE NULL END,
        'wallet_created', v_wallet_created
    );
END;
$$;

-- 8B) Canjear horas de sala (un día) desde la Bolsa de Horas ($0 USD, código CH-XXXX, estado confirmada)
CREATE OR REPLACE FUNCTION public.redeem_room_hours(
    p_wallet_id UUID,
    p_space_id TEXT,
    p_date DATE,
    p_slots JSONB,
    p_hours_count INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF p_hours_count IS NULL OR p_hours_count <= 0 THEN
        RAISE EXCEPTION 'Debes seleccionar al menos 1 hora para canjear.';
    END IF;
    IF p_slots IS NULL OR jsonb_typeof(p_slots) <> 'array' OR jsonb_array_length(p_slots) <> p_hours_count THEN
        RAISE EXCEPTION 'La cantidad de bloques horarios no coincide con las horas solicitadas.';
    END IF;
    RETURN public.redeem_room_hours_batch(
        p_wallet_id,
        p_space_id,
        jsonb_build_array(jsonb_build_object('date', p_date::TEXT, 'slots', p_slots))
    );
END;
$$;

-- 8B-2) Canje multi-día atómico desde la Bolsa de Horas ($0 USD, código CH-XXXX, estado confirmada)
-- p_entries: [{"date":"2026-12-16","slots":[9,10]}, {"date":"2026-12-18","slots":[14]}]
CREATE OR REPLACE FUNCTION public.redeem_room_hours_batch(
    p_wallet_id UUID,
    p_space_id TEXT,
    p_entries JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_uid UUID := auth.uid();
    v_wallet public.hour_wallets%ROWTYPE;
    v_profile public.profiles%ROWTYPE;
    v_space_name TEXT;
    v_parent_code TEXT;
    v_entry JSONB;
    v_date DATE;
    v_slots JSONB;
    v_slot INTEGER;
    v_total_hours INTEGER := 0;
    v_min_date DATE := NULL;
    v_max_date DATE := NULL;
    v_days_map JSONB := '{}'::jsonb;
    v_new_used INTEGER;
    v_new_status TEXT;
    v_conflict BOOLEAN := false;
    v_res public.reservations%ROWTYPE;
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Debes iniciar sesión para canjear tus horas de sala.';
    END IF;

    IF p_entries IS NULL OR jsonb_typeof(p_entries) <> 'array' OR jsonb_array_length(p_entries) = 0 THEN
        RAISE EXCEPTION 'Debes seleccionar al menos un día y un bloque horario para canjear.';
    END IF;

    SELECT * INTO v_wallet
    FROM public.hour_wallets
    WHERE id = p_wallet_id AND user_id = v_uid
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'No se encontró la bolsa de horas seleccionada en tu cuenta.';
    END IF;

    IF v_wallet.status <> 'activa' THEN
        RAISE EXCEPTION 'Esta bolsa de horas ya no se encuentra activa.';
    END IF;

    IF NOT (p_space_id = ANY(v_wallet.eligible_spaces))
       OR NOT EXISTS (
           SELECT 1
           FROM public.spaces s
           WHERE s.id = p_space_id
             AND s.elegible_bolsa_horas = true
             AND s.activo = true
       ) THEN
        RAISE EXCEPTION 'Las horas incluidas en planes mensuales son canjeables únicamente en Sala Beijing y Sala Londres.';
    END IF;

    -- Validar cada fecha, sus bloques horarios y colisiones antes de descontar
    FOR v_entry IN SELECT value FROM jsonb_array_elements(p_entries) LOOP
        v_date := (v_entry->>'date')::DATE;
        v_slots := v_entry->'slots';

        IF v_date IS NULL OR v_slots IS NULL OR jsonb_typeof(v_slots) <> 'array' OR jsonb_array_length(v_slots) = 0 THEN
            RAISE EXCEPTION 'Cada día seleccionado debe incluir al menos un bloque horario.';
        END IF;

        IF EXTRACT(DOW FROM v_date) = 0 THEN
            RAISE EXCEPTION 'METRO-HUB permanece cerrado los domingos (%).', v_date;
        END IF;

        IF v_date < v_wallet.valid_from OR v_date > v_wallet.valid_until THEN
            RAISE EXCEPTION 'La fecha % está fuera de la vigencia de tu bolsa (% al %).', v_date, v_wallet.valid_from, v_wallet.valid_until;
        END IF;

        FOR v_slot IN SELECT (value)::INTEGER FROM jsonb_array_elements_text(v_slots) LOOP
            SELECT EXISTS (
                SELECT 1
                FROM public.reservations r
                WHERE r.space_id = p_space_id
                  AND r.status IN ('pendiente', 'confirmada')
                  AND r.details_json ? 'days_map'
                  AND (r.details_json->'days_map') ? v_date::TEXT
                  AND EXISTS (
                      SELECT 1
                      FROM jsonb_array_elements_text((r.details_json->'days_map')->(v_date::TEXT)) AS h(val)
                      WHERE h.val::INTEGER = v_slot
                  )
            ) OR EXISTS (
                SELECT 1
                FROM public.blocked_slots b
                WHERE b.space_id = p_space_id
                  AND b.slot_date = v_date
                  AND EXISTS (
                      SELECT 1
                      FROM jsonb_array_elements_text(b.blocked_hours) AS bh(val)
                      WHERE bh.val::INTEGER = v_slot
                  )
            ) INTO v_conflict;

            IF v_conflict THEN
                RAISE EXCEPTION 'El bloque de las %:00 del % acaba de ser ocupado. Por favor elige otro horario.', LPAD(v_slot::TEXT, 2, '0'), v_date;
            END IF;
        END LOOP;

        v_total_hours := v_total_hours + jsonb_array_length(v_slots);
        v_days_map := v_days_map || jsonb_build_object(v_date::TEXT, v_slots);
        IF v_min_date IS NULL OR v_date < v_min_date THEN v_min_date := v_date; END IF;
        IF v_max_date IS NULL OR v_date > v_max_date THEN v_max_date := v_date; END IF;
    END LOOP;

    IF v_total_hours <= 0 THEN
        RAISE EXCEPTION 'Debes seleccionar al menos 1 hora para canjear.';
    END IF;

    IF (v_wallet.total_hours - v_wallet.used_hours) < v_total_hours THEN
        RAISE EXCEPTION 'No tienes suficientes horas disponibles en esta bolsa (solicitadas: %, disponibles: %).', v_total_hours, (v_wallet.total_hours - v_wallet.used_hours);
    END IF;

    SELECT * INTO v_profile FROM public.profiles WHERE id = v_uid;
    SELECT COALESCE(nombre, p_space_id) INTO v_space_name FROM public.spaces WHERE id = p_space_id;
    SELECT code INTO v_parent_code FROM public.reservations WHERE id = v_wallet.reservation_id;

    v_new_used := v_wallet.used_hours + v_total_hours;
    v_new_status := CASE WHEN v_new_used >= v_wallet.total_hours THEN 'agotada' ELSE 'activa' END;

    UPDATE public.hour_wallets
    SET used_hours = v_new_used,
        status = v_new_status
    WHERE id = v_wallet.id
    RETURNING * INTO v_wallet;

    INSERT INTO public.reservations (
        user_id,
        space_id,
        plan_id,
        reservation_type,
        start_date,
        end_date,
        details_json,
        subtotal,
        iva,
        total,
        included_room_hours,
        status,
        client_comments,
        terms_version,
        terms_accepted_at,
        confirmed_by,
        confirmed_at
    ) VALUES (
        v_uid,
        p_space_id,
        NULL,
        'canje_horas',
        v_min_date,
        v_max_date,
        jsonb_build_object(
            'wallet_id', v_wallet.id,
            'parent_reservation_code', COALESCE(v_parent_code, ''),
            'plan_name', v_wallet.plan_name,
            'space_name', COALESCE(v_space_name, p_space_id),
            'days_map', v_days_map,
            'hours_count', v_total_hours,
            'cliente_nombre', COALESCE(v_profile.full_name, ''),
            'cliente_email', COALESCE(v_profile.email, ''),
            'cliente_telefono', COALESCE(v_profile.phone, ''),
            'cliente_cedula', COALESCE(v_profile.document_id, '')
        ),
        0.00,
        0.00,
        0.00,
        0,
        'confirmada',
        'Canje directo de ' || v_total_hours || 'h desde Bolsa de Horas (' || v_wallet.plan_name || ')',
        '1.0',
        now(),
        v_uid,
        now()
    )
    RETURNING * INTO v_res;

    INSERT INTO public.audit_log (table_name, record_id, action, performed_by, details)
    VALUES (
        'reservations',
        v_res.id::TEXT,
        'REDEEM_HOURS',
        v_uid,
        jsonb_build_object(
            'code', v_res.code,
            'parent_reservation_code', COALESCE(v_parent_code, ''),
            'wallet_id', v_wallet.id,
            'space_id', p_space_id,
            'days_map', v_days_map,
            'hours_count', v_total_hours
        )
    );

    RETURN jsonb_build_object(
        'reservation', row_to_json(v_res),
        'wallet', row_to_json(v_wallet)
    );
END;
$$;

-- 8C) Consulta pública segura de disponibilidad (CERO datos personales del cliente)
DROP FUNCTION IF EXISTS public.get_occupied_slots(TEXT, DATE, DATE);
CREATE OR REPLACE FUNCTION public.get_occupied_slots(
    p_space_id TEXT,
    p_from DATE,
    p_to DATE
)
RETURNS TABLE (
    space_id TEXT,
    slot_date DATE,
    occupied_hours JSONB,
    unit_id TEXT,
    status TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    RETURN QUERY
    -- Bloques horarios de reservas por sala (puntual o canje_horas)
    SELECT
        r.space_id,
        entry.key::DATE AS slot_date,
        entry.value AS occupied_hours,
        NULLIF(r.details_json->>'unit_id', '') AS unit_id,
        'ocupado'::TEXT AS status
    FROM public.reservations r
    CROSS JOIN LATERAL jsonb_each(COALESCE(r.details_json->'days_map', '{}'::jsonb)) AS entry
    WHERE r.status IN ('pendiente', 'confirmada')
      AND (p_space_id IS NULL OR r.space_id = p_space_id)
      AND entry.key ~ '^\d{4}-\d{2}-\d{2}$'
      AND entry.key::DATE BETWEEN p_from AND p_to
    UNION ALL
    -- Unidades físicas ocupadas en reservas mensuales
    SELECT
        r.space_id,
        r.start_date AS slot_date,
        jsonb_build_object('start_date', r.start_date, 'end_date', r.end_date) AS occupied_hours,
        NULLIF(r.details_json->>'unit_id', '') AS unit_id,
        'ocupado'::TEXT AS status
    FROM public.reservations r
    WHERE r.status IN ('pendiente', 'confirmada')
      AND NULLIF(r.details_json->>'unit_id', '') IS NOT NULL
      AND (p_space_id IS NULL OR r.space_id = p_space_id)
      AND r.start_date <= p_to
      AND r.end_date >= p_from
    UNION ALL
    -- Bloqueos administrativos
    SELECT
        b.space_id,
        b.slot_date,
        b.blocked_hours AS occupied_hours,
        NULL::TEXT AS unit_id,
        'bloqueado'::TEXT AS status
    FROM public.blocked_slots b
    WHERE (p_space_id IS NULL OR b.space_id = p_space_id)
      AND b.slot_date BETWEEN p_from AND p_to;
END;
$$;

-- 8D) Consulta pública segura de disponibilidad por escritorios (Zona Compartida y Oficinas 10/11 o completas)
CREATE OR REPLACE FUNCTION public.get_desk_availability(
    p_target_type TEXT,
    p_target_id TEXT,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_total INTEGER := 0;
    v_occupied INTEGER := 0;
    v_available INTEGER := 0;
    v_full_available BOOLEAN := false;
    v_unit public.physical_units%ROWTYPE;
    v_zone_id TEXT;
BEGIN
    IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date < p_start_date THEN
        RAISE EXCEPTION 'Rango de fechas inválido para consultar disponibilidad de escritorios.';
    END IF;

    IF p_target_type = 'shared_zone' THEN
        v_zone_id := COALESCE(NULLIF(p_target_id, ''), 'espacio-compartido');
        SELECT COALESCE(total_desks, 6) INTO v_total
        FROM public.spaces
        WHERE id = v_zone_id;

        v_total := COALESCE(v_total, 6);

        SELECT COALESCE(SUM(
            GREATEST(
                COALESCE(
                    r.desks_count,
                    CASE WHEN (r.details_json->>'desks_count') ~ '^\d+$' THEN (r.details_json->>'desks_count')::INTEGER ELSE NULL END,
                    1
                ),
                1
            )
        ), 0)
        INTO v_occupied
        FROM public.reservations r
        WHERE r.status IN ('pendiente', 'confirmada')
          AND r.start_date <= p_end_date
          AND r.end_date >= p_start_date
          AND (
              r.plan_id IN ('espacio-compartido', 'espacio-compartido-fijo', 'equipo-6', 'equipo-metrohub-6')
              OR COALESCE(r.details_json->>'target_zone', '') = v_zone_id
          );

        v_available := GREATEST(v_total - v_occupied, 0);
        v_full_available := (v_occupied = 0 AND v_total > 0);

        RETURN jsonb_build_object(
            'target_type', 'shared_zone',
            'target_id', v_zone_id,
            'total_desks', v_total,
            'occupied_desks', v_occupied,
            'available_desks', v_available,
            'full_office_available', v_full_available
        );
    END IF;

    -- target_type = 'office'
    SELECT * INTO v_unit
    FROM public.physical_units
    WHERE id = p_target_id;

    IF NOT FOUND THEN
        RETURN jsonb_build_object(
            'target_type', 'office',
            'target_id', p_target_id,
            'total_desks', 0,
            'occupied_desks', 0,
            'available_desks', 0,
            'full_office_available', false
        );
    END IF;

    v_total := COALESCE(v_unit.total_desks, 0);

    IF v_total > 0 THEN
        SELECT COALESCE(SUM(
            CASE
                WHEN COALESCE((r.details_json->>'full_office')::BOOLEAN, false)
                  OR r.plan_id IN ('oficinas-privadas', 'equipo-4', 'equipo-metrohub-4')
                THEN v_total
                ELSE GREATEST(
                    COALESCE(
                        r.desks_count,
                        CASE WHEN (r.details_json->>'desks_count') ~ '^\d+$' THEN (r.details_json->>'desks_count')::INTEGER ELSE NULL END,
                        1
                    ),
                    1
                )
            END
        ), 0)
        INTO v_occupied
        FROM public.reservations r
        WHERE r.status IN ('pendiente', 'confirmada')
          AND r.start_date <= p_end_date
          AND r.end_date >= p_start_date
          AND r.details_json->>'unit_id' = p_target_id;

        v_occupied := LEAST(v_occupied, v_total);
        v_available := GREATEST(v_total - v_occupied, 0);
        v_full_available := (v_occupied = 0);
    ELSE
        SELECT CASE WHEN EXISTS (
            SELECT 1
            FROM public.reservations r
            WHERE r.status IN ('pendiente', 'confirmada')
              AND r.start_date <= p_end_date
              AND r.end_date >= p_start_date
              AND r.details_json->>'unit_id' = p_target_id
        ) THEN 1 ELSE 0 END
        INTO v_occupied;

        v_total := 1;
        v_available := 1 - v_occupied;
        v_full_available := (v_occupied = 0);
    END IF;

    RETURN jsonb_build_object(
        'target_type', 'office',
        'target_id', p_target_id,
        'total_desks', v_total,
        'occupied_desks', v_occupied,
        'available_desks', v_available,
        'full_office_available', v_full_available
    );
END;
$$;

-- 8E) Consulta pública segura de calendario de Área Social (Aforo > 20 + Eventos por hora)
CREATE OR REPLACE FUNCTION public.get_social_area_calendar_status(
    p_start_date DATE,
    p_end_date DATE
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_limit INTEGER := 20;
    v_day DATE;
    v_day_key TEXT;
    v_ind_count INTEGER;
    v_events JSONB;
    v_days JSONB := '{}'::jsonb;
BEGIN
    IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date < p_start_date THEN
        RAISE EXCEPTION 'Rango de fechas inválido para consultar el Área Social.';
    END IF;

    SELECT COALESCE(
        CASE WHEN (s.valor->>'limit') ~ '^\d+$' THEN (s.valor->>'limit')::INTEGER ELSE NULL END,
        s.social_daily_individual_limit,
        20
    )
    INTO v_limit
    FROM public.settings s
    WHERE s.clave = 'social_daily_individual_limit'
    LIMIT 1;

    v_limit := COALESCE(v_limit, 20);

    FOR v_day IN SELECT gs::DATE FROM generate_series(p_start_date, p_end_date, '1 day'::interval) gs LOOP
        v_day_key := to_char(v_day, 'YYYY-MM-DD');

        SELECT COUNT(*)::INTEGER
        INTO v_ind_count
        FROM public.reservations r
        WHERE r.status IN ('pendiente', 'confirmada')
          AND (
              (
                  r.plan_id IN ('daypass', 'day-pass')
                  AND (
                      (r.details_json ? 'daypass_dates' AND EXISTS (
                          SELECT 1 FROM jsonb_array_elements_text(r.details_json->'daypass_dates') d(val) WHERE d.val = v_day_key
                      ))
                      OR (NOT (r.details_json ? 'daypass_dates') AND v_day BETWEEN r.start_date AND r.end_date)
                  )
              )
              OR (
                  r.plan_id IN ('freelancer-flex', 'freelancer-pro')
                  AND (
                      v_day BETWEEN r.start_date AND r.end_date
                      OR (r.details_json ? 'extra_daypass_dates' AND EXISTS (
                          SELECT 1 FROM jsonb_array_elements_text(r.details_json->'extra_daypass_dates') ed(val) WHERE ed.val = v_day_key
                      ))
                  )
              )
          );

        WITH event_hours AS (
            SELECT DISTINCT (h.val)::INTEGER AS hr
            FROM public.reservations r,
                 LATERAL jsonb_array_elements_text((r.details_json->'days_map')->v_day_key) AS h(val)
            WHERE r.status IN ('pendiente', 'confirmada')
              AND r.space_id = 'area-social'
              AND r.details_json ? 'days_map'
              AND (r.details_json->'days_map') ? v_day_key
              AND h.val ~ '^\d+$'
        ),
        grouped AS (
            SELECT hr, hr - ROW_NUMBER() OVER (ORDER BY hr) AS grp
            FROM event_hours
        ),
        ranges AS (
            SELECT
                LPAD(MIN(hr)::TEXT, 2, '0') || ':00' AS start_time,
                LPAD((MAX(hr) + 1)::TEXT, 2, '0') || ':00' AS end_time
            FROM grouped
            GROUP BY grp
            ORDER BY MIN(hr)
        )
        SELECT COALESCE(
            jsonb_agg(jsonb_build_object('start', start_time, 'end', end_time)),
            '[]'::jsonb
        )
        INTO v_events
        FROM ranges;

        v_days := v_days || jsonb_build_object(
            v_day_key,
            jsonb_build_object(
                'date', v_day_key,
                'individual_count', COALESCE(v_ind_count, 0),
                'is_full_for_individuals', (COALESCE(v_ind_count, 0) > v_limit),
                'events', COALESCE(v_events, '[]'::jsonb)
            )
        );
    END LOOP;

    RETURN jsonb_build_object(
        'limit', v_limit,
        'days', v_days
    );
END;
$$;

-- ==============================================================================
-- 9. SEGURIDAD A NIVEL DE FILA (RLS) Y PERMISOS
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hour_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.physical_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Users Read Own Profile" ON public.profiles;
DROP POLICY IF EXISTS "Users Update Own Profile" ON public.profiles;
DROP POLICY IF EXISTS "Admin Full Access Profiles" ON public.profiles;
DROP POLICY IF EXISTS "Staff Full Access Profiles" ON public.profiles;

CREATE POLICY "Users Read Own Profile" ON public.profiles
FOR SELECT TO authenticated
USING (id = auth.uid() OR public.is_staff());

CREATE POLICY "Users Update Own Profile" ON public.profiles
FOR UPDATE TO authenticated
USING (id = auth.uid())
WITH CHECK (id = auth.uid() AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()));

CREATE POLICY "Staff Full Access Profiles" ON public.profiles
FOR ALL TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- Reservations
DROP POLICY IF EXISTS "Client Read Own Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Client Insert Own Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Admin Full Access Reservations" ON public.reservations;
DROP POLICY IF EXISTS "Staff Full Access Reservations" ON public.reservations;

CREATE POLICY "Client Read Own Reservations" ON public.reservations
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_staff());

CREATE POLICY "Client Insert Own Reservations" ON public.reservations
FOR INSERT TO authenticated
WITH CHECK (user_id = auth.uid() AND status = 'pendiente');

CREATE POLICY "Staff Full Access Reservations" ON public.reservations
FOR ALL TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- Hour Wallets
DROP POLICY IF EXISTS "Client Read Own Hour Wallets" ON public.hour_wallets;
DROP POLICY IF EXISTS "Staff Full Access Hour Wallets" ON public.hour_wallets;

CREATE POLICY "Client Read Own Hour Wallets" ON public.hour_wallets
FOR SELECT TO authenticated
USING (user_id = auth.uid() OR public.is_staff());

CREATE POLICY "Staff Full Access Hour Wallets" ON public.hour_wallets
FOR ALL TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- Audit Log & Blocked Slots (Solo Admin / Asesor)
DROP POLICY IF EXISTS "Admin Full Audit Log" ON public.audit_log;
DROP POLICY IF EXISTS "Staff Full Audit Log" ON public.audit_log;
DROP POLICY IF EXISTS "Admin Full Blocked Slots" ON public.blocked_slots;
DROP POLICY IF EXISTS "Staff Full Blocked Slots" ON public.blocked_slots;

CREATE POLICY "Staff Full Audit Log" ON public.audit_log
FOR ALL TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

CREATE POLICY "Staff Full Blocked Slots" ON public.blocked_slots
FOR ALL TO authenticated
USING (public.is_staff())
WITH CHECK (public.is_staff());

-- Catálogos: lectura pública, escritura staff
DROP POLICY IF EXISTS "Public Read Spaces" ON public.spaces;
DROP POLICY IF EXISTS "Staff Manage Spaces" ON public.spaces;
CREATE POLICY "Public Read Spaces" ON public.spaces FOR SELECT USING (activo = true);
CREATE POLICY "Staff Manage Spaces" ON public.spaces FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Plans" ON public.plans;
DROP POLICY IF EXISTS "Staff Manage Plans" ON public.plans;
CREATE POLICY "Public Read Plans" ON public.plans FOR SELECT USING (activo = true);
CREATE POLICY "Staff Manage Plans" ON public.plans FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Physical Units" ON public.physical_units;
DROP POLICY IF EXISTS "Staff Manage Physical Units" ON public.physical_units;
CREATE POLICY "Public Read Physical Units" ON public.physical_units FOR SELECT USING (activo = true);
CREATE POLICY "Staff Manage Physical Units" ON public.physical_units FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Pricing Rules" ON public.pricing_rules;
DROP POLICY IF EXISTS "Staff Manage Pricing Rules" ON public.pricing_rules;
CREATE POLICY "Public Read Pricing Rules" ON public.pricing_rules FOR SELECT USING (activo = true);
CREATE POLICY "Staff Manage Pricing Rules" ON public.pricing_rules FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Hours" ON public.business_hours;
DROP POLICY IF EXISTS "Staff Manage Business Hours" ON public.business_hours;
CREATE POLICY "Public Read Hours" ON public.business_hours FOR SELECT USING (activo = true);
CREATE POLICY "Staff Manage Business Hours" ON public.business_hours FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Holidays" ON public.holidays;
DROP POLICY IF EXISTS "Staff Manage Holidays" ON public.holidays;
CREATE POLICY "Public Read Holidays" ON public.holidays FOR SELECT USING (true);
CREATE POLICY "Staff Manage Holidays" ON public.holidays FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "Public Read Public Settings" ON public.settings;
DROP POLICY IF EXISTS "Staff Manage Settings" ON public.settings;
CREATE POLICY "Public Read Public Settings" ON public.settings FOR SELECT USING (clave IN ('iva', 'igtf', 'general', 'credit_spaces', 'metropolis_tiers', 'contact', 'ambiente_gallery', 'social_daily_individual_limit'));
CREATE POLICY "Staff Manage Settings" ON public.settings FOR ALL TO authenticated USING (public.is_staff()) WITH CHECK (public.is_staff());

-- Grants explícitos
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reservations TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hour_wallets TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.audit_log TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blocked_slots TO authenticated;
GRANT SELECT ON public.spaces, public.plans, public.physical_units, public.pricing_rules, public.business_hours, public.holidays, public.settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.spaces, public.plans, public.physical_units, public.pricing_rules, public.business_hours, public.holidays, public.settings TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_occupied_slots(TEXT, DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_desk_availability(TEXT, TEXT, DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_social_area_calendar_status(DATE, DATE) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirm_reservation_and_credit_hours(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_room_hours(UUID, TEXT, DATE, JSONB, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_room_hours_batch(UUID, TEXT, JSONB) TO authenticated;

-- ==============================================================================
-- 10. SEED DATA OFICIAL (CATÁLOGO REAL - CERO RESERVAS DE PRUEBA)
-- ==============================================================================

INSERT INTO public.spaces
(id, nombre, slug, tipo, categoria, capacidad_max, capacidad_mesa, capacidad_sillas, equipamiento, descripcion, fotos, elegible_bolsa_horas, cover_image, gallery_images, total_desks, activo)
VALUES
('beijing', 'Sala Beijing', 'sala-beijing', 'sala', 'salas', 6, '1 mesa', '6 sillas',
 '["Agua/café", "Wi-Fi ilimitado", "Pantalla TV", "Pizarrón", "1 mesa y 6 sillas"]'::jsonb,
 'Sala privada para reuniones ejecutivas, entrevistas y asesorías de hasta 6 personas.',
 '["assets/img/espacios/sala-beijing/sala-beijing-2.jpg", "assets/img/espacios/sala-beijing/beijing.jpg", "assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg", "assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg", "assets/img/espacios/sala-beijing/sala-beijing.jpg"]'::jsonb,
 true,
 'assets/img/espacios/sala-beijing/sala-beijing-2.jpg',
 '["assets/img/espacios/sala-beijing/sala-beijing-2.jpg", "assets/img/espacios/sala-beijing/beijing.jpg", "assets/img/espacios/sala-beijing/63bf499f-3bba-49a3-889d-0d9a7e5bc45f.jpg", "assets/img/espacios/sala-beijing/7dc9ab91-f711-4228-9522-21c9f20275f7.jpg", "assets/img/espacios/sala-beijing/sala-beijing.jpg"]'::jsonb,
 0, true),
('londres', 'Sala Londres', 'sala-londres', 'sala', 'salas', 15, '1 a 6 mesas (según montaje)', '12 a 20 sillas (según montaje)',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "Mobiliario configurable"]'::jsonb,
 'Sala ejecutiva configurable para reuniones y presentaciones de hasta 15 personas.',
 '["assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg", "assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg", "assets/img/espacios/sala-londres/sala-londres-2.jpg", "assets/img/espacios/sala-londres/sala-londres.jpg"]'::jsonb,
 true,
 'assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg',
 '["assets/img/espacios/sala-londres/7c4a3b6c-2c0e-4060-89ed-6109c0b340f9.jpg", "assets/img/espacios/sala-londres/05d1ff96-c195-4503-a966-37ab07372c1f.jpg", "assets/img/espacios/sala-londres/sala-londres-2.jpg", "assets/img/espacios/sala-londres/sala-londres.jpg"]'::jsonb,
 0, true),
('tokio', 'Sala Tokio', 'sala-tokio', 'sala', 'salas', 15, '0 a 4 mesas (según montaje)', '10 a 15 sillas (según montaje)',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "Mobiliario configurable"]'::jsonb,
 'Sala flexible para capacitaciones, reuniones híbridas y dinámicas de equipo.',
 '["assets/img/espacios/sala-tokio/sala-tokio.jpg"]'::jsonb,
 false,
 'assets/img/espacios/sala-tokio/sala-tokio.jpg',
 '["assets/img/espacios/sala-tokio/sala-tokio.jpg"]'::jsonb,
 0, true),
('berlin', 'Sala Berlín', 'sala-berlin', 'sala', 'salas', 15, '1 mesa grande', '16 a 17 sillas',
 '["Agua/café", "Wi-Fi ilimitado", "Video beam/pantalla", "Pizarrón", "1 mesa ejecutiva y 16–17 sillas"]'::jsonb,
 'Sala ejecutiva amplia y configurable para talleres y reuniones de hasta 15 personas.',
 '["assets/img/espacios/sala-berlin/img-4230.jpg", "assets/img/espacios/sala-berlin/img-4229.jpg", "assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg", "assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg", "assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg", "assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg", "assets/img/espacios/sala-berlin/sala-berlin.jpg"]'::jsonb,
 false,
 'assets/img/espacios/sala-berlin/img-4230.jpg',
 '["assets/img/espacios/sala-berlin/img-4230.jpg", "assets/img/espacios/sala-berlin/img-4229.jpg", "assets/img/espacios/sala-berlin/90e44b05-59b6-4881-9a30-49f3f6cb124b.jpg", "assets/img/espacios/sala-berlin/e943fb94-a2f1-4313-a5d9-7690c83b718d.jpg", "assets/img/espacios/sala-berlin/7438a12e-d373-43bd-835c-ec0ba8289cfa.jpg", "assets/img/espacios/sala-berlin/32f505aa-6806-4985-a30d-a020d5bd8bdb.jpg", "assets/img/espacios/sala-berlin/sala-berlin.jpg"]'::jsonb,
 0, true),
('area-social', 'Área Social', 'area-social', 'social', 'area-social', 25, '~10 mesas', '28 sillas y 6 muebles',
 '["Agua/café", "Wi-Fi ilimitado", "Cabina telefónica privada", "Zona lounge", "Mesas de trabajo"]'::jsonb,
 'Espacio versátil para coworking individual (Day Pass y Freelancers) o alquiler privado por horas para eventos de hasta 25 personas.',
 '["assets/img/espacios/area-social/img-4241.jpg", "assets/img/espacios/area-social/img-4240.jpg", "assets/img/espacios/area-social/img-4231.jpg", "assets/img/espacios/area-social/img-4232.jpg", "assets/img/espacios/area-social/area-social.jpg", "assets/img/espacios/area-social/img-4239.jpg", "assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg"]'::jsonb,
 false,
 'assets/img/espacios/area-social/img-4241.jpg',
 '["assets/img/espacios/area-social/img-4241.jpg", "assets/img/espacios/area-social/img-4240.jpg", "assets/img/espacios/area-social/img-4231.jpg", "assets/img/espacios/area-social/img-4232.jpg", "assets/img/espacios/area-social/area-social.jpg", "assets/img/espacios/area-social/img-4239.jpg", "assets/img/espacios/area-social/055dcc45-77d9-4974-a2a7-cfb721384651.jpg"]'::jsonb,
 0, true),
('gran-salon', 'Sala Metrópolis', 'gran-salon-metropolis', 'conferencia', 'metropolis', 190, 'Según montaje del evento', 'Hasta 190 sillas según montaje',
 '["Sonido básico", "Wi-Fi", "Climatización", "Montaje configurable"]'::jsonb,
 'Salón versátil para formaciones, conferencias y eventos corporativos con tarifas por aforo (hasta 25, hasta 30 o hasta 190 personas). *Nuestros precios no incluyen IVA (16%)*',
 '["assets/img/espacios/metropolis/img-4243.jpg", "assets/img/espacios/metropolis/sala-metropolis.jpg", "assets/img/espacios/metropolis/img-4242.jpg", "assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg", "assets/img/espacios/metropolis/metropolis-2.jpg", "assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg", "assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg", "assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg"]'::jsonb,
 false,
 'assets/img/espacios/metropolis/img-4243.jpg',
 '["assets/img/espacios/metropolis/img-4243.jpg", "assets/img/espacios/metropolis/sala-metropolis.jpg", "assets/img/espacios/metropolis/img-4242.jpg", "assets/img/espacios/metropolis/8b8893b8-2200-448a-9ee4-ab1eb842154b.jpg", "assets/img/espacios/metropolis/metropolis-2.jpg", "assets/img/espacios/metropolis/90f4466c-400a-44a8-a304-bb247c0603ec.jpg", "assets/img/espacios/metropolis/160d9e8b-595f-4800-83ca-0f0621f267a3.jpg", "assets/img/espacios/metropolis/8697d744-1197-42a6-977a-d8b55bc3be6d.jpg"]'::jsonb,
 0, true),
('espacio-compartido', 'Zona Compartida – Escritorios Fijos', 'zona-compartida-escritorios-fijos', 'coworking', 'coworking', 6, '6 escritorios fijos', '6 sillas ergonómicas',
 '["Escritorio fijo con división", "Wi-Fi ilimitado", "Hidratación ilimitada", "Huella biométrica", "4h de sala/mes (Beijing/Londres)"]'::jsonb,
 'Zona compartida con 6 escritorios fijos dedicados, ideal para alquiler individual ($180/escritorio/mes) o Plan Equipo hasta 6 personas ($850/mes).',
 '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb,
 false,
 'assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg',
 '["assets/img/espacios/zona-escritorios-fijos-compartidos/img-4233.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4235.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/img-4234.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos.jpg", "assets/img/espacios/zona-escritorios-fijos-compartidos/espacios-compartidos-con-escritorios-fijos-2.jpg"]'::jsonb,
 6, true)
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
    elegible_bolsa_horas = EXCLUDED.elegible_bolsa_horas,
    cover_image = EXCLUDED.cover_image,
    gallery_images = EXCLUDED.gallery_images,
    total_desks = EXCLUDED.total_desks,
    activo = EXCLUDED.activo;

-- Actualizar bolsas de horas activas existentes para restringir canje únicamente a Sala Beijing y Sala Londres
UPDATE public.hour_wallets
SET eligible_spaces = ARRAY['beijing', 'londres']
WHERE status = 'activa';

INSERT INTO public.plans
(id, nombre, tipo, precio, precio_periodo, frecuencia, espacio, horas_sala, horas_sala_mes, unit_type, badge, descripcion, beneficios, activo)
VALUES
('daypass', 'Day Pass', 'por_dia', 10, 'por día', 'Acceso puntual por día', 'Área Social (puestos flexibles)', 'No incluye salas (0h sala)', 0, NULL, 'Alquiler puntual',
 'Acceso puntual por día en Área Social con Wi-Fi ilimitado, acceso a los espacios, hidratación ilimitada y cabina telefónica privada (0h sala). *Nuestros precios no incluyen IVA (16%)*',
 '["Wi-Fi ilimitado", "Acceso a los espacios (Área Social)", "Hidratación ilimitada", "Cabina telefónica privada"]'::jsonb, true),
('freelancer-flex', 'Freelancer Flex', 'mensual', 100, 'por mes', '12 días al mes (Lun–Sáb)', 'Área Social (puestos flexibles)', '1h de sala/mes (Beijing o Londres)', 1, NULL, NULL,
 '12 días al mes en Área Social, Wi-Fi ilimitado, hidratación ilimitada, 1h de sala (Beijing/Londres), cabina telefónica privada y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["12 días al mes en Área Social", "Wi-Fi e hidratación ilimitada", "1h de sala/mes (Beijing o Londres)", "Cabina telefónica privada", "Acceso biométrico"]'::jsonb, true),
('freelancer-pro', 'Freelancer Pro', 'mensual', 160, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Área Social (puestos flexibles)', '4h de sala/mes (Beijing o Londres)', 4, NULL, NULL,
 'Acceso L–S en Área Social, Wi-Fi ilimitado, hidratación ilimitada, 4h de sala (Beijing/Londres), 20 impresiones, cabina telefónica privada y acceso biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S en Área Social", "Wi-Fi e hidratación ilimitada", "4h de sala/mes (Beijing o Londres)", "20 impresiones al mes", "Cabina telefónica privada", "Acceso biométrico"]'::jsonb, true),
('espacio-compartido-fijo', 'Escritorio Fijo – Espacio Compartido', 'mensual', 180, 'por escritorio / mes', 'Acceso Lunes a Sábado (L–S)', 'Zona Compartida con Escritorios Fijos', '4h de sala/mes (Beijing o Londres)', 4, NULL, 'Recomendado',
 '$180 por escritorio/mes + IVA. Acceso L–S, Wi-Fi ilimitado, hidratación ilimitada, 4h de sala/mes (Beijing/Londres) y huella biométrica. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S a escritorio fijo compartido", "Wi-Fi e hidratación ilimitada", "4h de sala/mes (Beijing o Londres)", "Acceso con huella biométrica"]'::jsonb, true),
('escritorio-fijo-oficina-privada', 'Escritorio Fijo – Oficina Privada', 'mensual', 200, 'por escritorio / mes', 'Acceso Lunes a Sábado (L–S)', 'Oficina 10 u Oficina 11 (escritorio fijo)', '8h de sala/mes (Beijing o Londres)', 8, NULL, 'Oficinas 10 y 11',
 '$200 por escritorio/mes + IVA. Válido únicamente para Oficinas 10 y 11. Acceso L–S, Wi-Fi, hidratación, 30 impresiones/mes, 8h de sala/mes y huella biométrica. *Nuestros precios no incluyen IVA (16%)*',
 '["Acceso L–S en Oficina 10 u Oficina 11", "Wi-Fi e hidratación ilimitada", "30 impresiones al mes", "8h de sala/mes (Beijing o Londres)", "Acceso con huella biométrica"]'::jsonb, true),
('oficinas-privadas', 'Oficinas Privadas', 'mensual', 550, 'por mes', 'Acceso Lunes a Sábado (L–S)', 'Oficina privada completa (6 oficinas disponibles)', '10h de sala/mes (Beijing o Londres)', 10, 'oficina_privada', 'Corporativo',
 'Desde $550/mes + IVA según oficina. Acceso L–S, Wi-Fi, hidratación, 50 impresiones/mes, 10h de sala/mes (Beijing/Londres), huella biométrica y branding de la empresa. *Nuestros precios no incluyen IVA (16%)*',
 '["Uso exclusivo de oficina privada (L–S)", "Wi-Fi e hidratación ilimitada", "50 impresiones al mes", "10h de sala/mes (Beijing o Londres)", "Branding de la empresa", "Acceso con huella biométrica"]'::jsonb, true),
('equipo-metrohub-4', 'Plan Equipo METRO-HUB – 4 Personas', 'mensual', 780, 'por mes', '4 personas · Lunes a Sábado (L–S)', 'Oficina 10 u Oficina 11 (4 escritorios fijos)', '7h de sala/mes (Beijing o Londres)', 7, NULL, 'Equipos · Of. 10 y 11',
 'Válido únicamente para Oficinas 10 y 11 (reserva los 4 escritorios). Acceso 4 personas L–S, 7h de sala/mes, branding de la marca, prioridad de reservas, Wi-Fi, hidratación y biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["4 escritorios fijos en Oficina 10 u 11 (L–S)", "7h de sala/mes (Beijing o Londres)", "Branding de la marca", "Prioridad de reservas", "Wi-Fi e hidratación ilimitada", "Acceso biométrico"]'::jsonb, true),
('equipo-metrohub-6', 'Plan Equipo METRO-HUB – Hasta 6 Personas', 'mensual', 850, 'por mes', 'Hasta 6 personas · Lunes a Sábado (L–S)', 'Zona Compartida con Escritorios Fijos (hasta 6)', '9h de sala/mes (Beijing o Londres)', 9, NULL, 'Equipos · Zona Compartida',
 'Escritorios fijos compartidos en la zona compartida (hasta 6 personas) L–S, 9h de sala/mes, branding de la marca, prioridad de reservas, Wi-Fi, hidratación y biométrico. *Nuestros precios no incluyen IVA (16%)*',
 '["Hasta 6 escritorios fijos en Zona Compartida (L–S)", "9h de sala/mes (Beijing o Londres)", "Branding de la marca", "Prioridad de reservas", "Wi-Fi e hidratación ilimitada", "Acceso biométrico"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre, tipo = EXCLUDED.tipo, precio = EXCLUDED.precio,
    precio_periodo = EXCLUDED.precio_periodo, frecuencia = EXCLUDED.frecuencia,
    espacio = EXCLUDED.espacio, horas_sala = EXCLUDED.horas_sala,
    horas_sala_mes = EXCLUDED.horas_sala_mes, unit_type = EXCLUDED.unit_type,
    badge = EXCLUDED.badge, descripcion = EXCLUDED.descripcion,
    beneficios = EXCLUDED.beneficios, activo = EXCLUDED.activo;

-- 6 Oficinas Privadas exactas con precios oficiales y configuración de escritorios
INSERT INTO public.physical_units (id, nombre, tipo, plan_id, capacidad_min, capacidad_max, descripcion, fotos, monthly_price, total_desks, supports_fixed_desk, supports_team_4_plan, cover_image, gallery_images, activo) VALUES
('oficina-privada-1', 'Oficina Hong Kong', 'oficina_privada', 'oficinas-privadas', 1, 3, 'Oficina privada cerrada de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
 '["assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg"]'::jsonb,
 550.00, 0, false, false,
 'assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg',
 '["assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg"]'::jsonb, true),
('oficina-4', 'Oficina 4', 'oficina_privada', 'oficinas-privadas', 1, 4, 'Oficina privada cerrada de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
 '["assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-5/oficina-5.jpg"]'::jsonb,
 790.00, 0, false, false,
 'assets/img/espacios/oficina-5/img-4228.jpg',
 '["assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-5/oficina-5.jpg", "assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg"]'::jsonb, true),
('oficina-privada-3', 'Oficina 10', 'oficina_privada', 'oficinas-privadas', 1, 4, 'Oficina privada versátil (4 escritorios): disponible como Oficina Completa ($850), Plan Equipo 4p ($780) o Escritorio Fijo individual ($200).',
 '["assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg", "assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb,
 850.00, 4, true, true,
 'assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg',
 '["assets/img/espacios/oficina-10/1303860a-de9e-48ec-9bc0-1c81de983824.jpg", "assets/img/espacios/oficina-10/oficina-10-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb, true),
('oficina-privada-4', 'Oficina 11', 'oficina_privada', 'oficinas-privadas', 1, 4, 'Oficina privada versátil (4 escritorios): disponible como Oficina Completa ($850), Plan Equipo 4p ($780) o Escritorio Fijo individual ($200).',
 '["assets/img/espacios/oficina-11/img-4236.jpg", "assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb,
 850.00, 4, true, true,
 'assets/img/espacios/oficina-11/img-4236.jpg',
 '["assets/img/espacios/oficina-11/img-4236.jpg", "assets/img/espacios/oficina-11/oficina-11-escritorio-fijo-en-oficina-privada.jpg"]'::jsonb, true),
('oficina-privada-2', 'Oficina 5', 'oficina_privada', 'oficinas-privadas', 1, 5, 'Oficina privada amplia de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
 '["assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-5/oficina-5.jpg"]'::jsonb,
 1100.00, 0, false, false,
 'assets/img/espacios/oficina-5/img-4228.jpg',
 '["assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-5/oficina-5.jpg"]'::jsonb, true),
('oficina-1', 'Oficina 1', 'oficina_privada', 'oficinas-privadas', 1, 8, 'Oficina privada corporativa principal de alquiler completo con acceso L–S, 50 impresiones, 10h de sala y branding.',
 '["assets/img/espacios/oficina-11/img-4236.jpg", "assets/img/espacios/oficina-5/img-4228.jpg"]'::jsonb,
 2200.00, 0, false, false,
 'assets/img/espacios/oficina-11/img-4236.jpg',
 '["assets/img/espacios/oficina-11/img-4236.jpg", "assets/img/espacios/oficina-5/img-4228.jpg", "assets/img/espacios/oficina-hong-kong/oficina-hong-kong.jpg"]'::jsonb, true)
ON CONFLICT (id) DO UPDATE SET
    nombre = EXCLUDED.nombre, tipo = EXCLUDED.tipo, plan_id = EXCLUDED.plan_id,
    capacidad_min = EXCLUDED.capacidad_min, capacidad_max = EXCLUDED.capacidad_max,
    descripcion = EXCLUDED.descripcion, fotos = EXCLUDED.fotos,
    monthly_price = EXCLUDED.monthly_price, total_desks = EXCLUDED.total_desks,
    supports_fixed_desk = EXCLUDED.supports_fixed_desk, supports_team_4_plan = EXCLUDED.supports_team_4_plan,
    cover_image = EXCLUDED.cover_image, gallery_images = EXCLUDED.gallery_images, activo = EXCLUDED.activo;

-- Desactivar unidades legacy de escritorios numerados (ahora gestionados por total_desks en espacio-compartido)
UPDATE public.physical_units
SET activo = false
WHERE tipo = 'escritorio_fijo'
   OR id NOT IN ('oficina-privada-1', 'oficina-4', 'oficina-privada-3', 'oficina-privada-4', 'oficina-privada-2', 'oficina-1');

INSERT INTO public.pricing_rules (space_id, tipo_dia, tarifa_1h, horas_umbral, tarifa_desde_umbral, tarifa_plana, requiere_asesor) VALUES
('beijing', 'lun_vie', 15.00, 2, 10.00, NULL, false),
('beijing', 'sabado', 20.00, 2, 18.00, NULL, false),
('beijing', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('beijing', 'feriado', NULL, NULL, NULL, NULL, true),
('londres', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('londres', 'sabado', 41.00, 2, 38.00, 300.00, false),
('londres', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('londres', 'feriado', NULL, NULL, NULL, NULL, true),
('tokio', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('tokio', 'sabado', 41.00, 2, 38.00, 300.00, false),
('tokio', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('tokio', 'feriado', NULL, NULL, NULL, NULL, true),
('berlin', 'lun_vie', 35.00, 2, 30.00, 250.00, false),
('berlin', 'sabado', 41.00, 2, 38.00, 300.00, false),
('berlin', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('berlin', 'feriado', NULL, NULL, NULL, NULL, true),
('area-social', 'lun_vie', 55.00, 3, 40.00, NULL, false),
('area-social', 'sabado', 65.00, 3, 55.00, NULL, false),
('area-social', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('area-social', 'feriado', NULL, NULL, NULL, NULL, true),
('gran-salon', 'lun_vie', 40.00, 3, 34.00, NULL, false),
('gran-salon', 'sabado', 50.00, 3, 44.00, NULL, false),
('gran-salon', 'domingo_feriado', NULL, NULL, NULL, NULL, true),
('gran-salon', 'feriado', NULL, NULL, NULL, NULL, true)
ON CONFLICT (space_id, tipo_dia) DO UPDATE SET
    tarifa_1h = EXCLUDED.tarifa_1h,
    horas_umbral = EXCLUDED.horas_umbral,
    tarifa_desde_umbral = EXCLUDED.tarifa_desde_umbral,
    tarifa_plana = EXCLUDED.tarifa_plana,
    requiere_asesor = EXCLUDED.requiere_asesor;

INSERT INTO public.business_hours (dia_semana, nombre_dia, apertura, cierre, abierto, activo) VALUES
(1, 'Lunes', '08:00:00', '21:00:00', true, true),
(2, 'Martes', '08:00:00', '21:00:00', true, true),
(3, 'Miércoles', '08:00:00', '21:00:00', true, true),
(4, 'Jueves', '08:00:00', '21:00:00', true, true),
(5, 'Viernes', '08:00:00', '21:00:00', true, true),
(6, 'Sábado', '09:00:00', '20:00:00', true, true),
(0, 'Domingo', '09:00:00', '20:00:00', false, true)
ON CONFLICT (dia_semana) DO UPDATE SET
    nombre_dia = EXCLUDED.nombre_dia,
    apertura = EXCLUDED.apertura,
    cierre = EXCLUDED.cierre,
    abierto = EXCLUDED.abierto,
    activo = EXCLUDED.activo;

INSERT INTO public.holidays (fecha, descripcion) VALUES
('2026-01-01', 'Año Nuevo'),
('2026-04-19', 'Declaración de Independencia'),
('2026-05-01', 'Día del Trabajador'),
('2026-06-24', 'Batalla de Carabobo'),
('2026-07-05', 'Día de la Independencia'),
('2026-07-24', 'Natalicio de Simón Bolívar'),
('2026-10-12', 'Día de la Resistencia Indígena'),
('2026-12-25', 'Navidad')
ON CONFLICT (fecha) DO UPDATE SET descripcion = EXCLUDED.descripcion;

INSERT INTO public.settings (clave, valor, descripcion, social_daily_individual_limit) VALUES
('iva', '{"alicuota": 16.00, "nombre": "IVA General Venezuela", "nota": "*Nuestros precios no incluyen IVA (16%)*"}'::jsonb, 'Alícuota oficial de Impuesto al Valor Agregado', 20),
('igtf', '{"activo": false, "porcentaje": 3.00, "nombre": "IGTF Divisas"}'::jsonb, 'Impuesto a Grandes Transacciones Financieras en divisas', 20),
('general', '{"horas_bloqueo_temporal": 24, "notificacion_email": "info@metrohubs.net"}'::jsonb, 'Configuración general de reservas y notificaciones', 20),
('credit_spaces', '{"eligible_space_ids": ["beijing", "londres"]}'::jsonb, 'Salas elegibles para canje de horas abonadas de membresías (solo Beijing y Londres)', 20),
('social_daily_individual_limit', '{"limit": 20}'::jsonb, 'Tope diario de reservas individuales en Área Social (bloquea cuando supera el límite, > 20)', 20),
('metropolis_tiers', '{"tiers": [{"id": "hasta_25", "label": "Hasta 25 personas", "shortLabel": "Hasta 25 pers.", "min_people": 1, "max_people": 25, "requiere_asesor": false, "lun_vie": {"tarifa_1h": 40, "horas_umbral": 3, "tarifa_desde_umbral": 34, "tarifa_plana": null}, "sabado": {"tarifa_1h": 50, "horas_umbral": 3, "tarifa_desde_umbral": 44, "tarifa_plana": null}}, {"id": "hasta_30", "label": "Hasta 30 personas", "shortLabel": "Hasta 30 pers.", "min_people": 26, "max_people": 30, "requiere_asesor": false, "lun_vie": {"tarifa_1h": 55, "horas_umbral": 3, "tarifa_desde_umbral": 48, "tarifa_plana": null}, "sabado": {"tarifa_1h": 60, "horas_umbral": 3, "tarifa_desde_umbral": 58, "tarifa_plana": null}}, {"id": "mas_30", "label": "Más de 30 personas (hasta 190 pers.)", "shortLabel": "31 a 190 pers.", "min_people": 31, "max_people": 190, "requiere_asesor": true, "lun_vie": {"tarifa_1h": null, "horas_umbral": null, "tarifa_desde_umbral": null, "tarifa_plana": null}, "sabado": {"tarifa_1h": null, "horas_umbral": null, "tarifa_desde_umbral": null, "tarifa_plana": null}}]}'::jsonb, 'Modalidades oficiales por aforo de Sala Metrópolis', 20),
('contact', '{"direccion": "Av. Pedro Eraso, Las Mercedes, Centro Comercial Paseo Las Mercedes, Piso 2, Local 154, Caracas - Venezuela", "telefono_fijo": "+58 212 994 4327", "telefono_movil": "+58 424 283 8757", "whatsapp": "584242838757", "instagram": "@metrohub.ccs", "email": "info@metrohubs.net", "nota_iva": "*Nuestros precios no incluyen IVA (16%)*"}'::jsonb, 'Datos oficiales de ubicación, contacto y redes sociales de METRO-HUB', 20),
('ambiente_gallery', '{"categoria": "ambiente", "titulo": "Recepción y Áreas de Bienvenida", "fotos": ["assets/img/espacios/lobbys-y-recepcion/img-4226.jpg", "assets/img/espacios/lobbys-y-recepcion/img-4245.jpg", "assets/img/espacios/lobbys-y-recepcion/img-4237.jpg", "assets/img/espacios/lobbys-y-recepcion/img-4238.jpg", "assets/img/espacios/lobbys-y-recepcion/f4655ee8-ebc2-4687-be1e-8270c552c59c.jpg"]}'::jsonb, 'Fotografías de áreas comunes (Recepción, Lobbies de espera y Cafetería/Hidratación)', 20)
ON CONFLICT (clave) DO UPDATE SET valor = EXCLUDED.valor, descripcion = EXCLUDED.descripcion, social_daily_individual_limit = EXCLUDED.social_daily_individual_limit, updated_at = now();

-- ==============================================================================
-- 14. REGLAS DE ESTADOS TERMINALES EN RESERVAS Y DESACTIVACIÓN DE BOLSA DE HORAS
-- ==============================================================================
ALTER TABLE public.hour_wallets
    DROP CONSTRAINT IF EXISTS hour_wallets_status_check;

ALTER TABLE public.hour_wallets
    ADD CONSTRAINT hour_wallets_status_check
    CHECK (status IN ('activa', 'agotada', 'vencida', 'cancelada'));

CREATE OR REPLACE FUNCTION public.enforce_reservation_status_rules()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF OLD.status IS NOT DISTINCT FROM NEW.status THEN
        RETURN NEW;
    END IF;

    IF OLD.status IN ('rechazada', 'cancelada') THEN
        RAISE EXCEPTION 'La reserva ya se encuentra en estado definitivo (%) y no puede volver a confirmarse ni reactivarse.', OLD.status;
    END IF;

    IF OLD.status = 'confirmada' AND NEW.status <> 'cancelada' THEN
        RAISE EXCEPTION 'Una reserva confirmada solo puede pasar a estado cancelada.';
    END IF;

    IF OLD.status = 'pendiente' AND NEW.status NOT IN ('confirmada', 'rechazada', 'cancelada') THEN
        RAISE EXCEPTION 'Transición de estado no permitida (% -> %).', OLD.status, NEW.status;
    END IF;

    IF NEW.status = 'cancelada' THEN
        UPDATE public.hour_wallets
           SET status = 'cancelada'
         WHERE reservation_id = NEW.id
           AND status = 'activa';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_reservation_status_rules ON public.reservations;
CREATE TRIGGER trg_enforce_reservation_status_rules
BEFORE UPDATE OF status ON public.reservations
FOR EACH ROW
EXECUTE FUNCTION public.enforce_reservation_status_rules();
