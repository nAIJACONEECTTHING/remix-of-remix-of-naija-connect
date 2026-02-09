-- Add relationship_intent column for better matching
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS relationship_intent TEXT[] DEFAULT '{}';

-- Add estimated_age for AI age verification
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS estimated_age INT;

-- Add age_flagged for monitoring potentially underage accounts
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS age_flagged BOOLEAN DEFAULT false;

-- Comment for clarity
COMMENT ON COLUMN profiles.relationship_intent IS 'User dating intent: casual, serious, long_term, friendship, networking';
COMMENT ON COLUMN profiles.estimated_age IS 'AI-estimated age from profile photos';
COMMENT ON COLUMN profiles.age_flagged IS 'Flag for accounts needing age verification review';