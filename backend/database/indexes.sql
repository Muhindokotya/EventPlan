CREATE INDEX IF NOT EXISTS idx_services_moderation_active
    ON services (approval_status, is_active);

CREATE INDEX IF NOT EXISTS idx_services_category_tier
    ON services (category_id, tier_id);

CREATE INDEX IF NOT EXISTS idx_external_links_service_id
    ON external_links (service_id);

CREATE INDEX IF NOT EXISTS idx_config_requests_user_id
    ON configuration_requests (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_reports_request_id
    ON recommendation_reports (request_id);