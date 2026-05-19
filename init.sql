-- Inicialización de base de datos LogiTrans
-- Se ejecuta automáticamente la primera vez que el contenedor arranca

CREATE TABLE IF NOT EXISTS ventas (
  id            SERIAL PRIMARY KEY,
  producto      VARCHAR(255)   NOT NULL,
  cantidad      INTEGER        NOT NULL DEFAULT 1,
  precio        NUMERIC(10,2)  NOT NULL DEFAULT 0,
  remitente     VARCHAR(255),
  destinatario  VARCHAR(255),
  estado_envio  VARCHAR(50)    NOT NULL DEFAULT 'Pendiente',
  created_at    TIMESTAMP      NOT NULL DEFAULT NOW()
);

-- Datos de ejemplo para ver el dashboard poblado desde el inicio
INSERT INTO ventas (producto, cantidad, precio, remitente, destinatario, estado_envio) VALUES
  ('Laptop Dell XPS',     2, 1200.00, 'Proveedor TechCo',   'Cliente A',   'Entregado'),
  ('Monitor LG 27"',      3,  350.00, 'Proveedor TechCo',   'Cliente B',   'En tránsito'),
  ('Teclado Mecánico',    5,   89.99, 'Almacén Central',    'Cliente C',   'Pendiente'),
  ('Silla Ergonómica',    1,  450.00, 'MueblesCorp',        'Oficina Norte','Entregado'),
  ('Webcam HD',           4,   65.00, 'Almacén Central',    'Cliente D',   'En tránsito');
