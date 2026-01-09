-- Insert demo profiles for testing
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, role)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'demo1@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', false, 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'demo2@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', false, 'authenticated'),
  ('33333333-3333-3333-3333-333333333333', 'demo3@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', false, 'authenticated'),
  ('44444444-4444-4444-4444-444444444444', 'demo4@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', false, 'authenticated'),
  ('55555555-5555-5555-5555-555555555555', 'demo5@example.com', crypt('demo123456', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{}', false, 'authenticated')
ON CONFLICT (id) DO NOTHING;

-- Insert demo profiles
INSERT INTO public.profiles (user_id, display_name, date_of_birth, gender, bio, occupation, location_city, is_verified, subscription_tier, daily_swipes_remaining, daily_super_likes_remaining)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Emma Thompson', '1995-03-15', 'female', 'Coffee enthusiast ☕ | Travel lover ✈️ | Looking for genuine connections', 'Marketing Manager', 'New York', true, 'gold', 100, 3),
  ('22222222-2222-2222-2222-222222222222', 'James Wilson', '1992-07-22', 'male', 'Fitness freak 💪 | Dog dad 🐕 | Lets grab a coffee sometime!', 'Software Engineer', 'San Francisco', true, 'free', 20, 1),
  ('33333333-3333-3333-3333-333333333333', 'Sophia Chen', '1998-11-08', 'female', 'Foodie 🍕 | Netflix addict 📺 | Love hiking on weekends', 'Graphic Designer', 'Los Angeles', false, 'platinum', 999999, 5),
  ('44444444-4444-4444-4444-444444444444', 'Michael Brown', '1990-05-30', 'male', 'Music producer 🎵 | Night owl 🦉 | Looking for my duet partner', 'Music Producer', 'Austin', true, 'gold', 100, 3),
  ('55555555-5555-5555-5555-555555555555', 'Olivia Davis', '1996-09-12', 'female', 'Book worm 📚 | Cat mom 🐱 | Introvert trying to socialize', 'Writer', 'Chicago', false, 'free', 20, 1)
ON CONFLICT (user_id) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  bio = EXCLUDED.bio;

-- Insert demo photos (using placeholder URLs)
INSERT INTO public.user_photos (user_id, photo_url, is_primary, display_order)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', true, 0),
  ('11111111-1111-1111-1111-111111111111', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400', false, 1),
  ('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', true, 0),
  ('22222222-2222-2222-2222-222222222222', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', false, 1),
  ('33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400', true, 0),
  ('33333333-3333-3333-3333-333333333333', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400', false, 1),
  ('44444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400', true, 0),
  ('44444444-4444-4444-4444-444444444444', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=400', false, 1),
  ('55555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400', true, 0),
  ('55555555-5555-5555-5555-555555555555', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400', false, 1)
ON CONFLICT DO NOTHING;

-- Insert demo interests if they don't exist
INSERT INTO public.interests (name, category, icon)
VALUES 
  ('Travel', 'lifestyle', '✈️'),
  ('Fitness', 'lifestyle', '💪'),
  ('Music', 'entertainment', '🎵'),
  ('Foodie', 'lifestyle', '🍕'),
  ('Movies', 'entertainment', '🎬'),
  ('Reading', 'lifestyle', '📚'),
  ('Hiking', 'outdoor', '🥾'),
  ('Coffee', 'lifestyle', '☕'),
  ('Dogs', 'lifestyle', '🐕'),
  ('Cats', 'lifestyle', '🐱')
ON CONFLICT DO NOTHING;

-- Link demo users with interests (using subqueries to get interest IDs)
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '11111111-1111-1111-1111-111111111111', id FROM public.interests WHERE name = 'Travel'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '11111111-1111-1111-1111-111111111111', id FROM public.interests WHERE name = 'Coffee'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '22222222-2222-2222-2222-222222222222', id FROM public.interests WHERE name = 'Fitness'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '22222222-2222-2222-2222-222222222222', id FROM public.interests WHERE name = 'Dogs'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '33333333-3333-3333-3333-333333333333', id FROM public.interests WHERE name = 'Foodie'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '33333333-3333-3333-3333-333333333333', id FROM public.interests WHERE name = 'Hiking'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '44444444-4444-4444-4444-444444444444', id FROM public.interests WHERE name = 'Music'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '44444444-4444-4444-4444-444444444444', id FROM public.interests WHERE name = 'Movies'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '55555555-5555-5555-5555-555555555555', id FROM public.interests WHERE name = 'Reading'
ON CONFLICT DO NOTHING;
INSERT INTO public.user_interests (user_id, interest_id)
SELECT '55555555-5555-5555-5555-555555555555', id FROM public.interests WHERE name = 'Cats'
ON CONFLICT DO NOTHING;

-- Create demo matches (some mutual likes already matched)
INSERT INTO public.matches (id, user_a_id, user_b_id, matched_at, is_active)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', now() - interval '2 days', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', now() - interval '1 day', true),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', now() - interval '3 hours', true)
ON CONFLICT (id) DO NOTHING;

-- Insert demo messages
INSERT INTO public.messages (match_id, sender_id, content, created_at, is_read)
VALUES 
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Hey! Love your profile! 😊', now() - interval '1 day 23 hours', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'Thanks! You seem really cool too! Whats your favorite coffee shop?', now() - interval '1 day 22 hours', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'I love Blue Bottle! Have you been there?', now() - interval '1 day 21 hours', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'Yes! Their cold brew is amazing. We should go sometime!', now() - interval '1 day 20 hours', false),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'Hi Emma! Your travel photos are stunning!', now() - interval '12 hours', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Thank you! Where was your last trip?', now() - interval '10 hours', true),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'Went to Japan last month! It was incredible', now() - interval '8 hours', false),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 'Hey Sophia! I see you like food. What is your go-to cuisine?', now() - interval '2 hours', true),
  ('cccccccc-cccc-cccc-cccc-cccccccccccc', '33333333-3333-3333-3333-333333333333', 'Italian for sure! You?', now() - interval '1 hour', false)
ON CONFLICT DO NOTHING;

-- Create demo swipes (some pending likes for "Likes" page)
INSERT INTO public.swipes (swiper_id, swiped_id, action, created_at)
VALUES 
  ('44444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'like', now() - interval '5 hours'),
  ('55555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', 'super_like', now() - interval '3 hours'),
  ('22222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'like', now() - interval '1 hour')
ON CONFLICT DO NOTHING;

-- Create demo stories
INSERT INTO public.user_statuses (user_id, content_type, text_content, background_color, expires_at, view_count)
VALUES 
  ('22222222-2222-2222-2222-222222222222', 'text', 'Just finished an amazing workout! 💪🔥', '#10b981', now() + interval '20 hours', 5),
  ('33333333-3333-3333-3333-333333333333', 'text', 'Anyone want to grab dinner tonight? 🍕', '#ec4899', now() + interval '18 hours', 12),
  ('44444444-4444-4444-4444-444444444444', 'text', 'New track dropping soon! Stay tuned 🎵', '#6366f1', now() + interval '22 hours', 8)
ON CONFLICT DO NOTHING;

-- Create demo credits for users
INSERT INTO public.credits (user_id, balance, lifetime_earned)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 500, 1000),
  ('22222222-2222-2222-2222-222222222222', 100, 100),
  ('33333333-3333-3333-3333-333333333333', 2000, 5000),
  ('44444444-4444-4444-4444-444444444444', 750, 1500),
  ('55555555-5555-5555-5555-555555555555', 50, 50)
ON CONFLICT (user_id) DO NOTHING;