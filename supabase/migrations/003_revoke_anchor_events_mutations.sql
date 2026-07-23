-- Revoke UPDATE and DELETE permissions on anchor_events at the grant level
-- This provides a stronger append-only guarantee than RLS alone
-- Even service role connections will be prevented from updating/deleting

REVOKE UPDATE, DELETE ON anchor_events FROM authenticated, anon, service_role;

-- Note: INSERT permission is still allowed via the RLS policy
-- This ensures anchor_events is truly insert-only at the database level
