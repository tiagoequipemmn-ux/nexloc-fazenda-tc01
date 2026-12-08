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
      atividades: {
        Row: {
          area: string
          autor: string
          created_at: string
          id: string
          mensagem: string
        }
        ComputedFields: never
        Insert: {
          area?: string
          autor?: string
          created_at?: string
          id?: string
          mensagem: string
        }
        Update: {
          area?: string
          autor?: string
          created_at?: string
          id?: string
          mensagem?: string
        }
        Relationships: []
      }
      checklists: {
        Row: {
          autor: string
          created_at: string
          data: string
          id: string
          itens: NonNullable<Json>
          maquina_id: string
          observacoes: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          id?: string
          itens?: NonNullable<Json>
          maquina_id: string
          observacoes?: string
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          id?: string
          itens?: NonNullable<Json>
          maquina_id?: string
          observacoes?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklists_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      custos: {
        Row: {
          autor: string
          categoria: string
          created_at: string
          data: string
          descricao: string
          id: string
          maquina_id: string | null
          preco_unitario: number
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          autor?: string
          categoria?: string
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          maquina_id?: string | null
          preco_unitario?: number
          quantidade?: number
        }
        Update: {
          autor?: string
          categoria?: string
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          maquina_id?: string | null
          preco_unitario?: number
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "custos_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      equipe_acesso: {
        Row: {
          email: string
          id: boolean
          senha_hash: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: boolean
          senha_hash?: string | null
        }
        Update: {
          email?: string
          id?: boolean
          senha_hash?: string | null
        }
        Relationships: []
      }
      equipe_sessoes: {
        Row: {
          aviso: string
          expira: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          aviso: string
          expira: string
          token_hash: string
        }
        Update: {
          aviso?: string
          expira?: string
          token_hash?: string
        }
        Relationships: []
      }
      fazenda_lancamentos: {
        Row: {
          autor: string
          created_at: string
          data: string
          descricao: string
          id: string
          lote_id: string | null
          pago: boolean
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          lote_id?: string | null
          pago?: boolean
          tipo?: string
          valor?: number
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          descricao?: string
          id?: string
          lote_id?: string | null
          pago?: boolean
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "fazenda_lancamentos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      gado_eventos: {
        Row: {
          autor: string
          created_at: string
          data: string
          grupo_destino_id: string | null
          grupo_id: string
          id: string
          observacao: string
          peso_medio: number | null
          quantidade: number
          tipo: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          grupo_destino_id?: string | null
          grupo_id: string
          id?: string
          observacao?: string
          peso_medio?: number | null
          quantidade?: number
          tipo: string
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          grupo_destino_id?: string | null
          grupo_id?: string
          id?: string
          observacao?: string
          peso_medio?: number | null
          quantidade?: number
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "gado_eventos_grupo_destino_id_fkey"
            columns: ["grupo_destino_id"]
            isOneToOne: false
            referencedRelation: "gado_grupos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gado_eventos_grupo_id_fkey"
            columns: ["grupo_id"]
            isOneToOne: false
            referencedRelation: "gado_grupos"
            referencedColumns: ["id"]
          },
        ]
      }
      gado_grupos: {
        Row: {
          autor: string
          created_at: string
          id: string
          lote_id: string | null
          nome: string
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          id?: string
          lote_id?: string | null
          nome: string
          quantidade?: number
        }
        Update: {
          autor?: string
          created_at?: string
          id?: string
          lote_id?: string | null
          nome?: string
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "gado_grupos_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "lotes"
            referencedColumns: ["id"]
          },
        ]
      }
      implementos: {
        Row: {
          autor: string
          created_at: string
          foto_url: string | null
          id: string
          nome: string
          nota_url: string | null
          observacoes: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          foto_url?: string | null
          id?: string
          nome: string
          nota_url?: string | null
          observacoes?: string
        }
        Update: {
          autor?: string
          created_at?: string
          foto_url?: string | null
          id?: string
          nome?: string
          nota_url?: string | null
          observacoes?: string
        }
        Relationships: []
      }
      leituras_horimetro: {
        Row: {
          autor: string
          created_at: string
          data: string
          horas: number
          id: string
          maquina_id: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          horas: number
          id?: string
          maquina_id: string
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          horas?: number
          id?: string
          maquina_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leituras_horimetro_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
      lotes: {
        Row: {
          autor: string
          capim: string
          created_at: string
          hectares: number
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          capim?: string
          created_at?: string
          hectares?: number
          id?: string
          nome: string
        }
        Update: {
          autor?: string
          capim?: string
          created_at?: string
          hectares?: number
          id?: string
          nome?: string
        }
        Relationships: []
      }
      maquinas: {
        Row: {
          ano: number | null
          autor: string
          codigo: string
          created_at: string
          foto_url: string | null
          horimetro: number
          horimetro_data: string | null
          id: string
          marca_modelo: string
          nome: string
          observacoes: string
          serial: string
        }
        ComputedFields: never
        Insert: {
          ano?: number | null
          autor?: string
          codigo: string
          created_at?: string
          foto_url?: string | null
          horimetro?: number
          horimetro_data?: string | null
          id?: string
          marca_modelo?: string
          nome?: string
          observacoes?: string
          serial?: string
        }
        Update: {
          ano?: number | null
          autor?: string
          codigo?: string
          created_at?: string
          foto_url?: string | null
          horimetro?: number
          horimetro_data?: string | null
          id?: string
          marca_modelo?: string
          nome?: string
          observacoes?: string
          serial?: string
        }
        Relationships: []
      }
      servicos_maquina: {
        Row: {
          autor: string
          created_at: string
          data: string
          descricao: string
          horimetro: number | null
          id: string
          maquina_id: string
          sistema_id: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          data?: string
          descricao?: string
          horimetro?: number | null
          id?: string
          maquina_id: string
          sistema_id?: string | null
          valor?: number
        }
        Update: {
          autor?: string
          created_at?: string
          data?: string
          descricao?: string
          horimetro?: number | null
          id?: string
          maquina_id?: string
          sistema_id?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "servicos_maquina_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "servicos_maquina_sistema_id_fkey"
            columns: ["sistema_id"]
            isOneToOne: false
            referencedRelation: "sistemas_manutencao"
            referencedColumns: ["id"]
          },
        ]
      }
      sistemas_manutencao: {
        Row: {
          autor: string
          created_at: string
          id: string
          intervalo_horas: number
          maquina_id: string
          nome: string
          ultima_troca_data: string | null
          ultima_troca_h: number | null
        }
        ComputedFields: never
        Insert: {
          autor?: string
          created_at?: string
          id?: string
          intervalo_horas?: number
          maquina_id: string
          nome: string
          ultima_troca_data?: string | null
          ultima_troca_h?: number | null
        }
        Update: {
          autor?: string
          created_at?: string
          id?: string
          intervalo_horas?: number
          maquina_id?: string
          nome?: string
          ultima_troca_data?: string | null
          ultima_troca_h?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sistemas_manutencao_maquina_id_fkey"
            columns: ["maquina_id"]
            isOneToOne: false
            referencedRelation: "maquinas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      equipe_definir_senha: {
        Args: { primeira: boolean; senha: string }
        Returns: boolean
      }
      equipe_entrar: { Args: { senha: string }; Returns: string }
      equipe_estado: { Args: Record<PropertyKey, never>; Returns: Json }
      equipe_pode_ouvir: { Args: { topico: string }; Returns: boolean }
      equipe_sair: { Args: Record<PropertyKey, never>; Returns: undefined }
      equipe_tem_acesso: { Args: Record<PropertyKey, never>; Returns: boolean }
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
