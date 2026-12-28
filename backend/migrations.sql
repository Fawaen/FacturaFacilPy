-- ============================================================
-- FacturaFacilPY - Migration inicial
-- Ejecutar en orden: 1 → 2 → 3 → 4 → 5 → 6 → 7 (ALTER incremental al final)
-- ============================================================

-- 1. Planes de suscripción (sin dependencias)
CREATE TABLE IF NOT EXISTS planes_suscripcion (
    id                    SERIAL PRIMARY KEY,
    nombre_plan           VARCHAR UNIQUE NOT NULL,
    precio_mensual        NUMERIC NOT NULL,
    limite_facturas_mes   INTEGER,
    descripcion           TEXT
);

-- 2. Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id                    SERIAL PRIMARY KEY,
    nombre                VARCHAR,
    apellido              VARCHAR,
    email                 VARCHAR UNIQUE NOT NULL,
    hashed_password       VARCHAR,
    ruc                   VARCHAR UNIQUE,
    oauth_id              VARCHAR UNIQUE,
    plan_suscripcion_id   INTEGER REFERENCES planes_suscripcion(id),
    fecha_registro        TIMESTAMPTZ DEFAULT NOW(),
    activo                BOOLEAN DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS ix_usuarios_email     ON usuarios(email);
CREATE INDEX IF NOT EXISTS ix_usuarios_ruc       ON usuarios(ruc);
CREATE INDEX IF NOT EXISTS ix_usuarios_oauth_id ON usuarios(oauth_id);

-- 3. Suscripciones de usuario
CREATE TABLE IF NOT EXISTS suscripciones_usuario (
    id            SERIAL PRIMARY KEY,
    usuario_id    INTEGER NOT NULL REFERENCES usuarios(id),
    plan_id       INTEGER NOT NULL REFERENCES planes_suscripcion(id),
    fecha_inicio  DATE NOT NULL,
    fecha_fin     DATE,
    estado_pago   VARCHAR
);

-- 4. Trabajos de carga (upload jobs)
CREATE TABLE IF NOT EXISTS upload_jobs (
    id                SERIAL PRIMARY KEY,
    usuario_id        INTEGER NOT NULL REFERENCES usuarios(id),
    fecha_creacion    TIMESTAMPTZ DEFAULT NOW()
);
-- 5. Facturas
CREATE TABLE IF NOT EXISTS facturas (
    id                              SERIAL PRIMARY KEY,
    usuario_id                      INTEGER NOT NULL REFERENCES usuarios(id),
    job_id                          INTEGER REFERENCES upload_jobs(id),
    nombre_archivo_original         VARCHAR,
    path_archivo_almacenado         VARCHAR UNIQUE NOT NULL,
    fecha_carga                     TIMESTAMPTZ DEFAULT NOW(),
    fecha_emision_extraida          DATE,
    mes_fiscal                      INTEGER,
    anio_fiscal                     INTEGER,
    timbrado_extraido               VARCHAR,
    ruc_emisor_extraido             VARCHAR,
    nombre_emisor_extraido          VARCHAR,
    ruc_adquiriente_extraido        VARCHAR,
    nombre_adquiriente_extraido     VARCHAR,
    numero_factura_extraido         VARCHAR,
    condicion_venta_extraida        VARCHAR,
    medio_pago_extraido             VARCHAR,
    tipo_comprobante_extraido       VARCHAR,
    monto_total_extraido            NUMERIC,
    monto_iva_10_extraido           NUMERIC,
    monto_iva_5_extraido            NUMERIC,
    monto_exenta_extraido           NUMERIC,
    tipo_operacion_para_usuario     VARCHAR,   -- 'Compra', 'Venta', 'error_ruc_no_coincide', 'error_lectura', 'no_es_factura'
    datos_json_ia_original          JSONB,
    estado_procesamiento            VARCHAR DEFAULT 'pendiente',  -- 'pendiente', 'procesando', 'procesada_ok', 'error_lectura', 'error_ruc_no_coincide', 'requiere_revision_manual', 'no_es_factura'
    notas_error_validacion          TEXT
);

-- 6. Datos iniciales: planes de suscripción
INSERT INTO planes_suscripcion (nombre_plan, precio_mensual, limite_facturas_mes, descripcion)
VALUES
    ('Gratuito',    0,    50,   'Plan gratuito con hasta 50 facturas por mes'),
    ('Básico',      49900, 200, 'Plan básico con hasta 200 facturas por mes'),
    ('Profesional', 99900, NULL,'Plan profesional con facturas ilimitadas')
ON CONFLICT (nombre_plan) DO NOTHING;
