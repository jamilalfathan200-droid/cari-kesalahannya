export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      ai_reports: {
        Row: {
          created_at: string
          excerpt: string | null
          id: string
          note: string | null
          ref_id: string
          ref_table: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          excerpt?: string | null
          id?: string
          note?: string | null
          ref_id: string
          ref_table: string
          user_id: string
        }
        Update: {
          created_at?: string
          excerpt?: string | null
          id?: string
          note?: string | null
          ref_id?: string
          ref_table?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'ai_reports_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      ai_usage: {
        Row: {
          created_at: string
          function_name: string
          id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          function_name: string
          id?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          function_name?: string
          id?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'ai_usage_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      attempts: {
        Row: {
          chapter_id: string | null
          created_at: string
          final_correct: boolean | null
          fix_correct: boolean
          found_mistake: boolean
          id: string
          item_id: string | null
          mistake_type_id: string | null
          photo_session_id: string | null
          source: string
          stepping_stone_set_id: string | null
          subject_id: string
          user_id: string
          wrong_taps: number
        }
        ComputedFields: never
        Insert: {
          chapter_id?: string | null
          created_at?: string
          final_correct?: boolean | null
          fix_correct: boolean
          found_mistake: boolean
          id?: string
          item_id?: string | null
          mistake_type_id?: string | null
          photo_session_id?: string | null
          source: string
          stepping_stone_set_id?: string | null
          subject_id: string
          user_id: string
          wrong_taps?: number
        }
        Update: {
          chapter_id?: string | null
          created_at?: string
          final_correct?: boolean | null
          fix_correct?: boolean
          found_mistake?: boolean
          id?: string
          item_id?: string | null
          mistake_type_id?: string | null
          photo_session_id?: string | null
          source?: string
          stepping_stone_set_id?: string | null
          subject_id?: string
          user_id?: string
          wrong_taps?: number
        }
        Relationships: [
          {
            foreignKeyName: 'attempts_chapter_id_fkey'
            columns: ['chapter_id']
            isOneToOne: false
            referencedRelation: 'chapter_stats'
            referencedColumns: ['chapter_id']
          },
          {
            foreignKeyName: 'attempts_chapter_id_fkey'
            columns: ['chapter_id']
            isOneToOne: false
            referencedRelation: 'chapters'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_mistake_type_id_fkey'
            columns: ['mistake_type_id']
            isOneToOne: false
            referencedRelation: 'mistake_types'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_photo_session_id_fkey'
            columns: ['photo_session_id']
            isOneToOne: false
            referencedRelation: 'photo_sessions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_stepping_stone_set_id_fkey'
            columns: ['stepping_stone_set_id']
            isOneToOne: false
            referencedRelation: 'stepping_stone_sets'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      chapters: {
        Row: {
          grade: number
          id: string
          level: string
          sort_order: number
          subject_id: string
          title: string
        }
        ComputedFields: never
        Insert: {
          grade: number
          id?: string
          level: string
          sort_order: number
          subject_id: string
          title: string
        }
        Update: {
          grade?: number
          id?: string
          level?: string
          sort_order?: number
          subject_id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: 'chapters_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
        ]
      }
      items: {
        Row: {
          accepted_answers: string[]
          chapter_id: string
          check_method: string
          correct_order: number[] | null
          correct_segment: string | null
          created_at: string
          created_by: string
          difficulty: number
          explanation: string
          final_answer: string | null
          fix_options: Json | null
          hint_1: string
          hint_2: string
          id: string
          item_type: string
          mistake_type_id: string
          prompt: string
          reviewed_at: string | null
          reviewed_by: string | null
          segments: NonNullable<Json>
          status: string
          updated_at: string
          wrong_index: number | null
        }
        ComputedFields: never
        Insert: {
          accepted_answers?: string[]
          chapter_id: string
          check_method: string
          correct_order?: number[] | null
          correct_segment?: string | null
          created_at?: string
          created_by: string
          difficulty: number
          explanation: string
          final_answer?: string | null
          fix_options?: Json | null
          hint_1: string
          hint_2: string
          id?: string
          item_type: string
          mistake_type_id: string
          prompt: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          segments: NonNullable<Json>
          status?: string
          updated_at?: string
          wrong_index?: number | null
        }
        Update: {
          accepted_answers?: string[]
          chapter_id?: string
          check_method?: string
          correct_order?: number[] | null
          correct_segment?: string | null
          created_at?: string
          created_by?: string
          difficulty?: number
          explanation?: string
          final_answer?: string | null
          fix_options?: Json | null
          hint_1?: string
          hint_2?: string
          id?: string
          item_type?: string
          mistake_type_id?: string
          prompt?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          segments?: NonNullable<Json>
          status?: string
          updated_at?: string
          wrong_index?: number | null
        }
        Relationships: [
          {
            foreignKeyName: 'items_chapter_id_fkey'
            columns: ['chapter_id']
            isOneToOne: false
            referencedRelation: 'chapter_stats'
            referencedColumns: ['chapter_id']
          },
          {
            foreignKeyName: 'items_chapter_id_fkey'
            columns: ['chapter_id']
            isOneToOne: false
            referencedRelation: 'chapters'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'items_mistake_type_id_fkey'
            columns: ['mistake_type_id']
            isOneToOne: false
            referencedRelation: 'mistake_types'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'items_reviewed_by_fkey'
            columns: ['reviewed_by']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      mistake_types: {
        Row: {
          code: string
          hint_rule: string
          id: string
          label_id: string
          subject_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          hint_rule: string
          id?: string
          label_id: string
          subject_id: string
        }
        Update: {
          code?: string
          hint_rule?: string
          id?: string
          label_id?: string
          subject_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'mistake_types_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
        ]
      }
      photo_sessions: {
        Row: {
          ai_result: Json | null
          check_step_count: number
          confirmed_segments: Json | null
          created_at: string
          hint_level: number
          id: string
          image_path: string | null
          needs_review: boolean
          revealed: NonNullable<Json>
          status: string
          subject_id: string
          transcription: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_result?: Json | null
          check_step_count?: number
          confirmed_segments?: Json | null
          created_at?: string
          hint_level?: number
          id?: string
          image_path?: string | null
          needs_review?: boolean
          revealed?: NonNullable<Json>
          status?: string
          subject_id: string
          transcription?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_result?: Json | null
          check_step_count?: number
          confirmed_segments?: Json | null
          created_at?: string
          hint_level?: number
          id?: string
          image_path?: string | null
          needs_review?: boolean
          revealed?: NonNullable<Json>
          status?: string
          subject_id?: string
          transcription?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'photo_sessions_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'photo_sessions_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          consent_at: string
          created_at: string
          elective_subject_ids: string[]
          grade: number
          id: string
          level: string
          nickname: string
          parent_email: string | null
          parent_notified_at: string | null
          parent_token: string
          role: string
          study_ai_notice_at: string | null
        }
        ComputedFields: never
        Insert: {
          consent_at: string
          created_at?: string
          elective_subject_ids?: string[]
          grade: number
          id: string
          level: string
          nickname: string
          parent_email?: string | null
          parent_notified_at?: string | null
          parent_token?: string
          role?: string
          study_ai_notice_at?: string | null
        }
        Update: {
          consent_at?: string
          created_at?: string
          elective_subject_ids?: string[]
          grade?: number
          id?: string
          level?: string
          nickname?: string
          parent_email?: string | null
          parent_notified_at?: string | null
          parent_token?: string
          role?: string
          study_ai_notice_at?: string | null
        }
        Relationships: []
      }
      request_log: {
        Row: {
          created_at: string
          id: string
          key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
        }
        Relationships: []
      }
      stepping_stone_sets: {
        Row: {
          completed: boolean
          created_at: string
          current_step: number
          id: string
          photo_session_id: string | null
          source_attempt_id: string | null
          steps: NonNullable<Json>
          subject_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          current_step?: number
          id?: string
          photo_session_id?: string | null
          source_attempt_id?: string | null
          steps: NonNullable<Json>
          subject_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          current_step?: number
          id?: string
          photo_session_id?: string | null
          source_attempt_id?: string | null
          steps?: NonNullable<Json>
          subject_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'stepping_stone_sets_photo_session_id_fkey'
            columns: ['photo_session_id']
            isOneToOne: false
            referencedRelation: 'photo_sessions'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'stepping_stone_sets_source_attempt_id_fkey'
            columns: ['source_attempt_id']
            isOneToOne: false
            referencedRelation: 'attempts'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'stepping_stone_sets_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'stepping_stone_sets_user_id_fkey'
            columns: ['user_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
        ]
      }
      subjects: {
        Row: {
          color: string
          icon: string
          id: string
          is_sma_elective: boolean
          levels: string[]
          name: string
          slug: string
          smp_group: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          color: string
          icon: string
          id?: string
          is_sma_elective?: boolean
          levels: string[]
          name: string
          slug: string
          smp_group?: string | null
          sort_order?: number
        }
        Update: {
          color?: string
          icon?: string
          id?: string
          is_sma_elective?: boolean
          levels?: string[]
          name?: string
          slug?: string
          smp_group?: string | null
          sort_order?: number
        }
        Relationships: []
      }
    }
    Views: {
      chapter_stats: {
        Row: {
          approved_count: number | null
          chapter_id: string
        }
        ComputedFields: never
        Relationships: []
      }
      my_mistake_profile: {
        Row: {
          mistake_type_id: string | null
          mistakes: number | null
          subject_id: string
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: 'attempts_mistake_type_id_fkey'
            columns: ['mistake_type_id']
            isOneToOne: false
            referencedRelation: 'mistake_types'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'attempts_subject_id_fkey'
            columns: ['subject_id']
            isOneToOne: false
            referencedRelation: 'subjects'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Functions: {
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      old_photo_paths: { Args: { days: number }; Returns: string[] }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
