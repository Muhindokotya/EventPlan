-- EventPlan additive migration: taxonomy status and provider profile timestamps.
-- Safe to run once on databases created from the previous schema.
ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE tiers ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE provider_profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

INSERT INTO categories(name, description) VALUES
('Photography & Media','Photographie, vidéo, photobooth et couverture média.'),
('Equipment Rental','Location de mobilier, tentes et équipements techniques.'),
('Transportation','Transport des invités, véhicules et logistique de matériel.'),
('Event Management','Coordination, accueil, sécurité et nettoyage événementiel.'),
('Entertainment','Artistes, groupes musicaux, DJ et animations.'),
('Beauty & Styling','Maquillage, coiffure et préparation des mariés ou invités.'),
('Stationery & Gifts','Invitations, impression, cadeaux et souvenirs.'),
('Lighting & Power','Éclairage décoratif, groupes électrogènes et alimentation électrique.')
ON CONFLICT (name) DO NOTHING;
