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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      ais_status: {
        Row: {
          connection_state: string
          coverage: string
          id: string
          last_connected_at: string | null
          last_error: string | null
          last_message_at: string | null
          messages_last_run: number
          provider: string
          updated_at: string
          vessels_tracked: number
        }
        ComputedFields: never
        Insert: {
          connection_state?: string
          coverage?: string
          id?: string
          last_connected_at?: string | null
          last_error?: string | null
          last_message_at?: string | null
          messages_last_run?: number
          provider?: string
          updated_at?: string
          vessels_tracked?: number
        }
        Update: {
          connection_state?: string
          coverage?: string
          id?: string
          last_connected_at?: string | null
          last_error?: string | null
          last_message_at?: string | null
          messages_last_run?: number
          provider?: string
          updated_at?: string
          vessels_tracked?: number
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string | null
          author_name: string | null
          body_html: string
          cover_url: string | null
          created_at: string
          excerpt: string | null
          id: string
          kind: string
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string | null
          body_html?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          body_html?: string
          cover_url?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          kind?: string
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      brochure_visits: {
        Row: {
          created_at: string
          downloaded_at: string | null
          id: string
          source_page: string
          updated_at: string
          viewed_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          downloaded_at?: string | null
          id: string
          source_page: string
          updated_at?: string
          viewed_at?: string
        }
        Update: {
          created_at?: string
          downloaded_at?: string | null
          id?: string
          source_page?: string
          updated_at?: string
          viewed_at?: string
        }
        Relationships: []
      }
      chat_conversations: {
        Row: {
          created_at: string
          customer_id: string | null
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_id?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "chat_conversations_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "chat_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      chatbot_ai_settings: {
        Row: {
          api_key: string | null
          base_url: string | null
          created_at: string
          id: string
          model: string
          provider: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          api_key?: string | null
          base_url?: string | null
          created_at?: string
          id?: string
          model?: string
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          api_key?: string | null
          base_url?: string | null
          created_at?: string
          id?: string
          model?: string
          provider?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          account_status: string
          balance: number
          company_name: string
          contact_name: string
          country: string | null
          created_at: string
          email: string | null
          id: string
          marketing_opt_in: boolean
          phone: string | null
          reminder_emails_enabled: boolean
          reminder_interval_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_status?: string
          balance?: number
          company_name: string
          contact_name: string
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          marketing_opt_in?: boolean
          phone?: string | null
          reminder_emails_enabled?: boolean
          reminder_interval_days?: number
          updated_at?: string
        }
        Update: {
          account_status?: string
          balance?: number
          company_name?: string
          contact_name?: string
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          marketing_opt_in?: boolean
          phone?: string | null
          reminder_emails_enabled?: boolean
          reminder_interval_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          amount: number | null
          created_at: string
          description: string
          id: string
          invoice_id: string
          position: number
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          amount?: never
          created_at?: string
          description: string
          id?: string
          invoice_id: string
          position?: number
          quantity?: number
          unit_price?: number
        }
        Update: {
          amount?: never
          created_at?: string
          description?: string
          id?: string
          invoice_id?: string
          position?: number
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount: number
          created_at: string
          currency: string
          customer_id: string | null
          due_date: string | null
          id: string
          invoice_number: string
          issued_on: string
          notes: string | null
          paid_at: string | null
          shipment_id: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          currency?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          invoice_number: string
          issued_on?: string
          notes?: string | null
          paid_at?: string | null
          shipment_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          customer_id?: string | null
          due_date?: string | null
          id?: string
          invoice_number?: string
          issued_on?: string
          notes?: string | null
          paid_at?: string | null
          shipment_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "invoices_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      login_codes: {
        Row: {
          attempts: number
          code_hash: string
          consumed_at: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          consumed_at?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          consumed_at?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
        }
        Relationships: []
      }
      marketing_contacts: {
        Row: {
          company: string | null
          created_at: string
          created_by: string | null
          email: string
          id: string
          name: string | null
          notes: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company?: string | null
          created_at?: string
          created_by?: string | null
          email: string
          id?: string
          name?: string | null
          notes?: string | null
          updated_at?: string
        }
        Update: {
          company?: string | null
          created_at?: string
          created_by?: string | null
          email?: string
          id?: string
          name?: string | null
          notes?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      marketing_list_members: {
        Row: {
          contact_id: string
          created_at: string
          list_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          list_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_list_members_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "marketing_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketing_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "marketing_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_lists: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      marketing_sends: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string | null
          error: string | null
          id: string
          provider: string
          provider_message_id: string | null
          status: string
          subject: string
          template: string
          to_email: string
          to_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          error?: string | null
          id?: string
          provider?: string
          provider_message_id?: string | null
          status?: string
          subject: string
          template: string
          to_email: string
          to_name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string | null
          error?: string | null
          id?: string
          provider?: string
          provider_message_id?: string | null
          status?: string
          subject?: string
          template?: string
          to_email?: string
          to_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketing_sends_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "marketing_sends_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      onboarding_projects: {
        Row: {
          created_at: string
          current_stage: string
          customer_id: string | null
          id: string
          next_action: string | null
          owner_name: string | null
          progress_percent: number
          target_launch_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          current_stage?: string
          customer_id?: string | null
          id?: string
          next_action?: string | null
          owner_name?: string | null
          progress_percent?: number
          target_launch_date?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          current_stage?: string
          customer_id?: string | null
          id?: string
          next_action?: string | null
          owner_name?: string | null
          progress_percent?: number
          target_launch_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "onboarding_projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "onboarding_projects_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_reminders: {
        Row: {
          body: string
          channel: string
          created_at: string
          created_by: string | null
          customer_id: string
          error: string | null
          id: string
          invoice_id: string | null
          provider: string
          provider_message_id: string | null
          scheduled_for: string | null
          sent_at: string | null
          status: string
          subject: string
          to_email: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          channel?: string
          created_at?: string
          created_by?: string | null
          customer_id: string
          error?: string | null
          id?: string
          invoice_id?: string | null
          provider?: string
          provider_message_id?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          subject: string
          to_email: string
          updated_at?: string
        }
        Update: {
          body?: string
          channel?: string
          created_at?: string
          created_by?: string | null
          customer_id?: string
          error?: string | null
          id?: string
          invoice_id?: string | null
          provider?: string
          provider_message_id?: string | null
          scheduled_for?: string | null
          sent_at?: string | null
          status?: string
          subject?: string
          to_email?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_reminders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "payment_reminders_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_reminders_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          currency: string
          customer_id: string
          id: string
          invoice_id: string | null
          method: string
          note: string | null
          paid_on: string
          recorded_by: string | null
          reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          currency?: string
          customer_id: string
          id?: string
          invoice_id?: string | null
          method?: string
          note?: string | null
          paid_on?: string
          recorded_by?: string | null
          reference?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          customer_id?: string
          id?: string
          invoice_id?: string | null
          method?: string
          note?: string | null
          paid_on?: string
          recorded_by?: string | null
          reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "payments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      ports: {
        Row: {
          country: string
          created_at: string
          id: string
          latitude: number
          locode: string | null
          longitude: number
          name: string
          radius_km: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          country: string
          created_at?: string
          id?: string
          latitude: number
          locode?: string | null
          longitude: number
          name: string
          radius_km?: number
          updated_at?: string
        }
        Update: {
          country?: string
          created_at?: string
          id?: string
          latitude?: number
          locode?: string | null
          longitude?: number
          name?: string
          radius_km?: number
          updated_at?: string
        }
        Relationships: []
      }
      product_categories: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string
          id: string
          job_title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id: string
          job_title?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string
          id?: string
          job_title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      request_messages: {
        Row: {
          author_id: string | null
          author_name: string | null
          body: string
          channel: string
          created_at: string
          delivery_status: string
          direction: string
          id: string
          request_id: string
          subject: string | null
          to_email: string | null
          to_name: string | null
        }
        ComputedFields: never
        Insert: {
          author_id?: string | null
          author_name?: string | null
          body: string
          channel?: string
          created_at?: string
          delivery_status?: string
          direction?: string
          id?: string
          request_id: string
          subject?: string | null
          to_email?: string | null
          to_name?: string | null
        }
        Update: {
          author_id?: string | null
          author_name?: string | null
          body?: string
          channel?: string
          created_at?: string
          delivery_status?: string
          direction?: string
          id?: string
          request_id?: string
          subject?: string | null
          to_email?: string | null
          to_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "request_messages_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          assigned_to: string | null
          contact_company: string | null
          contact_email: string | null
          contact_name: string | null
          contact_phone: string | null
          created_at: string
          customer_id: string | null
          description: string | null
          details: NonNullable<Json>
          follow_up_at: string | null
          follow_up_due: string | null
          follow_up_note: string | null
          follow_up_stage: string
          id: string
          priority: string
          request_number: string
          service_type: string
          source: string
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          contact_company?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          customer_id?: string | null
          description?: string | null
          details?: NonNullable<Json>
          follow_up_at?: string | null
          follow_up_due?: string | null
          follow_up_note?: string | null
          follow_up_stage?: string
          id?: string
          priority?: string
          request_number?: string
          service_type?: string
          source?: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          contact_company?: string | null
          contact_email?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          created_at?: string
          customer_id?: string | null
          description?: string | null
          details?: NonNullable<Json>
          follow_up_at?: string | null
          follow_up_due?: string | null
          follow_up_note?: string | null
          follow_up_stage?: string
          id?: string
          priority?: string
          request_number?: string
          service_type?: string
          source?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "service_requests_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      shipment_updates: {
        Row: {
          created_at: string
          created_by: string | null
          happened_on: string
          id: string
          note: string | null
          shipment_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          happened_on?: string
          id?: string
          note?: string | null
          shipment_id: string
          status: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          happened_on?: string
          id?: string
          note?: string | null
          shipment_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "shipment_updates_shipment_id_fkey"
            columns: ["shipment_id"]
            isOneToOne: false
            referencedRelation: "shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      shipments: {
        Row: {
          assigned_to: string | null
          cargo_type: string | null
          container_count: number
          created_at: string
          customer_id: string | null
          destination: string
          eta: string | null
          id: string
          last_update: string | null
          latitude: number | null
          longitude: number | null
          origin: string
          progress_percent: number
          reference: string
          status: string
          updated_at: string
          vessel_name: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_to?: string | null
          cargo_type?: string | null
          container_count?: number
          created_at?: string
          customer_id?: string | null
          destination: string
          eta?: string | null
          id?: string
          last_update?: string | null
          latitude?: number | null
          longitude?: number | null
          origin: string
          progress_percent?: number
          reference: string
          status?: string
          updated_at?: string
          vessel_name?: string | null
        }
        Update: {
          assigned_to?: string | null
          cargo_type?: string | null
          container_count?: number
          created_at?: string
          customer_id?: string | null
          destination?: string
          eta?: string | null
          id?: string
          last_update?: string | null
          latitude?: number | null
          longitude?: number | null
          origin?: string
          progress_percent?: number
          reference?: string
          status?: string
          updated_at?: string
          vessel_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shipments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customer_account_summary"
            referencedColumns: ["customer_id"]
          },
          {
            foreignKeyName: "shipments_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_invites: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          invited_by: string | null
          last_login_at: string | null
          role: Database["public"]["Enums"]["app_role"]
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id?: string
          invited_by?: string | null
          last_login_at?: string | null
          role: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          invited_by?: string | null
          last_login_at?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      store_products: {
        Row: {
          category_id: string | null
          created_at: string
          currency: string
          description: string
          id: string
          image_path: string | null
          image_url: string | null
          is_published: boolean
          name: string
          price: number
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_published?: boolean
          name: string
          price?: number
          slug: string
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          image_path?: string | null
          image_url?: string | null
          is_published?: boolean
          name?: string
          price?: number
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "product_categories"
            referencedColumns: ["id"]
          },
        ]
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
          role: Database["public"]["Enums"]["app_role"]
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
      vessel_positions: {
        Row: {
          course: number | null
          heading: number | null
          id: string
          latitude: number
          longitude: number
          mmsi: string
          recorded_at: string
          speed: number | null
          vessel_id: string
        }
        ComputedFields: never
        Insert: {
          course?: number | null
          heading?: number | null
          id?: string
          latitude: number
          longitude: number
          mmsi: string
          recorded_at?: string
          speed?: number | null
          vessel_id: string
        }
        Update: {
          course?: number | null
          heading?: number | null
          id?: string
          latitude?: number
          longitude?: number
          mmsi?: string
          recorded_at?: string
          speed?: number | null
          vessel_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vessel_positions_vessel_id_fkey"
            columns: ["vessel_id"]
            isOneToOne: false
            referencedRelation: "vessels"
            referencedColumns: ["id"]
          },
        ]
      }
      vessels: {
        Row: {
          callsign: string | null
          course: number | null
          created_at: string
          destination: string | null
          draught: number | null
          eta: string | null
          flag: string | null
          heading: number | null
          id: string
          imo: string | null
          last_updated: string | null
          latitude: number | null
          length: number | null
          longitude: number | null
          mmsi: string
          name: string | null
          navigation_status: string | null
          ship_type: string | null
          speed: number | null
          updated_at: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          callsign?: string | null
          course?: number | null
          created_at?: string
          destination?: string | null
          draught?: number | null
          eta?: string | null
          flag?: string | null
          heading?: number | null
          id?: string
          imo?: string | null
          last_updated?: string | null
          latitude?: number | null
          length?: number | null
          longitude?: number | null
          mmsi: string
          name?: string | null
          navigation_status?: string | null
          ship_type?: string | null
          speed?: number | null
          updated_at?: string
          width?: number | null
        }
        Update: {
          callsign?: string | null
          course?: number | null
          created_at?: string
          destination?: string | null
          draught?: number | null
          eta?: string | null
          flag?: string | null
          heading?: number | null
          id?: string
          imo?: string | null
          last_updated?: string | null
          latitude?: number | null
          length?: number | null
          longitude?: number | null
          mmsi?: string
          name?: string | null
          navigation_status?: string | null
          ship_type?: string | null
          speed?: number | null
          updated_at?: string
          width?: number | null
        }
        Relationships: []
      }
      visitor_chat_messages: {
        Row: {
          author_name: string | null
          chat_id: string
          content: string
          created_at: string
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          author_name?: string | null
          chat_id: string
          content: string
          created_at?: string
          id?: string
          role: string
        }
        Update: {
          author_name?: string | null
          chat_id?: string
          content?: string
          created_at?: string
          id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_chat_messages_chat_id_fkey"
            columns: ["chat_id"]
            isOneToOne: false
            referencedRelation: "visitor_chats"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_chats: {
        Row: {
          assigned_staff_id: string | null
          assigned_staff_name: string | null
          created_at: string
          email: string
          id: string
          last_message_at: string
          name: string | null
          service_request_id: string | null
          status: string
          updated_at: string
          visitor_token: string
        }
        ComputedFields: never
        Insert: {
          assigned_staff_id?: string | null
          assigned_staff_name?: string | null
          created_at?: string
          email: string
          id?: string
          last_message_at?: string
          name?: string | null
          service_request_id?: string | null
          status?: string
          updated_at?: string
          visitor_token: string
        }
        Update: {
          assigned_staff_id?: string | null
          assigned_staff_name?: string | null
          created_at?: string
          email?: string
          id?: string
          last_message_at?: string
          name?: string | null
          service_request_id?: string | null
          status?: string
          updated_at?: string
          visitor_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_chats_service_request_id_fkey"
            columns: ["service_request_id"]
            isOneToOne: false
            referencedRelation: "service_requests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      customer_account_summary: {
        Row: {
          account_status: string | null
          billed: number | null
          company_name: string | null
          contact_name: string | null
          country: string | null
          customer_id: string | null
          email: string | null
          last_payment_on: string | null
          last_reminder_at: string | null
          next_due_date: string | null
          open_invoice_count: number | null
          outstanding: number | null
          overdue_amount: number | null
          paid: number | null
          phone: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      apply_payment_to_invoice: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      bootstrap_first_admin: { Args: { p_user_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      recalc_customer_balance: {
        Args: { p_customer_id: string }
        Returns: undefined
      }
      recalc_invoice_total: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      record_brochure_activity: {
        Args: { p_event: string; p_offer_id: string; p_source_page: string }
        Returns: undefined
      }
      shipment_timeline: {
        Args: { p_reference: string }
        Returns: {
          created_at: string
          happened_on: string
          note: string
          status: string
        }[]
      }
      track_shipment: {
        Args: { p_tracking: string }
        Returns: {
          cargo_type: string
          container_count: number
          destination: string
          eta: string
          last_update: string
          latitude: number
          longitude: number
          origin: string
          progress_percent: number
          status: string
          tracking_number: string
          vessel_name: string
        }[]
      }
    }
    Enums: {
      app_role:
        | "super_admin"
        | "operations"
        | "finance"
        | "customer_service"
        | "content_manager"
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
      app_role: [
        "super_admin",
        "operations",
        "finance",
        "customer_service",
        "content_manager",
      ],
    },
  },
} as const
