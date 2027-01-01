export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      announcements: {
        Row: {
          content: string
          created_at: string | null
          created_by: string
          expires_at: string | null
          id: string
          is_active: boolean | null
          title: string
          type: string | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          created_by: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          title: string
          type?: string | null
        }
        Update: {
          content?: string
          created_at?: string | null
          created_by?: string
          expires_at?: string | null
          id?: string
          is_active?: boolean | null
          title?: string
          type?: string | null
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          details: Json | null
          entity_id: string | null
          entity_type: string
          id: string
          ip_address: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type: string
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          details?: Json | null
          entity_id?: string | null
          entity_type?: string
          id?: string
          ip_address?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
      bug_reports: {
        Row: {
          created_at: string | null
          description: string
          id: string
          page_url: string | null
          severity: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          page_url?: string | null
          severity?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          page_url?: string | null
          severity?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      call_logs: {
        Row: {
          answered_at: string | null
          call_type: string
          caller_id: string
          duration_seconds: number | null
          ended_at: string | null
          id: string
          match_id: string | null
          receiver_id: string
          started_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          answered_at?: string | null
          call_type: string
          caller_id: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          match_id?: string | null
          receiver_id: string
          started_at?: string | null
          status: string
        }
        Update: {
          answered_at?: string | null
          call_type?: string
          caller_id?: string
          duration_seconds?: number | null
          ended_at?: string | null
          id?: string
          match_id?: string | null
          receiver_id?: string
          started_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "call_logs_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_transactions: {
        Row: {
          amount: number
          created_at: string | null
          description: string | null
          id: string
          reference_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          description?: string | null
          id?: string
          reference_id?: string | null
          type: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          description?: string | null
          id?: string
          reference_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      credits: {
        Row: {
          balance: number | null
          created_at: string | null
          id: string
          lifetime_earned: number | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number | null
          created_at?: string | null
          id?: string
          lifetime_earned?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          balance?: number | null
          created_at?: string | null
          id?: string
          lifetime_earned?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      double_dates: {
        Row: {
          created_at: string | null
          creator_id: string
          id: string
          partner_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          creator_id: string
          id?: string
          partner_id?: string | null
          status?: string | null
        }
        Update: {
          created_at?: string | null
          creator_id?: string
          id?: string
          partner_id?: string | null
          status?: string | null
        }
        Relationships: []
      }
      earnings: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string | null
          id: string
          reference_id: string | null
          source: string
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string | null
          currency?: string | null
          id?: string
          reference_id?: string | null
          source: string
          status?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          reference_id?: string | null
          source?: string
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
      group_chats: {
        Row: {
          created_at: string | null
          created_by: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
          photo_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          photo_url?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          photo_url?: string | null
        }
        Relationships: []
      }
      group_members: {
        Row: {
          group_id: string
          id: string
          joined_at: string | null
          role: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id: string
        }
        Update: {
          group_id?: string
          id?: string
          joined_at?: string | null
          role?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "group_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      group_messages: {
        Row: {
          content: string | null
          content_type: string | null
          created_at: string | null
          group_id: string
          id: string
          is_one_time_view: boolean | null
          media_url: string | null
          sender_id: string
          viewed_by: string[] | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          content_type?: string | null
          created_at?: string | null
          group_id: string
          id?: string
          is_one_time_view?: boolean | null
          media_url?: string | null
          sender_id: string
          viewed_by?: string[] | null
        }
        Update: {
          content?: string | null
          content_type?: string | null
          created_at?: string | null
          group_id?: string
          id?: string
          is_one_time_view?: boolean | null
          media_url?: string | null
          sender_id?: string
          viewed_by?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "group_messages_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "group_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      interests: {
        Row: {
          category: string
          created_at: string
          icon: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          icon?: string | null
          id?: string
          name: string
        }
        Update: {
          category?: string
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      live_streams: {
        Row: {
          created_at: string | null
          ended_at: string | null
          host_id: string
          id: string
          started_at: string | null
          status: string | null
          stream_key: string | null
          title: string | null
          total_gifts_received: number | null
          viewer_count: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          ended_at?: string | null
          host_id: string
          id?: string
          started_at?: string | null
          status?: string | null
          stream_key?: string | null
          title?: string | null
          total_gifts_received?: number | null
          viewer_count?: number | null
        }
        Update: {
          created_at?: string | null
          ended_at?: string | null
          host_id?: string
          id?: string
          started_at?: string | null
          status?: string | null
          stream_key?: string | null
          title?: string | null
          total_gifts_received?: number | null
          viewer_count?: number | null
        }
        Relationships: []
      }
      matches: {
        Row: {
          id: string
          is_active: boolean | null
          last_message_at: string | null
          matched_at: string
          user_a_id: string
          user_b_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          matched_at?: string
          user_a_id: string
          user_b_id: string
        }
        Update: {
          id?: string
          is_active?: boolean | null
          last_message_at?: string | null
          matched_at?: string
          user_a_id?: string
          user_b_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          content: string
          content_type: string | null
          created_at: string
          id: string
          is_one_time_view: boolean | null
          is_read: boolean | null
          match_id: string
          media_url: string | null
          one_time_viewed: boolean | null
          read_at: string | null
          sender_id: string
          voice_duration_seconds: number | null
        }
        ComputedFields: never
        Insert: {
          content: string
          content_type?: string | null
          created_at?: string
          id?: string
          is_one_time_view?: boolean | null
          is_read?: boolean | null
          match_id: string
          media_url?: string | null
          one_time_viewed?: boolean | null
          read_at?: string | null
          sender_id: string
          voice_duration_seconds?: number | null
        }
        Update: {
          content?: string
          content_type?: string | null
          created_at?: string
          id?: string
          is_one_time_view?: boolean | null
          is_read?: boolean | null
          match_id?: string
          media_url?: string | null
          one_time_viewed?: boolean | null
          read_at?: string | null
          sender_id?: string
          voice_duration_seconds?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      profile_boosts: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          started_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          started_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          started_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profile_views: {
        Row: {
          id: string
          profile_id: string
          viewed_at: string | null
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          profile_id: string
          viewed_at?: string | null
          viewer_id: string
        }
        Update: {
          id?: string
          profile_id?: string
          viewed_at?: string | null
          viewer_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age_flagged: boolean | null
          bio: string | null
          created_at: string
          daily_super_likes_remaining: number | null
          daily_swipes_remaining: number | null
          date_of_birth: string
          display_name: string
          education: string | null
          estimated_age: number | null
          gender: Database["public"]["Enums"]["gender_type"]
          gender_preference: Database["public"]["Enums"]["gender_type"][] | null
          height_cm: number | null
          id: string
          is_active: boolean | null
          is_verified: boolean | null
          last_active_at: string | null
          lifestyle: Json | null
          location_city: string | null
          location_lat: number | null
          location_lng: number | null
          looking_for: Database["public"]["Enums"]["looking_for_type"][] | null
          max_age_preference: number | null
          max_distance_km: number | null
          min_age_preference: number | null
          occupation: string | null
          profile_boost_active_until: string | null
          relationship_intent: string[] | null
          relationship_status: string | null
          subscription_expires_at: string | null
          subscription_tier:
            | Database["public"]["Enums"]["subscription_tier"]
            | null
          swipes_reset_at: string | null
          updated_at: string
          user_id: string
          verification_status:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        ComputedFields: never
        Insert: {
          age_flagged?: boolean | null
          bio?: string | null
          created_at?: string
          daily_super_likes_remaining?: number | null
          daily_swipes_remaining?: number | null
          date_of_birth: string
          display_name: string
          education?: string | null
          estimated_age?: number | null
          gender: Database["public"]["Enums"]["gender_type"]
          gender_preference?:
            | Database["public"]["Enums"]["gender_type"][]
            | null
          height_cm?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_active_at?: string | null
          lifestyle?: Json | null
          location_city?: string | null
          location_lat?: number | null
          location_lng?: number | null
          looking_for?: Database["public"]["Enums"]["looking_for_type"][] | null
          max_age_preference?: number | null
          max_distance_km?: number | null
          min_age_preference?: number | null
          occupation?: string | null
          profile_boost_active_until?: string | null
          relationship_intent?: string[] | null
          relationship_status?: string | null
          subscription_expires_at?: string | null
          subscription_tier?:
            | Database["public"]["Enums"]["subscription_tier"]
            | null
          swipes_reset_at?: string | null
          updated_at?: string
          user_id: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Update: {
          age_flagged?: boolean | null
          bio?: string | null
          created_at?: string
          daily_super_likes_remaining?: number | null
          daily_swipes_remaining?: number | null
          date_of_birth?: string
          display_name?: string
          education?: string | null
          estimated_age?: number | null
          gender?: Database["public"]["Enums"]["gender_type"]
          gender_preference?:
            | Database["public"]["Enums"]["gender_type"][]
            | null
          height_cm?: number | null
          id?: string
          is_active?: boolean | null
          is_verified?: boolean | null
          last_active_at?: string | null
          lifestyle?: Json | null
          location_city?: string | null
          location_lat?: number | null
          location_lng?: number | null
          looking_for?: Database["public"]["Enums"]["looking_for_type"][] | null
          max_age_preference?: number | null
          max_distance_km?: number | null
          min_age_preference?: number | null
          occupation?: string | null
          profile_boost_active_until?: string | null
          relationship_intent?: string[] | null
          relationship_status?: string | null
          subscription_expires_at?: string | null
          subscription_tier?:
            | Database["public"]["Enums"]["subscription_tier"]
            | null
          swipes_reset_at?: string | null
          updated_at?: string
          user_id?: string
          verification_status?:
            | Database["public"]["Enums"]["verification_status"]
            | null
        }
        Relationships: []
      }
      rate_limits: {
        Row: {
          action_count: number
          action_type: string
          created_at: string
          id: string
          user_id: string | null
          window_start: string
        }
        ComputedFields: never
        Insert: {
          action_count?: number
          action_type: string
          created_at?: string
          id?: string
          user_id?: string | null
          window_start?: string
        }
        Update: {
          action_count?: number
          action_type?: string
          created_at?: string
          id?: string
          user_id?: string | null
          window_start?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          coins_earned: number | null
          completed_at: string | null
          created_at: string | null
          id: string
          referral_code: string
          referred_user_id: string | null
          referrer_id: string
          status: string | null
        }
        ComputedFields: never
        Insert: {
          coins_earned?: number | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code: string
          referred_user_id?: string | null
          referrer_id: string
          status?: string | null
        }
        Update: {
          coins_earned?: number | null
          completed_at?: string | null
          created_at?: string | null
          id?: string
          referral_code?: string
          referred_user_id?: string | null
          referrer_id?: string
          status?: string | null
        }
        Relationships: []
      }
      shared_locations: {
        Row: {
          created_at: string | null
          expires_at: string | null
          id: string
          is_live: boolean | null
          latitude: number
          longitude: number
          match_id: string | null
          recipient_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_live?: boolean | null
          latitude: number
          longitude: number
          match_id?: string | null
          recipient_id: string
          sender_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          id?: string
          is_live?: boolean | null
          latitude?: number
          longitude?: number
          match_id?: string | null
          recipient_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shared_locations_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "matches"
            referencedColumns: ["id"]
          },
        ]
      }
      status_views: {
        Row: {
          id: string
          status_id: string
          viewed_at: string | null
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          status_id: string
          viewed_at?: string | null
          viewer_id: string
        }
        Update: {
          id?: string
          status_id?: string
          viewed_at?: string | null
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "status_views_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "user_statuses"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_gifts: {
        Row: {
          created_at: string | null
          credit_value: number
          gift_type: string
          id: string
          message: string | null
          sender_id: string
          stream_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          credit_value: number
          gift_type: string
          id?: string
          message?: string | null
          sender_id: string
          stream_id: string
        }
        Update: {
          created_at?: string | null
          credit_value?: number
          gift_type?: string
          id?: string
          message?: string | null
          sender_id?: string
          stream_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_gifts_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      stream_viewers: {
        Row: {
          id: string
          joined_at: string | null
          left_at: string | null
          stream_id: string
          viewer_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          joined_at?: string | null
          left_at?: string | null
          stream_id: string
          viewer_id: string
        }
        Update: {
          id?: string
          joined_at?: string | null
          left_at?: string | null
          stream_id?: string
          viewer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stream_viewers_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "live_streams"
            referencedColumns: ["id"]
          },
        ]
      }
      swipes: {
        Row: {
          action: Database["public"]["Enums"]["swipe_action"]
          created_at: string
          id: string
          swiped_id: string
          swiper_id: string
        }
        ComputedFields: never
        Insert: {
          action: Database["public"]["Enums"]["swipe_action"]
          created_at?: string
          id?: string
          swiped_id: string
          swiper_id: string
        }
        Update: {
          action?: Database["public"]["Enums"]["swipe_action"]
          created_at?: string
          id?: string
          swiped_id?: string
          swiper_id?: string
        }
        Relationships: []
      }
      top_picks: {
        Row: {
          created_at: string | null
          id: string
          is_viewed: boolean | null
          pick_date: string | null
          picked_user_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_viewed?: boolean | null
          pick_date?: string | null
          picked_user_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_viewed?: boolean | null
          pick_date?: string | null
          picked_user_id?: string
          user_id?: string
        }
        Relationships: []
      }
      user_interests: {
        Row: {
          created_at: string
          id: string
          interest_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          interest_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          interest_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_interests_interest_id_fkey"
            columns: ["interest_id"]
            isOneToOne: false
            referencedRelation: "interests"
            referencedColumns: ["id"]
          },
        ]
      }
      user_photos: {
        Row: {
          created_at: string
          display_order: number | null
          id: string
          is_primary: boolean | null
          is_verified: boolean | null
          photo_url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          photo_url: string
          user_id: string
        }
        Update: {
          created_at?: string
          display_order?: number | null
          id?: string
          is_primary?: boolean | null
          is_verified?: boolean | null
          photo_url?: string
          user_id?: string
        }
        Relationships: []
      }
      user_reports: {
        Row: {
          created_at: string
          description: string | null
          id: string
          reason: string
          reported_user_id: string
          reporter_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["report_status"] | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          reason: string
          reported_user_id: string
          reporter_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["report_status"] | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          reason?: string
          reported_user_id?: string
          reporter_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["report_status"] | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_statuses: {
        Row: {
          background_color: string | null
          content_type: string
          content_url: string | null
          created_at: string | null
          expires_at: string | null
          id: string
          text_content: string | null
          user_id: string
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          background_color?: string | null
          content_type: string
          content_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          text_content?: string | null
          user_id: string
          view_count?: number | null
        }
        Update: {
          background_color?: string | null
          content_type?: string
          content_url?: string | null
          created_at?: string | null
          expires_at?: string | null
          id?: string
          text_content?: string | null
          user_id?: string
          view_count?: number | null
        }
        Relationships: []
      }
      verification_requests: {
        Row: {
          created_at: string
          id: string
          id_document_url: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          selfie_url: string | null
          status: Database["public"]["Enums"]["verification_status"] | null
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          id_document_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          user_id: string
          video_url?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          id_document_url?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          selfie_url?: string | null
          status?: Database["public"]["Enums"]["verification_status"] | null
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      virtual_gifts: {
        Row: {
          created_at: string
          gift_type: string
          id: string
          message: string | null
          receiver_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gift_type: string
          id?: string
          message?: string | null
          receiver_id: string
          sender_id: string
        }
        Update: {
          created_at?: string
          gift_type?: string
          id?: string
          message?: string | null
          receiver_id?: string
          sender_id?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          amount_cents: number
          created_at: string | null
          currency: string | null
          id: string
          payment_details: Json | null
          payment_method: string
          processed_at: string | null
          status: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string | null
          currency?: string | null
          id?: string
          payment_details?: Json | null
          payment_method: string
          processed_at?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string | null
          currency?: string | null
          id?: string
          payment_details?: Json | null
          payment_method?: string
          processed_at?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_credits: {
        Args: {
          _amount: number
          _description?: string
          _reference_id?: string
          _type: string
          _user_id: string
        }
        Returns: number
      }
      check_age_18_plus: { Args: { birth_date: string }; Returns: boolean }
      decrement_viewer_count: {
        Args: { stream_uuid: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_viewer_count: {
        Args: { stream_uuid: string }
        Returns: undefined
      }
      is_group_member: {
        Args: { _group_id: string; _user_id: string }
        Returns: boolean
      }
      reset_daily_swipes: { Args: { _user_id: string }; Returns: undefined }
      spend_credits: {
        Args: {
          _amount: number
          _description: string
          _reference_id?: string
          _user_id: string
        }
        Returns: boolean
      }
      use_swipe: {
        Args: { _is_super_like?: boolean; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
      gender_type: "male" | "female" | "non_binary" | "other"
      looking_for_type: "relationship" | "casual" | "friendship" | "networking"
      report_status: "pending" | "reviewed" | "resolved" | "dismissed"
      subscription_tier: "free" | "gold" | "platinum"
      swipe_action: "like" | "pass" | "super_like"
      verification_status: "pending" | "verified" | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
      gender_type: ["male", "female", "non_binary", "other"],
      looking_for_type: ["relationship", "casual", "friendship", "networking"],
      report_status: ["pending", "reviewed", "resolved", "dismissed"],
      subscription_tier: ["free", "gold", "platinum"],
      swipe_action: ["like", "pass", "super_like"],
      verification_status: ["pending", "verified", "rejected"],
    },
  },
} as const
