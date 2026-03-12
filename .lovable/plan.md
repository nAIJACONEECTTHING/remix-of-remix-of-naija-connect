# Implementation Plan

## 1. Vercel Rewrite for `/admin` Route

Create a `vercel.json` at the project root to handle SPA routing. This ensures `linkupandconnect-bice.vercel.app/admin` (and all routes) work correctly with client-side routing.

## 2. Floating Bug Report Button

- Create a `BugReportButton.tsx` component: a floating icon (bottom-right, above BottomNav) that opens a modal
- Modal collects: bug description, page URL (auto-filled), screenshot option, severity
- On submit: insert into a new `bug_reports` table in Supabase
- Add the component to `App.tsx` so it appears globally on all protected pages
- Add a "Bug Reports" tab to `Admin.tsx` to view/manage submitted reports

**Database migration needed:** Create `bug_reports` table with columns: id, user_id, description, page_url, severity, status, created_at. Add RLS policies.

## 3. Earnings Page Improvements

- The withdraw button at `bottom-20` is still covered. Change positioning to use a non-fixed layout: move the withdraw button inline at the top of the content (inside the balance card) and remove the fixed positioning entirely
- Improve visual hierarchy with better card spacing and cleaner tab design

## 4. Live Location & Geolocation Permission

- Add `navigator.geolocation.getCurrentPosition()` request on app load (in `PresenceTracker` or a new hook)
- Save lat/lng to `profiles.location_lat` and `profiles.location_lng`
- Add a "Find Nearby" feature that uses live location for real-time proximity in the Explore/Nearby pages
- Add location permission request UI

## 5. Improve Discovery Algorithm

- Enhance `useDiscovery.tsx` to factor in `looking_for`, `relationship_intent`, and distance more heavily
- Add age preference filtering (use `min_age_preference` and `max_age_preference` from profiles)
- Filter profiles by `max_distance_km` when both users have location data

## 6. Fix Live Streams - Ended Streams Still Showing

- In `useLiveStream.tsx` `useLiveStreams` hook: the query already filters `status = 'live'`, but streams that crash without updating status will persist
- Add a cleanup: filter out streams where `started_at` is older than 12 hours (stale streams)
- When host disconnects/closes browser, call `endStream` via `beforeunload` event

## 7. Live Streaming UI/UX Improvements

- Improve `Live.tsx` stream cards: add host avatar, viewer count badge, stream duration
- Add pull-to-refresh
- Better empty state with animated illustration the live streaming cards should have images The comment features aren't working Fix it perfect the Live streaming App flow and design it's supper buggy 

## 8. App Features List (for reference, not code changes)

The app includes: Swiping/Discovery, Smart Match Algorithm, Real-time Chat (WhatsApp-style), Voice Notes, Video/Audio uploads, Stories (24h), Live Streaming with Gifts, Coins & Earnings, Premium Subscriptions (Free/Gold/Platinum), Paystack Payments, Profile Verification (WhatsApp-based), Super Likes & Boosts, Nearby Users, AI Assistant, AI Icebreakers, Group Chats, Call Logs, Profile Views, Block/Report, Admin Dashboard, Referrals, Age Verification (18+), PWA Support, Push Notifications (FCM), Location Sharing.

## Files to Create

- `vercel.json` - SPA rewrite config
- `src/components/BugReportButton.tsx` - floating bug report
- `src/hooks/useGeolocation.tsx` - live location hook

## Files to Modify

- `src/App.tsx` - add BugReportButton, integrate geolocation
- `src/pages/Admin.tsx` - add Bug Reports tab
- `src/pages/Earnings.tsx` - fix withdraw button, improve design
- `src/pages/Live.tsx` - filter stale streams, improve UI
- `src/hooks/useLiveStream.tsx` - add stale stream filtering, beforeunload cleanup
- `src/hooks/useDiscovery.tsx` - improve algorithm with age/distance/intent filtering

## Database Migration

```sql
CREATE TABLE bug_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  page_url TEXT,
  severity TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE bug_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can submit bugs" ON bug_reports FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own bugs" ON bug_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all bugs" ON bug_reports FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update bugs" ON bug_reports FOR UPDATE USING (has_role(auth.uid(), 'admin'));
```

## Implementation Order

1. `vercel.json` (instant)
2. Bug report system (DB + component + admin tab)
3. Earnings page fix
4. Geolocation hook + discovery algorithm improvements
5. Live streaming fixes (stale streams + UI)  a