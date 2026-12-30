ALTER TABLE orders ADD COLUMN payment_intent_id TEXT;

CREATE INDEX IF NOT EXISTS orders_payment_intent_id
  ON orders (payment_intent_id);
