-- BTC Backend — MySQL schema
-- Generated from Alembic migrations (0001_initial + bb33f7a4248c)
--
-- Usage (MySQL CLI or Workbench):
--   mysql -u root -p < scripts/schema.sql
--
-- Or run inside MySQL:
--   SOURCE /path/to/scripts/schema.sql;
--
-- After creating tables, seed demo users:
--   python scripts/seed_demo_users.py

CREATE DATABASE IF NOT EXISTS `BTC` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `BTC`;

SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> 0001_initial

CREATE TABLE users (
    id VARCHAR(36) NOT NULL, 
    slug VARCHAR(120) NOT NULL, 
    email VARCHAR(255) NOT NULL, 
    name VARCHAR(150) NOT NULL, 
    `role` VARCHAR(50) NOT NULL, 
    status VARCHAR(50) NOT NULL DEFAULT 'approved', 
    password_hash VARCHAR(255), 
    payload JSON NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_users_slug ON users (slug);

CREATE UNIQUE INDEX ix_users_email ON users (email);

CREATE TABLE json_records (
    id VARCHAR(36) NOT NULL, 
    domain VARCHAR(80) NOT NULL, 
    external_id VARCHAR(120) NOT NULL, 
    title VARCHAR(255), 
    owner_id VARCHAR(36), 
    role_gate VARCHAR(255), 
    status VARCHAR(50) NOT NULL DEFAULT 'active', 
    payload JSON NOT NULL, 
    meta JSON NOT NULL, 
    is_deleted BOOL NOT NULL DEFAULT 0, 
    score INTEGER NOT NULL DEFAULT '0', 
    content TEXT, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id)
);

CREATE INDEX ix_json_domain ON json_records (domain);

CREATE INDEX ix_json_external_id ON json_records (external_id);

INSERT INTO alembic_version (version_num) VALUES ('0001_initial');

-- Running upgrade 0001_initial -> bb33f7a4248c

CREATE TABLE channels (
    id VARCHAR(36) NOT NULL, 
    name VARCHAR(100) NOT NULL, 
    description TEXT, 
    post_count INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id)
);

CREATE UNIQUE INDEX ix_channels_name ON channels (name);

CREATE TABLE conversations (
    id VARCHAR(36) NOT NULL, 
    context VARCHAR(120), 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id)
);

CREATE TABLE approval_items (
    id VARCHAR(36) NOT NULL, 
    type VARCHAR(60) NOT NULL, 
    target_id VARCHAR(36) NOT NULL, 
    submitted_by VARCHAR(36) NOT NULL, 
    status VARCHAR(40) NOT NULL, 
    reviewed_by VARCHAR(36), 
    review_reason TEXT, 
    created_at DATETIME NOT NULL, 
    reviewed_at DATETIME, 
    PRIMARY KEY (id), 
    FOREIGN KEY(reviewed_by) REFERENCES users (id) ON DELETE SET NULL, 
    FOREIGN KEY(submitted_by) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_approval_items_status ON approval_items (status);

CREATE INDEX ix_approval_items_status_created ON approval_items (status, created_at);

CREATE INDEX ix_approval_items_submitted_by ON approval_items (submitted_by);

CREATE INDEX ix_approval_items_target_id ON approval_items (target_id);

CREATE INDEX ix_approval_items_type ON approval_items (type);

CREATE TABLE audit_logs (
    id VARCHAR(36) NOT NULL, 
    actor_id VARCHAR(36), 
    action VARCHAR(120) NOT NULL, 
    target_table VARCHAR(120), 
    target_id VARCHAR(36), 
    payload JSON NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(actor_id) REFERENCES users (id) ON DELETE SET NULL
);

CREATE INDEX ix_audit_logs_action ON audit_logs (action);

CREATE INDEX ix_audit_logs_actor_created ON audit_logs (actor_id, created_at);

CREATE INDEX ix_audit_logs_created_at ON audit_logs (created_at);

CREATE TABLE channel_allowed_roles (
    id VARCHAR(36) NOT NULL, 
    channel_id VARCHAR(36) NOT NULL, 
    `role` VARCHAR(50) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(channel_id) REFERENCES channels (id) ON DELETE CASCADE, 
    CONSTRAINT uq_channel_role UNIQUE (channel_id, `role`)
);

CREATE INDEX ix_channel_allowed_roles_channel_id ON channel_allowed_roles (channel_id);

CREATE INDEX ix_channel_allowed_roles_role ON channel_allowed_roles (`role`);

CREATE TABLE cofounder_matches (
    id VARCHAR(36) NOT NULL, 
    user_a_id VARCHAR(36) NOT NULL, 
    user_b_id VARCHAR(36) NOT NULL, 
    score INTEGER NOT NULL, 
    status VARCHAR(40) NOT NULL, 
    score_breakdown JSON NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_a_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_b_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_cofounder_match_pair UNIQUE (user_a_id, user_b_id)
);

CREATE INDEX ix_cofounder_matches_status ON cofounder_matches (status);

CREATE INDEX ix_cofounder_matches_status_created ON cofounder_matches (status, created_at);

CREATE INDEX ix_cofounder_matches_user_a_id ON cofounder_matches (user_a_id);

CREATE INDEX ix_cofounder_matches_user_b_id ON cofounder_matches (user_b_id);

CREATE TABLE cofounder_profiles (
    user_id VARCHAR(36) NOT NULL, 
    commitment VARCHAR(80), 
    vision TEXT, 
    non_negotiables JSON NOT NULL, 
    looking_for JSON NOT NULL, 
    PRIMARY KEY (user_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE conversation_participants (
    id VARCHAR(36) NOT NULL, 
    conversation_id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    last_read_at DATETIME, 
    PRIMARY KEY (id), 
    FOREIGN KEY(conversation_id) REFERENCES conversations (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_conversation_participant UNIQUE (conversation_id, user_id)
);

CREATE INDEX ix_conversation_participant_user ON conversation_participants (user_id);

CREATE INDEX ix_conversation_participants_conversation_id ON conversation_participants (conversation_id);

CREATE INDEX ix_conversation_participants_user_id ON conversation_participants (user_id);

CREATE TABLE events (
    id VARCHAR(36) NOT NULL, 
    host_id VARCHAR(36) NOT NULL, 
    title VARCHAR(200) NOT NULL, 
    slug VARCHAR(220) NOT NULL, 
    category VARCHAR(50) NOT NULL, 
    description TEXT, 
    cover_image_url VARCHAR(500), 
    start_time DATETIME NOT NULL, 
    end_time DATETIME, 
    venue_type VARCHAR(30) NOT NULL, 
    venue_name VARCHAR(200), 
    venue_address TEXT, 
    venue_lat VARCHAR(32), 
    venue_lng VARCHAR(32), 
    online_link VARCHAR(500), 
    max_attendees INTEGER, 
    is_paid BOOL NOT NULL, 
    ticket_price INTEGER, 
    status VARCHAR(40) NOT NULL, 
    rsvp_count INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(host_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_events_slug UNIQUE (slug)
);

CREATE INDEX ix_events_category ON events (category);

CREATE INDEX ix_events_host_id ON events (host_id);

CREATE INDEX ix_events_slug ON events (slug);

CREATE INDEX ix_events_start_status ON events (start_time, status);

CREATE INDEX ix_events_start_time ON events (start_time);

CREATE INDEX ix_events_status ON events (status);

CREATE INDEX ix_events_title ON events (title);

CREATE TABLE fund_panels (
    id VARCHAR(36) NOT NULL, 
    founder_id VARCHAR(36) NOT NULL, 
    startup_name VARCHAR(200) NOT NULL, 
    sector VARCHAR(100), 
    stage VARCHAR(50), 
    seeking_amount VARCHAR(80), 
    problem TEXT, 
    solution TEXT, 
    traction JSON NOT NULL, 
    team JSON NOT NULL, 
    pitch_deck_url VARCHAR(500), 
    status VARCHAR(40) NOT NULL, 
    view_count INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(founder_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_fund_panels_founder_id ON fund_panels (founder_id);

CREATE INDEX ix_fund_panels_founder_status_created ON fund_panels (founder_id, status, created_at);

CREATE INDEX ix_fund_panels_startup_name ON fund_panels (startup_name);

CREATE INDEX ix_fund_panels_status ON fund_panels (status);

CREATE TABLE listings (
    id VARCHAR(36) NOT NULL, 
    creator_id VARCHAR(36) NOT NULL, 
    type VARCHAR(40) NOT NULL, 
    title VARCHAR(200) NOT NULL, 
    company_name VARCHAR(200), 
    company_logo_url VARCHAR(500), 
    description TEXT, 
    required_skills JSON NOT NULL, 
    experience_range VARCHAR(80), 
    salary_min INTEGER, 
    salary_max INTEGER, 
    salary_disclosed BOOL NOT NULL, 
    location VARCHAR(200), 
    is_remote BOOL NOT NULL, 
    employment_type VARCHAR(60), 
    equity_offered BOOL NOT NULL, 
    expires_at DATETIME, 
    status VARCHAR(40) NOT NULL, 
    application_count INTEGER NOT NULL, 
    view_count INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(creator_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_listings_created_at ON listings (created_at);

CREATE INDEX ix_listings_creator_id ON listings (creator_id);

CREATE INDEX ix_listings_creator_status_created ON listings (creator_id, status, created_at);

CREATE INDEX ix_listings_status ON listings (status);

CREATE INDEX ix_listings_title ON listings (title);

CREATE INDEX ix_listings_type ON listings (type);

CREATE TABLE mentors (
    user_id VARCHAR(36) NOT NULL, 
    response_time VARCHAR(120), 
    rating VARCHAR(20), 
    sessions INTEGER NOT NULL, 
    bio TEXT, 
    price_per_hour INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (user_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE messages (
    id VARCHAR(36) NOT NULL, 
    conversation_id VARCHAR(36) NOT NULL, 
    sender_id VARCHAR(36) NOT NULL, 
    body TEXT NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(conversation_id) REFERENCES conversations (id) ON DELETE CASCADE, 
    FOREIGN KEY(sender_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_messages_conversation_created ON messages (conversation_id, created_at);

CREATE INDEX ix_messages_conversation_id ON messages (conversation_id);

CREATE INDEX ix_messages_sender_id ON messages (sender_id);

CREATE TABLE notifications (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    type VARCHAR(60) NOT NULL, 
    title VARCHAR(255) NOT NULL, 
    body TEXT, 
    link VARCHAR(500), 
    is_read BOOL NOT NULL, 
    metadata_json JSON NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_notifications_created_at ON notifications (created_at);

CREATE INDEX ix_notifications_type ON notifications (type);

CREATE INDEX ix_notifications_user_id ON notifications (user_id);

CREATE INDEX ix_notifications_user_read_created ON notifications (user_id, is_read, created_at);

CREATE TABLE products (
    id VARCHAR(36) NOT NULL, 
    seller_id VARCHAR(36) NOT NULL, 
    name VARCHAR(200) NOT NULL, 
    tagline VARCHAR(255), 
    category VARCHAR(100), 
    pricing_model VARCHAR(60), 
    price INTEGER, 
    description TEXT, 
    rating VARCHAR(20), 
    review_count INTEGER NOT NULL, 
    install_count INTEGER NOT NULL, 
    status VARCHAR(40) NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(seller_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_products_category ON products (category);

CREATE INDEX ix_products_name ON products (name);

CREATE INDEX ix_products_seller_id ON products (seller_id);

CREATE INDEX ix_products_seller_status_created ON products (seller_id, status, created_at);

CREATE INDEX ix_products_status ON products (status);

CREATE TABLE threads (
    id VARCHAR(36) NOT NULL, 
    channel_id VARCHAR(36) NOT NULL, 
    author_id VARCHAR(36) NOT NULL, 
    title VARCHAR(300) NOT NULL, 
    body TEXT NOT NULL, 
    upvote_count INTEGER NOT NULL, 
    reply_count INTEGER NOT NULL, 
    is_pinned BOOL NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(author_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(channel_id) REFERENCES channels (id) ON DELETE CASCADE
);

CREATE INDEX ix_threads_author_created ON threads (author_id, created_at);

CREATE INDEX ix_threads_author_id ON threads (author_id);

CREATE INDEX ix_threads_channel_created ON threads (channel_id, created_at);

CREATE INDEX ix_threads_channel_id ON threads (channel_id);

CREATE INDEX ix_threads_created_at ON threads (created_at);

CREATE INDEX ix_threads_title ON threads (title);

CREATE TABLE user_endorsements (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    from_name VARCHAR(150) NOT NULL, 
    from_role VARCHAR(150), 
    text TEXT NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_user_endorsements_user_id ON user_endorsements (user_id);

CREATE TABLE user_interests (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    value VARCHAR(120) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_user_interests_user_value UNIQUE (user_id, value)
);

CREATE INDEX ix_user_interests_user_id ON user_interests (user_id);

CREATE TABLE user_links (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    platform VARCHAR(30) NOT NULL, 
    url VARCHAR(500) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_user_links_user_platform UNIQUE (user_id, platform)
);

CREATE INDEX ix_user_links_user_id ON user_links (user_id);

CREATE TABLE user_open_to (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    value VARCHAR(120) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_user_open_to_user_value UNIQUE (user_id, value)
);

CREATE INDEX ix_user_open_to_user_id ON user_open_to (user_id);

CREATE TABLE user_profiles (
    user_id VARCHAR(36) NOT NULL, 
    company VARCHAR(150), 
    title VARCHAR(150), 
    avatar_url VARCHAR(500), 
    cover_gradient VARCHAR(500), 
    bio TEXT, 
    location VARCHAR(200), 
    reputation INTEGER NOT NULL, 
    verified BOOL NOT NULL, 
    stats JSON NOT NULL, 
    created_at DATETIME NOT NULL, 
    updated_at DATETIME NOT NULL, 
    PRIMARY KEY (user_id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE user_projects (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    name VARCHAR(150) NOT NULL, 
    description TEXT, 
    tag VARCHAR(60), 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_user_projects_user_id ON user_projects (user_id);

CREATE TABLE user_skills (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    name VARCHAR(120) NOT NULL, 
    level INTEGER NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_user_skills_user_name UNIQUE (user_id, name)
);

CREATE INDEX ix_user_skills_user_id ON user_skills (user_id);

CREATE TABLE votes (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    target_type VARCHAR(20) NOT NULL, 
    target_id VARCHAR(36) NOT NULL, 
    direction INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_votes_user_target UNIQUE (user_id, target_type, target_id)
);

CREATE INDEX ix_votes_target ON votes (target_type, target_id);

CREATE INDEX ix_votes_target_id ON votes (target_id);

CREATE INDEX ix_votes_target_type ON votes (target_type);

CREATE INDEX ix_votes_user_id ON votes (user_id);

CREATE TABLE applications (
    id VARCHAR(36) NOT NULL, 
    listing_id VARCHAR(36) NOT NULL, 
    applicant_id VARCHAR(36) NOT NULL, 
    cover_note TEXT, 
    stage VARCHAR(40) NOT NULL, 
    match_score INTEGER, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(applicant_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(listing_id) REFERENCES listings (id) ON DELETE CASCADE, 
    CONSTRAINT uq_applications_listing_applicant UNIQUE (listing_id, applicant_id)
);

CREATE INDEX ix_applications_applicant_id ON applications (applicant_id);

CREATE INDEX ix_applications_created_at ON applications (created_at);

CREATE INDEX ix_applications_listing_id ON applications (listing_id);

CREATE INDEX ix_applications_listing_stage ON applications (listing_id, stage);

CREATE INDEX ix_applications_stage ON applications (stage);

CREATE TABLE approval_actions (
    id VARCHAR(36) NOT NULL, 
    approval_item_id VARCHAR(36) NOT NULL, 
    action VARCHAR(40) NOT NULL, 
    actor_id VARCHAR(36) NOT NULL, 
    note TEXT, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(actor_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(approval_item_id) REFERENCES approval_items (id) ON DELETE CASCADE
);

CREATE INDEX ix_approval_actions_actor_id ON approval_actions (actor_id);

CREATE INDEX ix_approval_actions_approval_item_id ON approval_actions (approval_item_id);

CREATE INDEX ix_approval_actions_item_created ON approval_actions (approval_item_id, created_at);

CREATE TABLE cofounder_profile_skills_needed (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    value VARCHAR(120) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES cofounder_profiles (user_id) ON DELETE CASCADE, 
    CONSTRAINT uq_cofounder_skills_needed UNIQUE (user_id, value)
);

CREATE INDEX ix_cofounder_profile_skills_needed_user_id ON cofounder_profile_skills_needed (user_id);

CREATE TABLE cofounder_profile_skills_offered (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    value VARCHAR(120) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(user_id) REFERENCES cofounder_profiles (user_id) ON DELETE CASCADE, 
    CONSTRAINT uq_cofounder_skills_offered UNIQUE (user_id, value)
);

CREATE INDEX ix_cofounder_profile_skills_offered_user_id ON cofounder_profile_skills_offered (user_id);

CREATE TABLE event_agenda_items (
    id VARCHAR(36) NOT NULL, 
    event_id VARCHAR(36) NOT NULL, 
    sort_order INTEGER NOT NULL, 
    time_label VARCHAR(80), 
    title VARCHAR(200) NOT NULL, 
    speaker VARCHAR(150), 
    description TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(event_id) REFERENCES events (id) ON DELETE CASCADE
);

CREATE INDEX ix_event_agenda_event_order ON event_agenda_items (event_id, sort_order);

CREATE INDEX ix_event_agenda_items_event_id ON event_agenda_items (event_id);

CREATE TABLE event_attendees (
    id VARCHAR(36) NOT NULL, 
    event_id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    status VARCHAR(40) NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(event_id) REFERENCES events (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_event_attendees_event_user UNIQUE (event_id, user_id)
);

CREATE INDEX ix_event_attendees_event_id ON event_attendees (event_id);

CREATE INDEX ix_event_attendees_event_status ON event_attendees (event_id, status);

CREATE INDEX ix_event_attendees_user_id ON event_attendees (user_id);

CREATE TABLE event_speakers (
    id VARCHAR(36) NOT NULL, 
    event_id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    name VARCHAR(150), 
    title VARCHAR(150), 
    avatar_url VARCHAR(500), 
    PRIMARY KEY (id), 
    FOREIGN KEY(event_id) REFERENCES events (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_event_speakers_event_user UNIQUE (event_id, user_id)
);

CREATE INDEX ix_event_speakers_event_id ON event_speakers (event_id);

CREATE INDEX ix_event_speakers_user_id ON event_speakers (user_id);

CREATE TABLE fund_deck_views (
    id VARCHAR(36) NOT NULL, 
    panel_id VARCHAR(36) NOT NULL, 
    investor_id VARCHAR(36) NOT NULL, 
    pages_viewed INTEGER NOT NULL, 
    viewed_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(investor_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(panel_id) REFERENCES fund_panels (id) ON DELETE CASCADE
);

CREATE INDEX ix_fund_deck_views_investor_id ON fund_deck_views (investor_id);

CREATE INDEX ix_fund_deck_views_panel_id ON fund_deck_views (panel_id);

CREATE INDEX ix_fund_deck_views_panel_viewed ON fund_deck_views (panel_id, viewed_at);

CREATE TABLE fund_meeting_requests (
    id VARCHAR(36) NOT NULL, 
    panel_id VARCHAR(36) NOT NULL, 
    investor_id VARCHAR(36) NOT NULL, 
    message TEXT, 
    preferred_format VARCHAR(30), 
    preferred_times JSON NOT NULL, 
    status VARCHAR(40) NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(investor_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(panel_id) REFERENCES fund_panels (id) ON DELETE CASCADE
);

CREATE INDEX ix_fund_meeting_requests_investor_id ON fund_meeting_requests (investor_id);

CREATE INDEX ix_fund_meeting_requests_panel_id ON fund_meeting_requests (panel_id);

CREATE INDEX ix_fund_meeting_requests_status ON fund_meeting_requests (status);

CREATE INDEX ix_fund_meetings_panel_status ON fund_meeting_requests (panel_id, status);

CREATE TABLE fund_ndas (
    id VARCHAR(36) NOT NULL, 
    panel_id VARCHAR(36) NOT NULL, 
    investor_id VARCHAR(36) NOT NULL, 
    signed_name VARCHAR(200), 
    nda_pdf_url VARCHAR(500), 
    signed_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(investor_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(panel_id) REFERENCES fund_panels (id) ON DELETE CASCADE, 
    CONSTRAINT uq_fund_nda_panel_investor UNIQUE (panel_id, investor_id)
);

CREATE INDEX ix_fund_ndas_investor_id ON fund_ndas (investor_id);

CREATE INDEX ix_fund_ndas_panel_id ON fund_ndas (panel_id);

CREATE TABLE fund_panel_highlights (
    id VARCHAR(36) NOT NULL, 
    panel_id VARCHAR(36) NOT NULL, 
    highlight VARCHAR(255) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(panel_id) REFERENCES fund_panels (id) ON DELETE CASCADE, 
    CONSTRAINT uq_panel_highlight UNIQUE (panel_id, highlight)
);

CREATE INDEX ix_fund_panel_highlights_panel_id ON fund_panel_highlights (panel_id);

CREATE TABLE listing_tags (
    id VARCHAR(36) NOT NULL, 
    listing_id VARCHAR(36) NOT NULL, 
    tag VARCHAR(80) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(listing_id) REFERENCES listings (id) ON DELETE CASCADE, 
    CONSTRAINT uq_listing_tags_listing_tag UNIQUE (listing_id, tag)
);

CREATE INDEX ix_listing_tags_listing_id ON listing_tags (listing_id);

CREATE TABLE mentor_expertise (
    id VARCHAR(36) NOT NULL, 
    mentor_id VARCHAR(36) NOT NULL, 
    value VARCHAR(120) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(mentor_id) REFERENCES mentors (user_id) ON DELETE CASCADE, 
    CONSTRAINT uq_mentor_expertise UNIQUE (mentor_id, value)
);

CREATE INDEX ix_mentor_expertise_mentor_id ON mentor_expertise (mentor_id);

CREATE TABLE mentor_session_types (
    id VARCHAR(36) NOT NULL, 
    mentor_id VARCHAR(36) NOT NULL, 
    name VARCHAR(120) NOT NULL, 
    duration_minutes INTEGER NOT NULL, 
    price INTEGER NOT NULL, 
    description TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(mentor_id) REFERENCES mentors (user_id) ON DELETE CASCADE
);

CREATE INDEX ix_mentor_session_types_mentor_id ON mentor_session_types (mentor_id);

CREATE TABLE mentor_slots (
    id VARCHAR(36) NOT NULL, 
    mentor_id VARCHAR(36) NOT NULL, 
    day_of_week INTEGER NOT NULL, 
    start_time VARCHAR(20) NOT NULL, 
    end_time VARCHAR(20) NOT NULL, 
    is_booked BOOL NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(mentor_id) REFERENCES mentors (user_id) ON DELETE CASCADE
);

CREATE INDEX ix_mentor_slots_mentor_booked ON mentor_slots (mentor_id, is_booked);

CREATE INDEX ix_mentor_slots_mentor_id ON mentor_slots (mentor_id);

CREATE TABLE orders (
    id VARCHAR(36) NOT NULL, 
    product_id VARCHAR(36) NOT NULL, 
    buyer_id VARCHAR(36) NOT NULL, 
    amount INTEGER NOT NULL, 
    payment_id VARCHAR(120), 
    status VARCHAR(40) NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(buyer_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX ix_orders_buyer_created ON orders (buyer_id, created_at);

CREATE INDEX ix_orders_buyer_id ON orders (buyer_id);

CREATE INDEX ix_orders_product_id ON orders (product_id);

CREATE INDEX ix_orders_product_status ON orders (product_id, status);

CREATE INDEX ix_orders_status ON orders (status);

CREATE TABLE product_images (
    id VARCHAR(36) NOT NULL, 
    product_id VARCHAR(36) NOT NULL, 
    image_url VARCHAR(500) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE, 
    CONSTRAINT uq_product_image UNIQUE (product_id, image_url)
);

CREATE INDEX ix_product_images_product_id ON product_images (product_id);

CREATE TABLE product_reviews (
    id VARCHAR(36) NOT NULL, 
    product_id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    rating INTEGER NOT NULL, 
    comment TEXT, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(product_id) REFERENCES products (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_product_reviews_product_user UNIQUE (product_id, user_id)
);

CREATE INDEX ix_product_reviews_product_created ON product_reviews (product_id, created_at);

CREATE INDEX ix_product_reviews_product_id ON product_reviews (product_id);

CREATE INDEX ix_product_reviews_user_id ON product_reviews (user_id);

CREATE TABLE replies (
    id VARCHAR(36) NOT NULL, 
    thread_id VARCHAR(36) NOT NULL, 
    parent_id VARCHAR(36), 
    author_id VARCHAR(36) NOT NULL, 
    body TEXT NOT NULL, 
    upvote_count INTEGER NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(author_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(parent_id) REFERENCES replies (id) ON DELETE CASCADE, 
    FOREIGN KEY(thread_id) REFERENCES threads (id) ON DELETE CASCADE
);

CREATE INDEX ix_replies_author_id ON replies (author_id);

CREATE INDEX ix_replies_created_at ON replies (created_at);

CREATE INDEX ix_replies_thread_created ON replies (thread_id, created_at);

CREATE INDEX ix_replies_thread_id ON replies (thread_id);

CREATE TABLE saved_listings (
    id VARCHAR(36) NOT NULL, 
    user_id VARCHAR(36) NOT NULL, 
    listing_id VARCHAR(36) NOT NULL, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(listing_id) REFERENCES listings (id) ON DELETE CASCADE, 
    FOREIGN KEY(user_id) REFERENCES users (id) ON DELETE CASCADE, 
    CONSTRAINT uq_saved_listings_user_listing UNIQUE (user_id, listing_id)
);

CREATE INDEX ix_saved_listings_listing_id ON saved_listings (listing_id);

CREATE INDEX ix_saved_listings_user_id ON saved_listings (user_id);

CREATE TABLE thread_tags (
    id VARCHAR(36) NOT NULL, 
    thread_id VARCHAR(36) NOT NULL, 
    tag VARCHAR(80) NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(thread_id) REFERENCES threads (id) ON DELETE CASCADE, 
    CONSTRAINT uq_thread_tag UNIQUE (thread_id, tag)
);

CREATE INDEX ix_thread_tags_tag ON thread_tags (tag);

CREATE INDEX ix_thread_tags_thread_id ON thread_tags (thread_id);

CREATE TABLE application_stage_events (
    id VARCHAR(36) NOT NULL, 
    application_id VARCHAR(36) NOT NULL, 
    from_stage VARCHAR(40), 
    to_stage VARCHAR(40) NOT NULL, 
    actor_id VARCHAR(36), 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(actor_id) REFERENCES users (id) ON DELETE SET NULL, 
    FOREIGN KEY(application_id) REFERENCES applications (id) ON DELETE CASCADE
);

CREATE INDEX ix_app_stage_events_application_created ON application_stage_events (application_id, created_at);

CREATE INDEX ix_application_stage_events_application_id ON application_stage_events (application_id);

CREATE TABLE bookings (
    id VARCHAR(36) NOT NULL, 
    mentor_id VARCHAR(36) NOT NULL, 
    mentee_id VARCHAR(36) NOT NULL, 
    session_type_id VARCHAR(36), 
    scheduled_at DATETIME NOT NULL, 
    context_note TEXT, 
    status VARCHAR(40) NOT NULL, 
    payment_amount INTEGER NOT NULL, 
    platform_commission INTEGER NOT NULL, 
    payment_id VARCHAR(120), 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(mentee_id) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(mentor_id) REFERENCES mentors (user_id) ON DELETE CASCADE, 
    FOREIGN KEY(session_type_id) REFERENCES mentor_session_types (id) ON DELETE SET NULL
);

CREATE INDEX ix_bookings_mentee_id ON bookings (mentee_id);

CREATE INDEX ix_bookings_mentee_scheduled ON bookings (mentee_id, scheduled_at);

CREATE INDEX ix_bookings_mentor_id ON bookings (mentor_id);

CREATE INDEX ix_bookings_mentor_scheduled ON bookings (mentor_id, scheduled_at);

CREATE INDEX ix_bookings_scheduled_at ON bookings (scheduled_at);

CREATE INDEX ix_bookings_status ON bookings (status);

CREATE TABLE booking_reviews (
    id VARCHAR(36) NOT NULL, 
    booking_id VARCHAR(36) NOT NULL, 
    rating INTEGER NOT NULL, 
    review_text TEXT, 
    created_at DATETIME NOT NULL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(booking_id) REFERENCES bookings (id) ON DELETE CASCADE, 
    CONSTRAINT uq_booking_reviews_booking UNIQUE (booking_id)
);

CREATE INDEX ix_booking_reviews_booking_id ON booking_reviews (booking_id);

CREATE INDEX ix_users_role ON users (`role`);

UPDATE alembic_version SET version_num='bb33f7a4248c' WHERE alembic_version.version_num = '0001_initial';

SET FOREIGN_KEY_CHECKS = 1;
