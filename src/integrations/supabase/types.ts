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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      conflict_analyses: {
        Row: {
          confidence_score: number
          conflict_categories: string[]
          constitutional_analysis: NonNullable<Json>
          constitutional_articles: string[]
          created_at: string
          dominant_doctrine: string
          executive_summary: string
          findings: NonNullable<Json>
          id: string
          is_public_sample: boolean
          is_saved_report: boolean
          owner_session_id: string | null
          prevailing_authority: string
          review_status: string
          sector: string
          severity: string
          source_a_jurisdiction: string
          source_a_text: string
          source_a_title: string
          source_a_type: string
          source_b_jurisdiction: string
          source_b_text: string
          source_b_title: string
          source_b_type: string
          state_name: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          confidence_score?: number
          conflict_categories?: string[]
          constitutional_analysis?: NonNullable<Json>
          constitutional_articles?: string[]
          created_at?: string
          dominant_doctrine: string
          executive_summary: string
          findings?: NonNullable<Json>
          id?: string
          is_public_sample?: boolean
          is_saved_report?: boolean
          owner_session_id?: string | null
          prevailing_authority: string
          review_status?: string
          sector: string
          severity: string
          source_a_jurisdiction: string
          source_a_text: string
          source_a_title: string
          source_a_type: string
          source_b_jurisdiction: string
          source_b_text: string
          source_b_title: string
          source_b_type: string
          state_name?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          confidence_score?: number
          conflict_categories?: string[]
          constitutional_analysis?: NonNullable<Json>
          constitutional_articles?: string[]
          created_at?: string
          dominant_doctrine?: string
          executive_summary?: string
          findings?: NonNullable<Json>
          id?: string
          is_public_sample?: boolean
          is_saved_report?: boolean
          owner_session_id?: string | null
          prevailing_authority?: string
          review_status?: string
          sector?: string
          severity?: string
          source_a_jurisdiction?: string
          source_a_text?: string
          source_a_title?: string
          source_a_type?: string
          source_b_jurisdiction?: string
          source_b_text?: string
          source_b_title?: string
          source_b_type?: string
          state_name?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      constitutional_evaluations: {
        Row: {
          analysis_summary: string
          central_subject: string
          created_at: string
          determined_list: string
          doctrines_applied: NonNullable<Json>
          id: string
          is_public_sample: boolean
          owner_session_id: string | null
          precedents_cited: NonNullable<Json>
          presidential_assent: boolean
          prevailing_law: string
          query_title: string
          repugnancy_detected: boolean
          state_subject: string
        }
        ComputedFields: never
        Insert: {
          analysis_summary: string
          central_subject: string
          created_at?: string
          determined_list: string
          doctrines_applied?: NonNullable<Json>
          id?: string
          is_public_sample?: boolean
          owner_session_id?: string | null
          precedents_cited?: NonNullable<Json>
          presidential_assent?: boolean
          prevailing_law: string
          query_title: string
          repugnancy_detected?: boolean
          state_subject: string
        }
        Update: {
          analysis_summary?: string
          central_subject?: string
          created_at?: string
          determined_list?: string
          doctrines_applied?: NonNullable<Json>
          id?: string
          is_public_sample?: boolean
          owner_session_id?: string | null
          precedents_cited?: NonNullable<Json>
          presidential_assent?: boolean
          prevailing_law?: string
          query_title?: string
          repugnancy_detected?: boolean
          state_subject?: string
        }
        Relationships: []
      }
      constitutional_provisions: {
        Row: {
          article_number: string
          category: string
          conflict_resolution_rule: string
          constitutional_text: string
          created_at: string
          id: string
          key_doctrines: string[]
          landmark_cases: NonNullable<Json>
          plain_interpretation: string
          title: string
        }
        ComputedFields: never
        Insert: {
          article_number: string
          category: string
          conflict_resolution_rule: string
          constitutional_text: string
          created_at?: string
          id?: string
          key_doctrines?: string[]
          landmark_cases?: NonNullable<Json>
          plain_interpretation: string
          title: string
        }
        Update: {
          article_number?: string
          category?: string
          conflict_resolution_rule?: string
          constitutional_text?: string
          created_at?: string
          id?: string
          key_doctrines?: string[]
          landmark_cases?: NonNullable<Json>
          plain_interpretation?: string
          title?: string
        }
        Relationships: []
      }
      legislation: {
        Row: {
          commencement_date: string | null
          commencement_note: string | null
          created_at: string
          effective_date: string
          enacted_year: number
          full_text: string
          gazette_reference: string | null
          id: string
          instrument_type: string
          is_verified_source: boolean
          jurisdiction_level: string
          published_date: string | null
          schedule_entry: string
          section_number: string
          sector: string
          seventh_schedule_list: string
          short_code: string
          source_sha256: string | null
          source_url: string | null
          source_verified_at: string | null
          state_name: string | null
          status: string
          summary: string
          text_scope: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          commencement_date?: string | null
          commencement_note?: string | null
          created_at?: string
          effective_date: string
          enacted_year: number
          full_text: string
          gazette_reference?: string | null
          id?: string
          instrument_type: string
          is_verified_source?: boolean
          jurisdiction_level: string
          published_date?: string | null
          schedule_entry: string
          section_number: string
          sector: string
          seventh_schedule_list: string
          short_code: string
          source_sha256?: string | null
          source_url?: string | null
          source_verified_at?: string | null
          state_name?: string | null
          status?: string
          summary: string
          text_scope?: string | null
          title: string
        }
        Update: {
          commencement_date?: string | null
          commencement_note?: string | null
          created_at?: string
          effective_date?: string
          enacted_year?: number
          full_text?: string
          gazette_reference?: string | null
          id?: string
          instrument_type?: string
          is_verified_source?: boolean
          jurisdiction_level?: string
          published_date?: string | null
          schedule_entry?: string
          section_number?: string
          sector?: string
          seventh_schedule_list?: string
          short_code?: string
          source_sha256?: string | null
          source_url?: string | null
          source_verified_at?: string | null
          state_name?: string | null
          status?: string
          summary?: string
          text_scope?: string | null
          title?: string
        }
        Relationships: []
      }
      regulatory_updates: {
        Row: {
          authority: string
          conflict_risk: boolean
          created_at: string
          gazette_reference: string | null
          id: string
          impact_level: string
          is_verified_source: boolean
          jurisdiction_level: string
          published_date: string
          sector: string
          source_url: string | null
          state_name: string | null
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          authority: string
          conflict_risk?: boolean
          created_at?: string
          gazette_reference?: string | null
          id?: string
          impact_level: string
          is_verified_source?: boolean
          jurisdiction_level: string
          published_date: string
          sector: string
          source_url?: string | null
          state_name?: string | null
          summary: string
          title: string
        }
        Update: {
          authority?: string
          conflict_risk?: boolean
          created_at?: string
          gazette_reference?: string | null
          id?: string
          impact_level?: string
          is_verified_source?: boolean
          jurisdiction_level?: string
          published_date?: string
          sector?: string
          source_url?: string | null
          state_name?: string | null
          summary?: string
          title?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
