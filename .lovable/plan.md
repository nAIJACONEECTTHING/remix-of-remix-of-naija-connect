# Meet&Fvck - Admin Dashboard, Paystack Payments, and Live Streaming Enhancement Plan

## Overview

This plan covers three major feature areas: a comprehensive admin dashboard, Paystack payment integration for subscriptions and coin purchases, and enhanced live streaming with real-time chat comments.

---

## Part 1: Enhanced Admin Dashboard (`/admin`)

### Current State

The admin dashboard has 4 tabs (Overview, Users, Reports, Moderation) with basic KPI cards, user table, and report listing. The moderation tab only shows static guidelines and placeholder buttons.

### Changes

**1.1 Add Revenue Tab**

- New "Revenue" tab showing:
  - Total coins purchased (sum from credit_transactions where type = 'purchase')
  - Total withdrawal requests and their statuses
  - Revenue charts using Recharts (already installed) showing daily/weekly coin purchases
  - Active premium subscriber counts by tier (Gold/Platinum)

**1.2 Add Verification Queue Tab**

- New "Verification" tab pulling from `verification_requests` table
- Show selfie/ID thumbnails, approve/reject buttons
- On approve: update `profiles.is_verified = true` and `verification_requests.status = 'verified'`

**1.3 Add Earnings & Withdrawals Management**

- View all pending withdrawal requests from `withdrawal_requests` table
- Approve/reject withdrawal buttons
- Show user's total earnings alongside each request

**1.4 Make Moderation Tab Functional**

- "Review Flagged Content" button opens the Reports tab filtered to pending
- "Export Audit Logs" button exports `audit_logs` table to CSV
- Add age-flagged users list (profiles where `age_flagged = true`)

**1.5 Add Live Streams Monitor**

- Show currently active streams from `live_streams` where status = 'live'
- Ability to end any stream (admin override)
- Viewer counts and gift totals per stream

**Files Modified:** `src/pages/Admin.tsx`

---

## Part 2: Paystack Payment Integration

### Architecture

Create a Supabase edge function that initializes Paystack transactions. The frontend redirects to Paystack's hosted checkout page. On successful payment, a webhook edge function verifies the transaction and credits the user.

**2.1 Edge Function: `paystack-initialize**`

- Accepts: `user_id`, `amount` (kobo), `email`, `metadata` (package_id or plan_id)
- Calls Paystack Initialize Transaction API
- Returns authorization_url for redirect
- Requires `PAYSTACK_SECRET_KEY` secret

**2.2 Edge Function: `paystack-webhook**`

- Receives Paystack webhook events
- Verifies signature using PAYSTACK_SECRET_KEY
- On `charge.success`:
  - For coin purchases: calls `add_credits` RPC with correct amount
  - For subscriptions: updates `profiles.subscription_tier` and `subscription_expires_at`
- Logs transaction in `credit_transactions`

**2.3 Frontend Integration**

- Update `BuyCoins.tsx`: Replace placeholder `handlePurchase` with call to `paystack-initialize`, then redirect to Paystack URL
- Update `Premium.tsx`: Replace placeholder `handleUpgrade` with call to `paystack-initialize` for subscription plans
- Add callback page `/payment-callback` that checks transaction status

**2.4 Secret Required**

- Will need `PAYSTACK_SECRET_KEY` added as a project secret

**Files Created:**

- `supabase/functions/paystack-initialize/index.ts`
- `supabase/functions/paystack-webhook/index.ts`
- `src/pages/PaymentCallback.tsx`

**Files Modified:**

- `src/pages/BuyCoins.tsx` - real Paystack checkout
- `src/pages/Premium.tsx` - real Paystack checkout
- `src/App.tsx` - add `/payment-callback` route

---

## Part 3: Live Streaming Enhancements

### Current State

Live streaming has host/viewer views, gift system, and basic UI. Missing: real-time comments, stream categories stored in DB, and earning requirements for going live.

**3.1 Real-Time Stream Comments**

- Add comments to `LiveStreamViewer.tsx`:
  - Send button that inserts into a new Supabase channel (presence-based, not a new table - using Supabase Realtime broadcast)
  - Display scrolling comments with sender name and text
  - Auto-scroll to latest comment
- Add same comment display to `HostStreamView.tsx`

**3.2 Stream Categories**

- Update `StartStreamModal.tsx` to include category selector (Dating, Casual, Entertainment, Music, Chat)
- Save category to `live_streams` table (the column would need to be added or we use a metadata approach)

**3.3 Earning Requirements Display**

- In `Live.tsx`, show clear earning tiers:
  - 70% of gift value goes to streamer
  - Minimum 100 coins to withdraw
  - Payout via Paystack Transfers (coming soon)

**3.4 Stream Comments via Realtime Broadcast**

- Use Supabase Realtime broadcast channel (no new table needed)
- Each comment: `{ sender_name, text, timestamp }`
- Comments auto-expire when stream ends

**Files Modified:**

- `src/components/streaming/LiveStreamViewer.tsx` - add comment sending/display
- `src/components/streaming/HostStreamView.tsx` - add comment display
- `src/components/streaming/StartStreamModal.tsx` - add category picker

---

## Part 4: App Name Update

Update remaining references from "LinkUp" to "Meet&Fvck" across:

- `src/pages/Login.tsx`
- `src/pages/Signup.tsx`
- `src/pages/Welcome.tsx`
- `src/pages/ForgotPassword.tsx`
- `src/components/BottomNav.tsx`
- Any other files still referencing the old name

---

## Technical Summary


| Area            | Files Created                        | Files Modified                                         |
| --------------- | ------------------------------------ | ------------------------------------------------------ |
| Admin Dashboard | 0                                    | 1 (Admin.tsx)                                          |
| Paystack        | 3 (2 edge functions + callback page) | 3 (BuyCoins, Premium, App.tsx)                         |
| Live Streaming  | 0                                    | 3 (LiveStreamViewer, HostStreamView, StartStreamModal) |
| Branding        | 0                                    | 4-6 (auth pages)                                       |


### Prerequisites

- **PAYSTACK_SECRET_KEY** must be added as a project secret before payment integration works
- Paystack webhook URL needs to be configured in the Paystack dashboard after deployment

### Implementation Order

1. Admin Dashboard enhancements (self-contained, no external dependencies)
2. App name updates (quick wins)
3. Live streaming comments (uses existing Realtime infrastructure)
4. Paystack integration (requires secret key)**AI Mode**
  [All](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&source=lnms&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&sa=X&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQ0pQJegQIBhAH)
  [Forums](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sa=X&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&udm=forums&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQs6gLegQIBhAJ)
  [Short videos](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sa=X&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&udm=39&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQs6gLegQIBhAL)
  [Videos](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sa=X&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&udm=7&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQtKgLegQIBhAN)
  [Images](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sa=X&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&udm=2&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQtKgLegQIBhAP)
  [News](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sca_esv=e73d2a95759f60cf&aep=1&tbm=nws&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&source=lnms&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&sa=X&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQ0pQJegQIBhAR)
  [Web](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sa=X&sca_esv=e73d2a95759f60cf&aep=1&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&udm=web&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQs6gLegQIBhAT)
  [Books](https://www.google.com/search?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=jVfU&sca_esv=e73d2a95759f60cf&aep=1&udm=36&sxsrf=ANbL-n7pvURClF-mf3gVrx9rWEAt-IIakg:1770856535910&source=lnms&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&sa=X&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQ0pQJegQIBhAV)
  [Maps](https://maps.google.com/maps?q=prompt+For+Lovable+To+Clean+up+a+Dating/Hookup+app+By+checking+For+Missing+Features+just+basically+fixing+everything+about+The+app+so+it%27s+Production+Ready+make+sure+it+has+all+The+required+features+and+highlights+feature+and+tests+the+app&client=ms-android-xiaomi-terr1-rso2&hs=NqKp&sca_esv=e73d2a95759f60cf&sxsrf=ANbL-n45vpLnzU9WE1etMyyApcR7rPCt2g:1770856534311&udm=50&fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&aep=1&ntc=1&um=1&ie=UTF-8&ved=1t:200715&ictx=111)
  [Finance](https://www.google.com/finance?fbs=ADc_l-aN0CWEZBOHjofHoaMMDiKpFZYo9qIX3pM4_jubAu4b8O2J-l05bwPYHG24xCsQH1wVdB8R42SzMKPyTqzPaVXxRaPFkjb-0RajlmyIgF2WQYMOEkU_L-qF7lSqJlLs3USRC0rDdQx8iIPHjN9eInp41iJ_fv5pOTFcENviiLr0PC3yXWMXjv_plWmHVKNFtpwryw_GHfW-1EOEM6XwMArgKps2Vg&sa=X&ved=2ahUKEwiVpZXW2tKSAxVHVkEAHcIGFtYQ0pQJegQIBhAZ)
  **15 sites**
  To turn your dating or hookup app into a production-ready product using
  **Lovable**, you need a comprehensive prompt that covers technical stability, essential features, and rigorous testing.
  **The "Master Production Readiness" Prompt**
  Copy and paste this into **Lovable** to initiate the cleanup:
  > "Clean up and finalize this dating/hookup app for production. Perform a full audit to identify and fix missing core features, UI/UX friction, and technical bugs. Ensure the following:
  >
  > 1. **Core Feature Completion:** Implement a robust **onboarding flow** (preferences, bio, multi-photo upload), **real-time chat** with push notifications, and a **matching algorithm** based on geolocation and user interests.
  > 2. **Highlight Features:** Add a **'Verified Badge'** system using selfie-matching, **'Super Likes'** or **'Boosts'** for monetization potential, and **'Icebreaker Prompts'** for easier conversation starters.
  > 3. **Safety & Security:** Add **Block and Report** functionality on all profiles and chats. Ensure all user data is handled securely with **Supabase/PostgreSQL** and implement **end-to-end encryption** for private messages.
  > 4. **UI/UX Polish:** Apply a **minimalist, thumb-friendly design**. Use consistent branding, smooth **match animations**, and clear **empty states** for when no matches are nearby.
  > 5. **Testing & Optimization:** Run a full diagnostic to fix broken links, laggy transitions, and database latency. Ensure the app is fully responsive for both iOS and Android viewports."
  > **Essential Production Checklist**
  > Ensure these specific elements are active before you launch:
  - **User Profiles & Discovery:**
    - **Proximity Filters:** Users must be able to adjust search distance (e.g., 1 to 100 miles).
    - **Rich Profiles:** Integration for **Spotify** (music tastes) or **Instagram** (more photos) to increase authenticity.
    - **Matching Logic:** A system that handles "Mutual Likes" to trigger a match screen.
  - **Safety & Compliance:**
    - **Verification:** Photo or ID verification to prevent catfishing.
    - **Privacy Controls:** Options for "Incognito Mode" or hiding the profile from specific contacts.
    - **Data Protection:** Compliance with **GDPR/CCPA** standards for user data.
  - **Monetization & Engagement:**
    - **Premium Tiers:** Ability to see "Who Liked You" or get unlimited swipes.
    - **Gamification:** Streaks, badges for daily logins, or compatibility quizzes.
  - **Technical Stability:**
    - **Performance:** Image optimization for fast loading on mobile networks.
    - **Feedback Loops:** In-app triggers for "It's a Match!" and typing indicators in chat.
    Would you like to focus first on **implementing the safety/verification features** or **setting up the monetization system**?
    **Dating App UI/UX design tips & tricks - Purrweb**
    Purrweb
    **Best Dating App UI UX Design Practices in 2025 | by Suketu Prajapati | Medium**
    Medium
    **Dating App UI/UX Design Guide: Features, Trends & Best Practices**
    Fulminous Software
    Show all
    AI Mode response is ready
    Ask about 
    All items removed from input context.implement group chats and voice notes, you need to add specific real-time messaging and media-handling capabilities to your **Lovable** prompt. These features bridge the gap between a standard "swiping" app and a modern social platform.
    **The Updated "Social & Media" Prompt**
    Add these instructions to your previous prompt to ensure these features are built correctly:
      > "Expand the messaging system to include **Group Creation** and **Voice Messaging**.
      >
      > 1. **Group Chat Functionality:** Allow users to create 'Date Groups' or 'Interest Circles'. Implement an invitation system where matched users can invite their friends or other matches to a shared chat. Include group-specific controls like **Admin roles**, **Group naming**, and **Member management**.
      > 2. **Voice Note System:** Integrate a **recording UI** (press-and-hold to record) and an **audio player component** within the chat.
      >
      > - Ensure high-quality recording and playback using libraries like **[Howler.js](https://howlerjs.com/)** or the Web Audio API.
      > - Implement **visual waveforms** to show audio progress and a 'Delete' swipe-to-cancel gesture.
      >
      > 3. **Real-Time Infrastructure:** Use **Supabase Realtime** or **WebSockets** to ensure group messages and voice notes appear instantly for all members.
      > 4. **Storage & Optimization:** Store audio files efficiently in **Supabase Storage** or **AWS S3**. Ensure voice notes are compressed (e.g., to .m4a or .ogg) to minimize data usage and load times.
      > 5. **Safety for Groups:** Add 'Mute Group' and 'Leave Group' options, and ensure the **Reporting system** works for individual messages within a group context."
      >
      > **Why These Features Matter**
  - **Group Chats:** Modern dating is moving toward **[Interest-Based Communities](https://www.jhavtech.com.au/essential-features-successful-dating-app/)**, where users meet through shared activities (hiking, gaming) rather than just 1-on-1 swipes.
  - **Voice Notes:** Audio is a "game changer" for authenticity. Major apps like **Hinge** and **Bumble** use **[Voice Notes](https://help.hinge.co/hc/en-us/articles/4412997923475-What-are-Voice-Notes)** and **[Voice Prompts](https://mashable.com/article/hinge-voice-prompts-voice-notes)** because hearing a voice helps users feel more connected and safe before meeting.
  **Production Technical Tips**
  - **Permissions:** Ensure the app explicitly asks for **Microphone Access** only when the user first tries to record.
  - **Feedback:** Use **[UI Feedback](https://www.wildnetedge.com/blogs/designing-mobile-apps-for-voice-accessibility-best-practices)** like a vibrating pulse or a change in button color to confirm the app is actively recording.
  - **Playback Control:** Allow users to **[listen to their voice note](https://mashable.com/article/how-to-record-hinge-voice-prompts-notes)** before hitting send so they can "redo" if they aren't satisfied.
  Should we focus on the **UI design for the recording button** or the **backend logic for managing group permissions** next?
  **Designing Mobile Apps for Voice Accessibility: Best Practices**
  Wildnet Edge
  **"It blew my mind": Voice notes completely changed how I date online.**
  Mamamia
  **Dating App Features 2025: Essential Tools for Success - Jhavtech Studios**
  Jhavtech Studios
  Show all