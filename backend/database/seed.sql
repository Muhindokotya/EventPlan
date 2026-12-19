-- Comptes de démonstration (remplacer les hash par de vrais hash bcrypt lors du test auth)
INSERT INTO users (full_name, email, password_hash, role)
VALUES
    ('Admin EventPlan', 'admin@eventplan.local', 'CHANGE_ME_BCRYPT_HASH', 'ADMIN'),
    ('Prestataire Goma', 'provider@eventplan.local', 'CHANGE_ME_BCRYPT_HASH', 'PROVIDER'),
    ('Client Test', 'client@eventplan.local', 'CHANGE_ME_BCRYPT_HASH', 'CLIENT')
ON CONFLICT (email) DO NOTHING;

INSERT INTO provider_profiles (user_id, business_name, city, phone, description, is_verified)
SELECT id, 'Kivu Events & Logistique', 'Goma', '+243000000000', 'Profil de test', TRUE
FROM users
WHERE email = 'provider@eventplan.local'
ON CONFLICT (user_id) DO NOTHING;