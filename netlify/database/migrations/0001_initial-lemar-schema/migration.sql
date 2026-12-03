CREATE TABLE IF NOT EXISTS admin_users (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  display_name VARCHAR(120) NOT NULL DEFAULT 'Lemar Administrator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enquiries (
  id BIGSERIAL PRIMARY KEY,
  enquiry_type VARCHAR(20) NOT NULL DEFAULT 'contact'
    CHECK (enquiry_type IN ('callback', 'contact')),
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(190) NOT NULL,
  submission_key VARCHAR(100) UNIQUE,
  service VARCHAR(190) NOT NULL DEFAULT 'General enquiry',
  source_page VARCHAR(190) NOT NULL DEFAULT 'Website',
  message TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'in_progress', 'completed')),
  admin_email_status VARCHAR(32) NOT NULL DEFAULT 'not_configured',
  customer_email_status VARCHAR(32) NOT NULL DEFAULT 'not_configured',
  email_error TEXT,
  ip_address VARCHAR(64),
  user_agent VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries (status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS email_settings (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  smtp_host VARCHAR(190) NOT NULL DEFAULT 'smtp.hostinger.com',
  smtp_port INTEGER NOT NULL DEFAULT 465 CHECK (smtp_port BETWEEN 1 AND 65535),
  smtp_secure BOOLEAN NOT NULL DEFAULT TRUE,
  smtp_user VARCHAR(190) NOT NULL DEFAULT 'ML@lemaraccountants.co.uk',
  smtp_password_encrypted TEXT,
  notification_email VARCHAR(190) NOT NULL DEFAULT 'ML@lemaraccountants.co.uk',
  additional_notification_email VARCHAR(190) NOT NULL DEFAULT 'admin@lemaraccountants.co.uk',
  reply_to_email VARCHAR(190) NOT NULL DEFAULT 'ML@lemaraccountants.co.uk',
  sender_name VARCHAR(120) NOT NULL DEFAULT 'Lemar Accountants',
  customer_subject VARCHAR(190) NOT NULL DEFAULT 'We have received your Lemar enquiry',
  customer_message TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO email_settings (id, customer_message)
VALUES (
  1,
  'Thank you for contacting Lemar Accountants. We have received your enquiry and a member of our team will get back to you shortly.'
)
ON CONFLICT (id) DO NOTHING;
