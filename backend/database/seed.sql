-- 3. Catalogue de services (idempotent via NOT EXISTS sur (provider_id, name))
INSERT INTO services (
  provider_id, category_id, tier_id, name, description,
  min_capacity, max_capacity, is_outdoor_suitable, allows_external_catering,
  pricing_model, reference_price, approval_status, is_active
)
SELECT
  pp.id,
  c.id,
  t.id,
  v.name,
  v.description,
  v.min_capacity,
  v.max_capacity,
  v.is_outdoor_suitable,
  v.allows_external_catering,
  v.pricing_model::pricing_model_type,
  v.reference_price,
  'APPROVED'::approval_status_type,
  TRUE
FROM provider_profiles pp
JOIN users u ON u.id = pp.user_id
CROSS JOIN (VALUES
  ('Venue',      'BUDGET',   'Salle Polyvalente Essentielle', 'Espace intérieur modulable pour conférences et réceptions.', 20, 150, FALSE, TRUE,  'FLAT_FEE',  800.00),
  ('Venue',      'PREMIUM',  'Jardin & Chapiteau Prestige',    'Configuration extérieure avec structure couverte.',        50, 400, TRUE,  FALSE, 'FLAT_FEE', 2500.00),
  ('Catering',   'BUDGET',   'Buffet Café & Pause',            'Formule restauration légère par convive.',                15, 300, TRUE,  TRUE,  'PER_GUEST',  18.00),
  ('Catering',   'STANDARD', 'Menu Complet Banquet',           'Service traiteur assis ou buffet chaud.',                 30, 350, TRUE,  TRUE,  'PER_GUEST',  35.00),
  ('Audio',      'BUDGET',   'Pack Sono Conférence',           '2 enceintes, console et 2 micros sans fil.',              10, 200, FALSE, TRUE,  'FLAT_FEE',  350.00),
  ('Decoration', 'STANDARD', 'Décoration Scénique Standard',   'Habillage scène, centres de table et éclairage.',         20, 300, TRUE,  TRUE,  'FLAT_FEE',  650.00)
) AS v(category_name, tier_name, name, description, min_capacity, max_capacity, is_outdoor_suitable, allows_external_catering, pricing_model, reference_price)
JOIN categories c ON c.name = v.category_name
JOIN tiers t ON t.name = v.tier_name
WHERE u.email = 'provider@eventplan.local'
  AND NOT EXISTS (
    SELECT 1 FROM services s
    WHERE s.provider_id = pp.id AND s.name = v.name
  );