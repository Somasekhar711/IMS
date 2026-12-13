-- Track token version so changing/resetting passwords or disabling logins
-- immediately invalidates previously issued JWTs.

ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;
