-- Function to increment viewer count
CREATE OR REPLACE FUNCTION public.increment_viewer_count(stream_uuid UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE live_streams 
  SET viewer_count = viewer_count + 1 
  WHERE id = stream_uuid;
END;
$$;

-- Function to decrement viewer count
CREATE OR REPLACE FUNCTION public.decrement_viewer_count(stream_uuid UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  UPDATE live_streams 
  SET viewer_count = GREATEST(0, viewer_count - 1) 
  WHERE id = stream_uuid;
END;
$$;