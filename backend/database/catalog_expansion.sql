-- EventPlan demo catalog expansion.
-- These are sample listings attached only to provider@eventplan.local.
-- A zero reference price means "to be quoted"; it is not a free offer.
INSERT INTO services (
  provider_id, category_id, tier_id, name, description,
  min_capacity, max_capacity, is_outdoor_suitable, is_indoor_suitable,
  allows_external_catering, pricing_model, reference_price, approval_status, is_active
)
SELECT pp.id, c.id, t.id, v.name, v.description, v.min_capacity, v.max_capacity,
       v.outdoor_ok, v.indoor_ok, v.external_catering, v.pricing_model::pricing_model_type,
       0, 'APPROVED'::approval_status_type, TRUE
FROM provider_profiles pp
JOIN users u ON u.id=pp.user_id
CROSS JOIN (VALUES
('Photography & Media','STANDARD','Photographie de mariage','Reportage photo des préparatifs, cérémonie et réception. Offre de démonstration — prix à confirmer auprès du prestataire.',2,500,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Photography & Media','PREMIUM','Vidéo événementielle','Captation vidéo et montage des moments forts de votre événement. Offre de démonstration — prix à confirmer auprès du prestataire.',10,500,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Photography & Media','BUDGET','Photobooth & impressions','Espace photo ludique avec accessoires et impressions souvenirs. Offre de démonstration — prix à confirmer auprès du prestataire.',10,300,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Equipment Rental','BUDGET','Location de chaises','Mise à disposition de chaises pour cérémonies et réceptions. Offre de démonstration — prix à confirmer auprès du prestataire.',10,1000,TRUE,TRUE,TRUE,'PER_GUEST'),
('Equipment Rental','STANDARD','Location de tables','Tables de réception, tables rondes et tables buffet. Offre de démonstration — prix à confirmer auprès du prestataire.',10,500,TRUE,TRUE,TRUE,'FLAT_FEE'),
('Equipment Rental','PREMIUM','Chapiteaux & tentes','Structures couvertes pour mariages, fêtes et événements extérieurs. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,FALSE,TRUE,'FLAT_FEE'),
('Equipment Rental','STANDARD','Scène & podium','Location de scène modulaire et podium pour discours ou spectacles. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,TRUE,'FLAT_FEE'),
('Transportation','STANDARD','Transport des invités','Navettes et transport collectif entre points de rendez-vous et lieu de réception. Offre de démonstration — prix à confirmer auprès du prestataire.',5,300,TRUE,TRUE,FALSE,'PER_GUEST'),
('Transportation','PREMIUM','Véhicule des mariés','Véhicule décoré pour les mariés et le cortège. Offre de démonstration — prix à confirmer auprès du prestataire.',2,20,FALSE,TRUE,FALSE,'FLAT_FEE'),
('Event Management','PREMIUM','Coordination complète de mariage','Planification, coordination des prestataires et supervision du jour J. Offre de démonstration — prix à confirmer auprès du prestataire.',20,600,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Event Management','STANDARD','Maître de cérémonie','Animation du programme, annonces et coordination des séquences. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Event Management','BUDGET','Accueil & orientation des invités','Équipe d’accueil, gestion des entrées et orientation des participants. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'PER_GUEST'),
('Event Management','STANDARD','Nettoyage après événement','Nettoyage et remise en état du lieu après la réception. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Entertainment','STANDARD','DJ & animation musicale','DJ, playlist et animation musicale pour la réception. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Entertainment','PREMIUM','Groupe musical live','Prestation d’un groupe ou orchestre pour concert ou réception. Offre de démonstration — prix à confirmer auprès du prestataire.',30,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Entertainment','BUDGET','Animations pour enfants','Jeux et activités encadrées pour les jeunes invités. Offre de démonstration — prix à confirmer auprès du prestataire.',5,150,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Beauty & Styling','STANDARD','Maquillage de mariée','Maquillage et retouches pour la mariée. Offre de démonstration — prix à confirmer auprès du prestataire.',1,10,FALSE,TRUE,FALSE,'FLAT_FEE'),
('Beauty & Styling','STANDARD','Coiffure événementielle','Coiffure de cérémonie pour mariée, cortège et invités. Offre de démonstration — prix à confirmer auprès du prestataire.',1,30,FALSE,TRUE,FALSE,'PER_GUEST'),
('Stationery & Gifts','BUDGET','Cartons d’invitation','Conception et impression de cartons d’invitation personnalisés. Offre de démonstration — prix à confirmer auprès du prestataire.',10,2000,FALSE,TRUE,FALSE,'PER_GUEST'),
('Stationery & Gifts','STANDARD','Souvenirs & cadeaux invités','Petits cadeaux personnalisés et souvenirs de réception. Offre de démonstration — prix à confirmer auprès du prestataire.',10,1000,FALSE,TRUE,FALSE,'PER_GUEST'),
('Lighting & Power','STANDARD','Éclairage décoratif','Éclairage d’ambiance et mise en valeur des espaces de réception. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Lighting & Power','PREMIUM','Groupe électrogène','Solution d’alimentation électrique de secours pour événements. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Lighting & Power','STANDARD','Éclairage de scène','Projecteurs et éclairage technique pour scène et spectacle. Offre de démonstration — prix à confirmer auprès du prestataire.',20,1000,TRUE,TRUE,FALSE,'FLAT_FEE'),
('Catering','STANDARD','Gâteau de mariage personnalisé','Conception et livraison d’un gâteau de mariage sur commande. Offre de démonstration — prix à confirmer auprès du prestataire.',10,500,FALSE,TRUE,FALSE,'PER_GUEST'),
('Catering','BUDGET','Cocktail & boissons sans alcool','Boissons, jus et service cocktail pour les invités. Offre de démonstration — prix à confirmer auprès du prestataire.',10,1000,TRUE,TRUE,TRUE,'PER_GUEST'),
('Decoration','PREMIUM','Décoration complète de mariage','Décoration de cérémonie, espace photo, tables et salle de réception. Offre de démonstration — prix à confirmer auprès du prestataire.',20,800,TRUE,TRUE,TRUE,'FLAT_FEE')
) AS v(category_name,tier_name,name,description,min_capacity,max_capacity,outdoor_ok,indoor_ok,external_catering,pricing_model)
JOIN categories c ON c.name=v.category_name
JOIN tiers t ON t.name=v.tier_name
WHERE u.email='provider@eventplan.local'
AND NOT EXISTS (SELECT 1 FROM services s WHERE s.provider_id=pp.id AND s.name=v.name);
