-- Calendar events reuse EmployeeMeeting: an event type and a place.
ALTER TABLE "EmployeeMeeting" ADD COLUMN IF NOT EXISTS "kind" TEXT NOT NULL DEFAULT 'meeting';
ALTER TABLE "EmployeeMeeting" ADD COLUMN IF NOT EXISTS "location" TEXT;
