-- Safe migration: adds optional owner_email without touching any existing trees or gifts
ALTER TABLE christmas_trees
ADD COLUMN IF NOT EXISTS owner_email TEXT;
