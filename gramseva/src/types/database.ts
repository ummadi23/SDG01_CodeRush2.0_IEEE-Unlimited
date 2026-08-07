/**
 * Auto-generated TypeScript types for Supabase database
 * Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'resident' | 'officer' | 'department_worker' | 'dispatcher' | 'admin';
          full_name: string | null;
          phone: string | null;
          language: string;
          department_id: string | null;
          ward_ids: string[] | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role: 'resident' | 'officer' | 'department_worker' | 'dispatcher' | 'admin';
          full_name?: string | null;
          phone?: string | null;
          language?: string;
          department_id?: string | null;
          ward_ids?: string[] | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: 'resident' | 'officer' | 'department_worker' | 'dispatcher' | 'admin';
          full_name?: string | null;
          phone?: string | null;
          language?: string;
          department_id?: string | null;
          ward_ids?: string[] | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      departments: {
        Row: {
          id: string;
          name: string;
          name_hi: string | null;
          name_te: string | null;
          category_ids: string[];
          sla_hours: number;
          contact_email: string | null;
          contact_phone: string | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          name_hi?: string | null;
          name_te?: string | null;
          category_ids?: string[];
          sla_hours?: number;
          contact_email?: string | null;
          contact_phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          name_hi?: string | null;
          name_te?: string | null;
          category_ids?: string[];
          sla_hours?: number;
          contact_email?: string | null;
          contact_phone?: string | null;
          is_active?: boolean;
          created_at?: string;
        };
      };
      wards: {
        Row: {
          id: string;
          ward_number: string;
          ward_name: string;
          ward_name_hi: string | null;
          ward_name_te: string | null;
          boundary: any | null;
          population: number | null;
          area_sqkm: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          ward_number: string;
          ward_name: string;
          ward_name_hi?: string | null;
          ward_name_te?: string | null;
          boundary?: any | null;
          population?: number | null;
          area_sqkm?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          ward_number?: string;
          ward_name?: string;
          ward_name_hi?: string | null;
          ward_name_te?: string | null;
          boundary?: any | null;
          population?: number | null;
          area_sqkm?: number | null;
          created_at?: string;
        };
      };
      complaints: {
        Row: {
          id: string;
          ticket_number: string;
          resident_id: string | null;
          resident_name: string | null;
          resident_phone: string | null;
          is_anonymous: boolean;
          description: string;
          description_language: string;
          category: string;
          subcategory: string | null;
          priority: 'low' | 'medium' | 'high' | 'critical';
          location_lat: number | null;
          location_lng: number | null;
          location_address: string | null;
          ward_id: string | null;
          photo_urls: string[];
          audio_url: string | null;
          status:
            | 'submitted'
            | 'triaged'
            | 'assigned'
            | 'in_progress'
            | 'resolved'
            | 'closed'
            | 'escalated'
            | 'rejected';
          assigned_to: string | null;
          department_id: string | null;
          ai_category: string | null;
          ai_priority: string | null;
          ai_confidence: number | null;
          ai_suggested_department: string | null;
          human_override: boolean;
          override_reason: string | null;
          sla_hours: number | null;
          sla_deadline: string | null;
          sla_breached: boolean;
          resolution_time_hours: number | null;
          resolved_at: string | null;
          resolution_notes: string | null;
          resolution_photos: string[];
          resident_verified: boolean | null;
          resident_verification_photo: string | null;
          resident_verification_note: string | null;
          verified_at: string | null;
          channel: 'app' | 'whatsapp' | 'sms' | 'web';
          source_ip: string | null;
          device_info: string | null;
          accessibility_needs: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          ticket_number?: string;
          resident_id?: string | null;
          resident_name?: string | null;
          resident_phone?: string | null;
          is_anonymous?: boolean;
          description: string;
          description_language?: string;
          category: string;
          subcategory?: string | null;
          priority: 'low' | 'medium' | 'high' | 'critical';
          location_lat?: number | null;
          location_lng?: number | null;
          location_address?: string | null;
          ward_id?: string | null;
          photo_urls?: string[];
          audio_url?: string | null;
          status?:
            | 'submitted'
            | 'triaged'
            | 'assigned'
            | 'in_progress'
            | 'resolved'
            | 'closed'
            | 'escalated'
            | 'rejected';
          assigned_to?: string | null;
          department_id?: string | null;
          ai_category?: string | null;
          ai_priority?: string | null;
          ai_confidence?: number | null;
          ai_suggested_department?: string | null;
          human_override?: boolean;
          override_reason?: string | null;
          sla_hours?: number | null;
          sla_deadline?: string | null;
          sla_breached?: boolean;
          resolution_time_hours?: number | null;
          resolved_at?: string | null;
          resolution_notes?: string | null;
          resolution_photos?: string[];
          resident_verified?: boolean | null;
          resident_verification_photo?: string | null;
          resident_verification_note?: string | null;
          verified_at?: string | null;
          channel?: 'app' | 'whatsapp' | 'sms' | 'web';
          source_ip?: string | null;
          device_info?: string | null;
          accessibility_needs?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          ticket_number?: string;
          resident_id?: string | null;
          resident_name?: string | null;
          resident_phone?: string | null;
          is_anonymous?: boolean;
          description?: string;
          description_language?: string;
          category?: string;
          subcategory?: string | null;
          priority?: 'low' | 'medium' | 'high' | 'critical';
          location_lat?: number | null;
          location_lng?: number | null;
          location_address?: string | null;
          ward_id?: string | null;
          photo_urls?: string[];
          audio_url?: string | null;
          status?:
            | 'submitted'
            | 'triaged'
            | 'assigned'
            | 'in_progress'
            | 'resolved'
            | 'closed'
            | 'escalated'
            | 'rejected';
          assigned_to?: string | null;
          department_id?: string | null;
          ai_category?: string | null;
          ai_priority?: string | null;
          ai_confidence?: number | null;
          ai_suggested_department?: string | null;
          human_override?: boolean;
          override_reason?: string | null;
          sla_hours?: number | null;
          sla_deadline?: string | null;
          sla_breached?: boolean;
          resolution_time_hours?: number | null;
          resolved_at?: string | null;
          resolution_notes?: string | null;
          resolution_photos?: string[];
          resident_verified?: boolean | null;
          resident_verification_photo?: string | null;
          resident_verification_note?: string | null;
          verified_at?: string | null;
          channel?: 'app' | 'whatsapp' | 'sms' | 'web';
          source_ip?: string | null;
          device_info?: string | null;
          accessibility_needs?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      complaint_history: {
        Row: {
          id: string;
          complaint_id: string;
          actor_id: string | null;
          actor_role: string | null;
          action: string;
          old_value: string | null;
          new_value: string | null;
          notes: string | null;
          photos: string[];
          location_lat: number | null;
          location_lng: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          complaint_id: string;
          actor_id?: string | null;
          actor_role?: string | null;
          action: string;
          old_value?: string | null;
          new_value?: string | null;
          notes?: string | null;
          photos?: string[];
          location_lat?: number | null;
          location_lng?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          complaint_id?: string;
          actor_id?: string | null;
          actor_role?: string | null;
          action?: string;
          old_value?: string | null;
          new_value?: string | null;
          notes?: string | null;
          photos?: string[];
          location_lat?: number | null;
          location_lng?: number | null;
          created_at?: string;
        };
      };
      complaint_clusters: {
        Row: {
          id: string;
          master_complaint_id: string;
          member_complaint_ids: string[];
          similarity_score: number | null;
          cluster_reason: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          master_complaint_id: string;
          member_complaint_ids: string[];
          similarity_score?: number | null;
          cluster_reason?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          master_complaint_id?: string;
          member_complaint_ids?: string[];
          similarity_score?: number | null;
          cluster_reason?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
      };
      notifications: {
        Row: {
          id: string;
          complaint_id: string | null;
          recipient_id: string | null;
          recipient_phone: string | null;
          channel: 'whatsapp' | 'sms' | 'email' | 'push';
          template: string;
          message: string;
          status: 'pending' | 'sent' | 'delivered' | 'failed';
          sent_at: string | null;
          delivered_at: string | null;
          error_message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          complaint_id?: string | null;
          recipient_id?: string | null;
          recipient_phone?: string | null;
          channel: 'whatsapp' | 'sms' | 'email' | 'push';
          template: string;
          message: string;
          status?: 'pending' | 'sent' | 'delivered' | 'failed';
          sent_at?: string | null;
          delivered_at?: string | null;
          error_message?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          complaint_id?: string | null;
          recipient_id?: string | null;
          recipient_phone?: string | null;
          channel?: 'whatsapp' | 'sms' | 'email' | 'push';
          template?: string;
          message?: string;
          status?: 'pending' | 'sent' | 'delivered' | 'failed';
          sent_at?: string | null;
          delivered_at?: string | null;
          error_message?: string | null;
          created_at?: string;
        };
      };
      system_config: {
        Row: {
          key: string;
          value: Json;
          description: string | null;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          key: string;
          value: Json;
          description?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          description?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_dashboard_stats: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_complaints: number;
          pending: number;
          in_progress: number;
          resolved: number;
          avg_resolution_time: number;
          sla_compliance_rate: number;
        };
      };
      get_department_performance: {
        Args: Record<PropertyKey, never>;
        Returns: {
          department_id: string;
          department_name: string;
          total_complaints: number;
          resolved: number;
          avg_resolution_time: number;
          sla_breaches: number;
        }[];
      };
      get_ward_by_location: {
        Args: {
          lat: number;
          lng: number;
        };
        Returns: {
          id: string;
          ward_number: string;
          ward_name: string;
        };
      };
    };
    Enums: {
      [_ in never]: never;
    };
  };
}
