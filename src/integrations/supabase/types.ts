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
      bouwflow_phase_category_map: {
        Row: {
          compass_category: string
          note: string | null
          phase_id: number
          phase_title: string
          pipeline_id: number | null
          sort_order: number | null
        }
        ComputedFields: never
        Insert: {
          compass_category: string
          note?: string | null
          phase_id: number
          phase_title: string
          pipeline_id?: number | null
          sort_order?: number | null
        }
        Update: {
          compass_category?: string
          note?: string | null
          phase_id?: number
          phase_title?: string
          pipeline_id?: number | null
          sort_order?: number | null
        }
        Relationships: []
      }
      bouwflow_phases: {
        Row: {
          approved: boolean | null
          final: boolean | null
          id: number
          project_pipeline_id: number | null
          rejected: boolean | null
          sort_order: number | null
          synced_at: string
          title_en: string | null
          title_fr: string | null
          title_nl: string | null
        }
        ComputedFields: never
        Insert: {
          approved?: boolean | null
          final?: boolean | null
          id: number
          project_pipeline_id?: number | null
          rejected?: boolean | null
          sort_order?: number | null
          synced_at?: string
          title_en?: string | null
          title_fr?: string | null
          title_nl?: string | null
        }
        Update: {
          approved?: boolean | null
          final?: boolean | null
          id?: number
          project_pipeline_id?: number | null
          rejected?: boolean | null
          sort_order?: number | null
          synced_at?: string
          title_en?: string | null
          title_fr?: string | null
          title_nl?: string | null
        }
        Relationships: []
      }
      calculaties: {
        Row: {
          bron: string
          btw_percentage: number | null
          budget_excl: number | null
          budget_max_excl: number | null
          budget_min_excl: number | null
          calculator_state: Json | null
          created_at: string
          created_by: string | null
          id: string
          inbegrepen_posten: NonNullable<Json>
          lead_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bron?: string
          btw_percentage?: number | null
          budget_excl?: number | null
          budget_max_excl?: number | null
          budget_min_excl?: number | null
          calculator_state?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          inbegrepen_posten?: NonNullable<Json>
          lead_id: string
          updated_at?: string
        }
        Update: {
          bron?: string
          btw_percentage?: number | null
          budget_excl?: number | null
          budget_max_excl?: number | null
          budget_min_excl?: number | null
          calculator_state?: Json | null
          created_at?: string
          created_by?: string | null
          id?: string
          inbegrepen_posten?: NonNullable<Json>
          lead_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "calculaties_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      calculator_tarieven: {
        Row: {
          id: boolean
          tarieven: NonNullable<Json>
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          tarieven: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: boolean
          tarieven?: NonNullable<Json>
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      customers: {
        Row: {
          achternaam: string
          adres: string | null
          adres_lat: number | null
          adres_lng: number | null
          bouwflow_customer_id: string | null
          created_at: string
          email: string | null
          id: string
          klant_sleutel: string
          partner_naam: string | null
          telefoon: string | null
          updated_at: string
          voornaam: string
        }
        ComputedFields: never
        Insert: {
          achternaam?: string
          adres?: string | null
          adres_lat?: number | null
          adres_lng?: number | null
          bouwflow_customer_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          klant_sleutel: string
          partner_naam?: string | null
          telefoon?: string | null
          updated_at?: string
          voornaam?: string
        }
        Update: {
          achternaam?: string
          adres?: string | null
          adres_lat?: number | null
          adres_lng?: number | null
          bouwflow_customer_id?: string | null
          created_at?: string
          email?: string | null
          id?: string
          klant_sleutel?: string
          partner_naam?: string | null
          telefoon?: string | null
          updated_at?: string
          voornaam?: string
        }
        Relationships: []
      }
      dossier_chat: {
        Row: {
          bericht: string
          bron: string | null
          created_at: string
          id: string
          lead_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bericht: string
          bron?: string | null
          created_at?: string
          id?: string
          lead_id: string
          user_id?: string
        }
        Update: {
          bericht?: string
          bron?: string | null
          created_at?: string
          id?: string
          lead_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_chat_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_fase_log: {
        Row: {
          fase: string | null
          id: number
          lead_id: string
          op: string
          vorige_fase: string | null
          zeker: boolean
        }
        ComputedFields: never
        Insert: {
          fase?: string | null
          id?: never
          lead_id: string
          op?: string
          vorige_fase?: string | null
          zeker?: boolean
        }
        Update: {
          fase?: string | null
          id?: never
          lead_id?: string
          op?: string
          vorige_fase?: string | null
          zeker?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "dossier_fase_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_logboek: {
        Row: {
          actie: string
          created_at: string
          door: string
          id: string
          lead_id: string
          nieuw: NonNullable<Json>
          oud: NonNullable<Json>
          ref_id: string | null
          samenvatting: string
          teruggedraaid_door: string | null
          teruggedraaid_op: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actie: string
          created_at?: string
          door: string
          id?: string
          lead_id: string
          nieuw?: NonNullable<Json>
          oud?: NonNullable<Json>
          ref_id?: string | null
          samenvatting: string
          teruggedraaid_door?: string | null
          teruggedraaid_op?: string | null
          user_id: string
        }
        Update: {
          actie?: string
          created_at?: string
          door?: string
          id?: string
          lead_id?: string
          nieuw?: NonNullable<Json>
          oud?: NonNullable<Json>
          ref_id?: string | null
          samenvatting?: string
          teruggedraaid_door?: string | null
          teruggedraaid_op?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_logboek_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      dossier_wijziging_log: {
        Row: {
          door: string | null
          id: string
          klant_oud: NonNullable<Json>
          lead_id: string
          nieuw: NonNullable<Json>
          op: string
          oud: NonNullable<Json>
          teruggedraaid_op: string | null
        }
        ComputedFields: never
        Insert: {
          door?: string | null
          id?: string
          klant_oud?: NonNullable<Json>
          lead_id: string
          nieuw: NonNullable<Json>
          op?: string
          oud: NonNullable<Json>
          teruggedraaid_op?: string | null
        }
        Update: {
          door?: string | null
          id?: string
          klant_oud?: NonNullable<Json>
          lead_id?: string
          nieuw?: NonNullable<Json>
          op?: string
          oud?: NonNullable<Json>
          teruggedraaid_op?: string | null
        }
        Relationships: []
      }
      gesprek_notities: {
        Row: {
          bron: string | null
          created_at: string
          door_user: string | null
          gesprek_id: string | null
          id: string
          lead_id: string
          soort: string
          tekst: string
        }
        ComputedFields: never
        Insert: {
          bron?: string | null
          created_at?: string
          door_user?: string | null
          gesprek_id?: string | null
          id?: string
          lead_id: string
          soort?: string
          tekst: string
        }
        Update: {
          bron?: string | null
          created_at?: string
          door_user?: string | null
          gesprek_id?: string | null
          id?: string
          lead_id?: string
          soort?: string
          tekst?: string
        }
        Relationships: [
          {
            foreignKeyName: "gesprek_notities_gesprek_id_fkey"
            columns: ["gesprek_id"]
            isOneToOne: false
            referencedRelation: "gesprekken"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gesprek_notities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      gesprekken: {
        Row: {
          beeindigd_op: string | null
          created_at: string
          door_user: string | null
          gestart_op: string
          id: string
          lead_id: string
          type: string
        }
        ComputedFields: never
        Insert: {
          beeindigd_op?: string | null
          created_at?: string
          door_user?: string | null
          gestart_op?: string
          id?: string
          lead_id: string
          type: string
        }
        Update: {
          beeindigd_op?: string | null
          created_at?: string
          door_user?: string | null
          gestart_op?: string
          id?: string
          lead_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "gesprekken_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      google_reviews_cache: {
        Row: {
          fetched_at: string
          id: number
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          fetched_at?: string
          id?: number
          payload: NonNullable<Json>
        }
        Update: {
          fetched_at?: string
          id?: number
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      inbound_conversation_state: {
        Row: {
          expires_at: string
          flush_state: string
          from_identifier: string
          id: string
          last_activity_at: string | null
          last_lead_id: string | null
          pending_candidates: NonNullable<Json>
          pending_expires_at: string | null
          pending_media_ids: string[]
          pending_notes: string
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          expires_at?: string
          flush_state?: string
          from_identifier: string
          id?: string
          last_activity_at?: string | null
          last_lead_id?: string | null
          pending_candidates?: NonNullable<Json>
          pending_expires_at?: string | null
          pending_media_ids?: string[]
          pending_notes?: string
          source: string
          updated_at?: string
        }
        Update: {
          expires_at?: string
          flush_state?: string
          from_identifier?: string
          id?: string
          last_activity_at?: string | null
          last_lead_id?: string | null
          pending_candidates?: NonNullable<Json>
          pending_expires_at?: string | null
          pending_media_ids?: string[]
          pending_notes?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inbound_conversation_state_last_lead_id_fkey"
            columns: ["last_lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      inbound_media_pending: {
        Row: {
          assigned_at: string | null
          assigned_by: string | null
          assigned_lead_id: string | null
          body: string
          created_at: string
          from_display: string
          from_identifier: string
          id: string
          match_reason: string
          source: string
          status: string
          storage_paths: NonNullable<Json>
          subject: string
          suggested_lead_id: string | null
        }
        ComputedFields: never
        Insert: {
          assigned_at?: string | null
          assigned_by?: string | null
          assigned_lead_id?: string | null
          body?: string
          created_at?: string
          from_display?: string
          from_identifier: string
          id?: string
          match_reason?: string
          source: string
          status?: string
          storage_paths?: NonNullable<Json>
          subject?: string
          suggested_lead_id?: string | null
        }
        Update: {
          assigned_at?: string | null
          assigned_by?: string | null
          assigned_lead_id?: string | null
          body?: string
          created_at?: string
          from_display?: string
          from_identifier?: string
          id?: string
          match_reason?: string
          source?: string
          status?: string
          storage_paths?: NonNullable<Json>
          subject?: string
          suggested_lead_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inbound_media_pending_assigned_lead_id_fkey"
            columns: ["assigned_lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inbound_media_pending_suggested_lead_id_fkey"
            columns: ["suggested_lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      inbound_memos: {
        Row: {
          body: string
          created_at: string
          email_attempts: number
          email_error: string
          emailed_at: string | null
          from_display: string
          from_identifier: string
          id: string
          kind: string
          lead_id: string | null
          media_ids: string[]
          source: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          email_attempts?: number
          email_error?: string
          emailed_at?: string | null
          from_display?: string
          from_identifier: string
          id?: string
          kind?: string
          lead_id?: string | null
          media_ids?: string[]
          source?: string
          subject?: string
        }
        Update: {
          body?: string
          created_at?: string
          email_attempts?: number
          email_error?: string
          emailed_at?: string | null
          from_display?: string
          from_identifier?: string
          id?: string
          kind?: string
          lead_id?: string | null
          media_ids?: string[]
          source?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "inbound_memos_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      inbound_webhook_dedup: {
        Row: {
          created_at: string
          message_sid: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          message_sid: string
        }
        Update: {
          created_at?: string
          message_sid?: string
        }
        Relationships: []
      }
      internal_config: {
        Row: {
          key: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          value: string
        }
        Update: {
          key?: string
          value?: string
        }
        Relationships: []
      }
      klant_contactgegevens: {
        Row: {
          created_at: string
          created_by: string | null
          customer_id: string
          id: string
          soort: string
          waarde: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          customer_id: string
          id?: string
          soort: string
          waarde: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          customer_id?: string
          id?: string
          soort?: string
          waarde?: string
        }
        Relationships: [
          {
            foreignKeyName: "klant_contactgegevens_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      klant_samenvoeg_log: {
        Row: {
          door: string | null
          dossiers: string[]
          id: string
          naar_id: string
          op: string
          teruggedraaid_op: string | null
          toegevoegd: string[]
          van_contactgegevens: NonNullable<Json>
          van_id: string
          van_rij: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          door?: string | null
          dossiers?: string[]
          id?: string
          naar_id: string
          op?: string
          teruggedraaid_op?: string | null
          toegevoegd?: string[]
          van_contactgegevens?: NonNullable<Json>
          van_id: string
          van_rij: NonNullable<Json>
        }
        Update: {
          door?: string | null
          dossiers?: string[]
          id?: string
          naar_id?: string
          op?: string
          teruggedraaid_op?: string | null
          toegevoegd?: string[]
          van_contactgegevens?: NonNullable<Json>
          van_id?: string
          van_rij?: NonNullable<Json>
        }
        Relationships: []
      }
      koppeling_gezondheid: {
        Row: {
          bron: string
          gecontroleerd_op: string
          laatst_gemeld_op: string | null
          laatste_ok_op: string | null
          melding: string
          ok: boolean
          opeenvolgende_fouten: number
        }
        ComputedFields: never
        Insert: {
          bron: string
          gecontroleerd_op?: string
          laatst_gemeld_op?: string | null
          laatste_ok_op?: string | null
          melding?: string
          ok: boolean
          opeenvolgende_fouten?: number
        }
        Update: {
          bron?: string
          gecontroleerd_op?: string
          laatst_gemeld_op?: string | null
          laatste_ok_op?: string | null
          melding?: string
          ok?: boolean
          opeenvolgende_fouten?: number
        }
        Relationships: []
      }
      leads: {
        Row: {
          achternaam: string
          adres: string
          adres_lat: number | null
          adres_lng: number | null
          afgewezen_op: string | null
          afwijs_reden: string | null
          bouwflow_phase: string | null
          bouwflow_project_id: string | null
          bouwflow_project_number: string | null
          bouwflow_project_pk_id: number | null
          bouwflow_pull_synced_at: string | null
          bouwflow_push_claimed_at: string | null
          bouwflow_pushed_at: string | null
          btw_percentage: number | null
          budget_excl: number | null
          budget_incl21: number | null
          budget_incl6: number | null
          budget_max: number | null
          budget_max_excl: number | null
          budget_min: number | null
          budget_min_excl: number | null
          calculator_state: Json | null
          category_override: string | null
          created_at: string
          customer_id: string | null
          email: string
          fotos: NonNullable<Json>
          gesprek_datum: string | null
          gesprek_notities: string
          gespreksvragen: NonNullable<Json>
          gevonden_via: string
          gezocht_naar: string
          id: string
          inbegrepen_posten: NonNullable<Json>
          notities_vooraf: string
          offerte_bedrag_excl: number | null
          offerte_bijlage_settings: Json | null
          offerte_datum: string | null
          offerte_nummer: string | null
          oppervlakte_m2: number | null
          partner_naam: string
          portal_activated_at: string | null
          portal_sent_via: string | null
          portal_status: string | null
          portal_token: string | null
          prijs_max_incl_btw: number | null
          prijs_min_incl_btw: number | null
          prijs_mw_max_incl_btw: number | null
          prijs_mw_min_incl_btw: number | null
          project_feiten: Json | null
          project_timing: string
          project_type: string
          rapport_aandachtspunten_ai: string
          rapport_besproken_ai: string
          rapport_gegenereerd_op: string | null
          rapport_situatie_ai: string
          rapport_tekst: string
          rapport_versies: NonNullable<Json>
          rapport_verwachtingen_ai: string
          status: string
          technisch: NonNullable<Json>
          telefoon: string
          updated_at: string
          volgende_stap: string
          voornaam: string
          waarde_tekst_ai: string
          website_omschrijving: string
        }
        ComputedFields: never
        Insert: {
          achternaam?: string
          adres?: string
          adres_lat?: number | null
          adres_lng?: number | null
          afgewezen_op?: string | null
          afwijs_reden?: string | null
          bouwflow_phase?: string | null
          bouwflow_project_id?: string | null
          bouwflow_project_number?: string | null
          bouwflow_project_pk_id?: number | null
          bouwflow_pull_synced_at?: string | null
          bouwflow_push_claimed_at?: string | null
          bouwflow_pushed_at?: string | null
          btw_percentage?: number | null
          budget_excl?: number | null
          budget_incl21?: number | null
          budget_incl6?: number | null
          budget_max?: number | null
          budget_max_excl?: number | null
          budget_min?: number | null
          budget_min_excl?: number | null
          calculator_state?: Json | null
          category_override?: string | null
          created_at?: string
          customer_id?: string | null
          email?: string
          fotos?: NonNullable<Json>
          gesprek_datum?: string | null
          gesprek_notities?: string
          gespreksvragen?: NonNullable<Json>
          gevonden_via?: string
          gezocht_naar?: string
          id?: string
          inbegrepen_posten?: NonNullable<Json>
          notities_vooraf?: string
          offerte_bedrag_excl?: number | null
          offerte_bijlage_settings?: Json | null
          offerte_datum?: string | null
          offerte_nummer?: string | null
          oppervlakte_m2?: number | null
          partner_naam?: string
          portal_activated_at?: string | null
          portal_sent_via?: string | null
          portal_status?: string | null
          portal_token?: string | null
          prijs_max_incl_btw?: number | null
          prijs_min_incl_btw?: number | null
          prijs_mw_max_incl_btw?: number | null
          prijs_mw_min_incl_btw?: number | null
          project_feiten?: Json | null
          project_timing?: string
          project_type?: string
          rapport_aandachtspunten_ai?: string
          rapport_besproken_ai?: string
          rapport_gegenereerd_op?: string | null
          rapport_situatie_ai?: string
          rapport_tekst?: string
          rapport_versies?: NonNullable<Json>
          rapport_verwachtingen_ai?: string
          status?: string
          technisch?: NonNullable<Json>
          telefoon?: string
          updated_at?: string
          volgende_stap?: string
          voornaam?: string
          waarde_tekst_ai?: string
          website_omschrijving?: string
        }
        Update: {
          achternaam?: string
          adres?: string
          adres_lat?: number | null
          adres_lng?: number | null
          afgewezen_op?: string | null
          afwijs_reden?: string | null
          bouwflow_phase?: string | null
          bouwflow_project_id?: string | null
          bouwflow_project_number?: string | null
          bouwflow_project_pk_id?: number | null
          bouwflow_pull_synced_at?: string | null
          bouwflow_push_claimed_at?: string | null
          bouwflow_pushed_at?: string | null
          btw_percentage?: number | null
          budget_excl?: number | null
          budget_incl21?: number | null
          budget_incl6?: number | null
          budget_max?: number | null
          budget_max_excl?: number | null
          budget_min?: number | null
          budget_min_excl?: number | null
          calculator_state?: Json | null
          category_override?: string | null
          created_at?: string
          customer_id?: string | null
          email?: string
          fotos?: NonNullable<Json>
          gesprek_datum?: string | null
          gesprek_notities?: string
          gespreksvragen?: NonNullable<Json>
          gevonden_via?: string
          gezocht_naar?: string
          id?: string
          inbegrepen_posten?: NonNullable<Json>
          notities_vooraf?: string
          offerte_bedrag_excl?: number | null
          offerte_bijlage_settings?: Json | null
          offerte_datum?: string | null
          offerte_nummer?: string | null
          oppervlakte_m2?: number | null
          partner_naam?: string
          portal_activated_at?: string | null
          portal_sent_via?: string | null
          portal_status?: string | null
          portal_token?: string | null
          prijs_max_incl_btw?: number | null
          prijs_min_incl_btw?: number | null
          prijs_mw_max_incl_btw?: number | null
          prijs_mw_min_incl_btw?: number | null
          project_feiten?: Json | null
          project_timing?: string
          project_type?: string
          rapport_aandachtspunten_ai?: string
          rapport_besproken_ai?: string
          rapport_gegenereerd_op?: string | null
          rapport_situatie_ai?: string
          rapport_tekst?: string
          rapport_versies?: NonNullable<Json>
          rapport_verwachtingen_ai?: string
          status?: string
          technisch?: NonNullable<Json>
          telefoon?: string
          updated_at?: string
          volgende_stap?: string
          voornaam?: string
          waarde_tekst_ai?: string
          website_omschrijving?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_email_attempts: {
        Row: {
          attempted_at: string | null
          id: string
          ip_address: string | null
          portal_token: string
        }
        ComputedFields: never
        Insert: {
          attempted_at?: string | null
          id?: string
          ip_address?: string | null
          portal_token: string
        }
        Update: {
          attempted_at?: string | null
          id?: string
          ip_address?: string | null
          portal_token?: string
        }
        Relationships: []
      }
      portal_events: {
        Row: {
          created_at: string | null
          event_type: string
          id: string
          ip_address: string | null
          lead_id: string
          metadata: Json | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          event_type: string
          id?: string
          ip_address?: string | null
          lead_id: string
          metadata?: Json | null
          user_agent?: string | null
        }
        Update: {
          created_at?: string | null
          event_type?: string
          id?: string
          ip_address?: string | null
          lead_id?: string
          metadata?: Json | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portal_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      portal_sessions: {
        Row: {
          created_at: string | null
          email_verified: string
          expires_at: string
          id: string
          lead_id: string
          session_token: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email_verified: string
          expires_at?: string
          id?: string
          lead_id: string
          session_token?: string | null
        }
        Update: {
          created_at?: string | null
          email_verified?: string
          expires_at?: string
          id?: string
          lead_id?: string
          session_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "portal_sessions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      pre_intake: {
        Row: {
          box_notes: NonNullable<Json>
          buying_committee: string | null
          call_duration_seconds: number | null
          call_ended_at: string | null
          call_started_at: string | null
          created_at: string | null
          created_by: string | null
          deliverables_due_date: string | null
          emotional_keywords: Json | null
          fomu_concerns: Json | null
          general_impression: string | null
          google_meet_link: string
          id: string
          impression_tags: string[] | null
          lead_id: string | null
          locked_at: string | null
          measurement_promised: boolean | null
          photos_promised: boolean | null
          plaatsbezoek_calendly_uri: string | null
          plaatsbezoek_google_event_id: string | null
          plaatsbezoek_planned: boolean
          plaatsbezoek_scheduled_at: string | null
          qual_in_region: boolean | null
          qual_is_decision_maker: boolean | null
          qual_is_owner: boolean | null
          qual_real_attic: boolean | null
          questions_raised: Json | null
          quick_notes: string | null
          region_gemeente: string | null
          scenario_chosen: string | null
          trigger_text: string | null
          updated_at: string | null
          videocall_calendly_uri: string | null
          videocall_google_event_id: string | null
          videocall_planned: boolean
          videocall_scheduled_at: string | null
          waarom_nu_timing: string | null
          wat_tags: string[]
        }
        ComputedFields: never
        Insert: {
          box_notes?: NonNullable<Json>
          buying_committee?: string | null
          call_duration_seconds?: number | null
          call_ended_at?: string | null
          call_started_at?: string | null
          created_at?: string | null
          created_by?: string | null
          deliverables_due_date?: string | null
          emotional_keywords?: Json | null
          fomu_concerns?: Json | null
          general_impression?: string | null
          google_meet_link?: string
          id?: string
          impression_tags?: string[] | null
          lead_id?: string | null
          locked_at?: string | null
          measurement_promised?: boolean | null
          photos_promised?: boolean | null
          plaatsbezoek_calendly_uri?: string | null
          plaatsbezoek_google_event_id?: string | null
          plaatsbezoek_planned?: boolean
          plaatsbezoek_scheduled_at?: string | null
          qual_in_region?: boolean | null
          qual_is_decision_maker?: boolean | null
          qual_is_owner?: boolean | null
          qual_real_attic?: boolean | null
          questions_raised?: Json | null
          quick_notes?: string | null
          region_gemeente?: string | null
          scenario_chosen?: string | null
          trigger_text?: string | null
          updated_at?: string | null
          videocall_calendly_uri?: string | null
          videocall_google_event_id?: string | null
          videocall_planned?: boolean
          videocall_scheduled_at?: string | null
          waarom_nu_timing?: string | null
          wat_tags?: string[]
        }
        Update: {
          box_notes?: NonNullable<Json>
          buying_committee?: string | null
          call_duration_seconds?: number | null
          call_ended_at?: string | null
          call_started_at?: string | null
          created_at?: string | null
          created_by?: string | null
          deliverables_due_date?: string | null
          emotional_keywords?: Json | null
          fomu_concerns?: Json | null
          general_impression?: string | null
          google_meet_link?: string
          id?: string
          impression_tags?: string[] | null
          lead_id?: string | null
          locked_at?: string | null
          measurement_promised?: boolean | null
          photos_promised?: boolean | null
          plaatsbezoek_calendly_uri?: string | null
          plaatsbezoek_google_event_id?: string | null
          plaatsbezoek_planned?: boolean
          plaatsbezoek_scheduled_at?: string | null
          qual_in_region?: boolean | null
          qual_is_decision_maker?: boolean | null
          qual_is_owner?: boolean | null
          qual_real_attic?: boolean | null
          questions_raised?: Json | null
          quick_notes?: string | null
          region_gemeente?: string | null
          scenario_chosen?: string | null
          trigger_text?: string | null
          updated_at?: string | null
          videocall_calendly_uri?: string | null
          videocall_google_event_id?: string | null
          videocall_planned?: boolean
          videocall_scheduled_at?: string | null
          waarom_nu_timing?: string | null
          wat_tags?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "pre_intake_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          display_name: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          display_name?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      rapporten: {
        Row: {
          bestandsnaam: string
          bron: string
          bytes: number | null
          created_by: string | null
          gegenereerd_op: string
          gemaild_naar: string | null
          gemaild_op: string | null
          id: string
          lead_id: string
          mail_variant: string | null
          storage_path: string
          transcript_bestandsnaam: string | null
          transcript_bytes: number | null
          transcript_path: string | null
        }
        ComputedFields: never
        Insert: {
          bestandsnaam: string
          bron?: string
          bytes?: number | null
          created_by?: string | null
          gegenereerd_op?: string
          gemaild_naar?: string | null
          gemaild_op?: string | null
          id?: string
          lead_id: string
          mail_variant?: string | null
          storage_path: string
          transcript_bestandsnaam?: string | null
          transcript_bytes?: number | null
          transcript_path?: string | null
        }
        Update: {
          bestandsnaam?: string
          bron?: string
          bytes?: number | null
          created_by?: string | null
          gegenereerd_op?: string
          gemaild_naar?: string | null
          gemaild_op?: string | null
          id?: string
          lead_id?: string
          mail_variant?: string | null
          storage_path?: string
          transcript_bestandsnaam?: string | null
          transcript_bytes?: number | null
          transcript_path?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "rapporten_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      transcript_analyses: {
        Row: {
          accepted_fields: Json | null
          ai_analysis: NonNullable<Json>
          analyzed_at: string | null
          analyzed_by: string | null
          coaching_feedback: string | null
          coaching_scores: Json | null
          id: string
          lead_id: string | null
          match_scores: Json | null
          pre_intake_id: string | null
        }
        ComputedFields: never
        Insert: {
          accepted_fields?: Json | null
          ai_analysis: NonNullable<Json>
          analyzed_at?: string | null
          analyzed_by?: string | null
          coaching_feedback?: string | null
          coaching_scores?: Json | null
          id?: string
          lead_id?: string | null
          match_scores?: Json | null
          pre_intake_id?: string | null
        }
        Update: {
          accepted_fields?: Json | null
          ai_analysis?: NonNullable<Json>
          analyzed_at?: string | null
          analyzed_by?: string | null
          coaching_feedback?: string | null
          coaching_scores?: Json | null
          id?: string
          lead_id?: string | null
          match_scores?: Json | null
          pre_intake_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transcript_analyses_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transcript_analyses_pre_intake_id_fkey"
            columns: ["pre_intake_id"]
            isOneToOne: false
            referencedRelation: "pre_intake"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verwijderde_dossiers_backup: {
        Row: {
          id: string
          inhoud: NonNullable<Json>
          reden: string | null
          verwijderd_op: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          inhoud: NonNullable<Json>
          reden?: string | null
          verwijderd_op?: string
        }
        Update: {
          id?: string
          inhoud?: NonNullable<Json>
          reden?: string | null
          verwijderd_op?: string
        }
        Relationships: []
      }
      verwijderde_dossiers_spoor: {
        Row: {
          bouwflow_project_number: string | null
          lead_id: string
          verwijderd_op: string
        }
        ComputedFields: never
        Insert: {
          bouwflow_project_number?: string | null
          lead_id: string
          verwijderd_op?: string
        }
        Update: {
          bouwflow_project_number?: string | null
          lead_id?: string
          verwijderd_op?: string
        }
        Relationships: []
      }
      whatsapp_berichten: {
        Row: {
          created_at: string
          id: string
          lead_id: string
          soort: string
          tekst: string | null
          telefoon: string
          user_id: string
          van_mij: boolean
          verstuurd_op: string
          wa_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_id: string
          soort?: string
          tekst?: string | null
          telefoon: string
          user_id?: string
          van_mij: boolean
          verstuurd_op: string
          wa_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string
          soort?: string
          tekst?: string | null
          telefoon?: string
          user_id?: string
          van_mij?: boolean
          verstuurd_op?: string
          wa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_berichten_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_uit: {
        Row: {
          created_at: string
          fout: string | null
          id: string
          lead_id: string | null
          naam: string | null
          status: string
          taak_id: string | null
          tekst: string
          telefoon: string | null
          user_id: string
          verstuurd_op: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fout?: string | null
          id?: string
          lead_id?: string | null
          naam?: string | null
          status?: string
          taak_id?: string | null
          tekst: string
          telefoon?: string | null
          user_id?: string
          verstuurd_op?: string | null
        }
        Update: {
          created_at?: string
          fout?: string | null
          id?: string
          lead_id?: string | null
          naam?: string | null
          status?: string
          taak_id?: string | null
          tekst?: string
          telefoon?: string | null
          user_id?: string
          verstuurd_op?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_uit_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_uit_taak_id_fkey"
            columns: ["taak_id"]
            isOneToOne: false
            referencedRelation: "zarvis_taken"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_acties: {
        Row: {
          created_at: string
          fout: string | null
          gereedschap: string
          gesprek_id: string | null
          id: string
          invoer: NonNullable<Json>
          lead_id: string | null
          na: Json | null
          status: string
          teruggedraaid_op: string | null
          user_id: string
          voor: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fout?: string | null
          gereedschap: string
          gesprek_id?: string | null
          id?: string
          invoer?: NonNullable<Json>
          lead_id?: string | null
          na?: Json | null
          status?: string
          teruggedraaid_op?: string | null
          user_id?: string
          voor?: Json | null
        }
        Update: {
          created_at?: string
          fout?: string | null
          gereedschap?: string
          gesprek_id?: string | null
          id?: string
          invoer?: NonNullable<Json>
          lead_id?: string | null
          na?: Json | null
          status?: string
          teruggedraaid_op?: string | null
          user_id?: string
          voor?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_acties_gesprek_id_fkey"
            columns: ["gesprek_id"]
            isOneToOne: false
            referencedRelation: "zarvis_gesprekken"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zarvis_acties_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_berichten: {
        Row: {
          created_at: string
          gereedschap: Json | null
          gesprek_id: string
          id: string
          inhoud: string
          model: string | null
          rol: string
          tokens_in: number | null
          tokens_uit: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gereedschap?: Json | null
          gesprek_id: string
          id?: string
          inhoud: string
          model?: string | null
          rol: string
          tokens_in?: number | null
          tokens_uit?: number | null
          user_id?: string
        }
        Update: {
          created_at?: string
          gereedschap?: Json | null
          gesprek_id?: string
          id?: string
          inhoud?: string
          model?: string | null
          rol?: string
          tokens_in?: number | null
          tokens_uit?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_berichten_gesprek_id_fkey"
            columns: ["gesprek_id"]
            isOneToOne: false
            referencedRelation: "zarvis_gesprekken"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_context: {
        Row: {
          dossier_naam: string | null
          lead_id: string | null
          updated_at: string
          user_id: string
          view: string | null
        }
        ComputedFields: never
        Insert: {
          dossier_naam?: string | null
          lead_id?: string | null
          updated_at?: string
          user_id?: string
          view?: string | null
        }
        Update: {
          dossier_naam?: string | null
          lead_id?: string | null
          updated_at?: string
          user_id?: string
          view?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_context_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_fase_opdrachten: {
        Row: {
          afwijs_reden_na: string | null
          afwijs_reden_zetten: boolean
          door: string
          gemaakt_op: string
          id: string
          lead_id: string
          melding: string | null
          naar_fase: number
          naar_titel: string
          poging_op: string | null
          project_nummer: string
          reden: string | null
          status: string
          terug_van: string | null
          uitgevoerd_op: string | null
          van_fase: string | null
          vorige_reden: string | null
        }
        ComputedFields: never
        Insert: {
          afwijs_reden_na?: string | null
          afwijs_reden_zetten?: boolean
          door: string
          gemaakt_op?: string
          id?: string
          lead_id: string
          melding?: string | null
          naar_fase: number
          naar_titel: string
          poging_op?: string | null
          project_nummer: string
          reden?: string | null
          status?: string
          terug_van?: string | null
          uitgevoerd_op?: string | null
          van_fase?: string | null
          vorige_reden?: string | null
        }
        Update: {
          afwijs_reden_na?: string | null
          afwijs_reden_zetten?: boolean
          door?: string
          gemaakt_op?: string
          id?: string
          lead_id?: string
          melding?: string | null
          naar_fase?: number
          naar_titel?: string
          poging_op?: string | null
          project_nummer?: string
          reden?: string | null
          status?: string
          terug_van?: string | null
          uitgevoerd_op?: string | null
          van_fase?: string | null
          vorige_reden?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_fase_opdrachten_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "zarvis_fase_opdrachten_terug_van_fkey"
            columns: ["terug_van"]
            isOneToOne: false
            referencedRelation: "zarvis_fase_opdrachten"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_gesprekken: {
        Row: {
          created_at: string
          id: string
          lead_id: string | null
          titel: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lead_id?: string | null
          titel?: string | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          lead_id?: string | null
          titel?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_gesprekken_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_instellingen: {
        Row: {
          connectoren: NonNullable<Json>
          ingericht_op: string | null
          stijl: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          connectoren?: NonNullable<Json>
          ingericht_op?: string | null
          stijl?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          connectoren?: NonNullable<Json>
          ingericht_op?: string | null
          stijl?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      zarvis_meldingen: {
        Row: {
          created_at: string
          getoond_op: string | null
          id: string
          taak_id: string | null
          tekst: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          getoond_op?: string | null
          id?: string
          taak_id?: string | null
          tekst: string
          user_id?: string
        }
        Update: {
          created_at?: string
          getoond_op?: string | null
          id?: string
          taak_id?: string | null
          tekst?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "zarvis_meldingen_taak_id_fkey"
            columns: ["taak_id"]
            isOneToOne: false
            referencedRelation: "zarvis_taken"
            referencedColumns: ["id"]
          },
        ]
      }
      zarvis_taken: {
        Row: {
          beurten: number
          created_at: string
          doel: Json | null
          elke_minuten: number | null
          id: string
          laatste_resultaat: string | null
          max_beurten: number
          opdracht: string
          soort: string
          status: string
          tot: string | null
          updated_at: string
          user_id: string
          verwittig: string
          volgende_op: string
        }
        ComputedFields: never
        Insert: {
          beurten?: number
          created_at?: string
          doel?: Json | null
          elke_minuten?: number | null
          id?: string
          laatste_resultaat?: string | null
          max_beurten?: number
          opdracht: string
          soort: string
          status?: string
          tot?: string | null
          updated_at?: string
          user_id?: string
          verwittig?: string
          volgende_op: string
        }
        Update: {
          beurten?: number
          created_at?: string
          doel?: Json | null
          elke_minuten?: number | null
          id?: string
          laatste_resultaat?: string | null
          max_beurten?: number
          opdracht?: string
          soort?: string
          status?: string
          tot?: string | null
          updated_at?: string
          user_id?: string
          verwittig?: string
          volgende_op?: string
        }
        Relationships: []
      }
      zarvis_tekorten: {
        Row: {
          created_at: string
          id: string
          reden: string | null
          status: string
          user_id: string
          vraag: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reden?: string | null
          status?: string
          user_id?: string
          vraag: string
        }
        Update: {
          created_at?: string
          id?: string
          reden?: string | null
          status?: string
          user_id?: string
          vraag?: string
        }
        Relationships: []
      }
      zarvis_tik: {
        Row: {
          created_at: string
          nonce: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          nonce?: string
        }
        Update: {
          created_at?: string
          nonce?: string
        }
        Relationships: []
      }
      zarvis_vaardigheden: {
        Row: {
          created_at: string
          id: string
          naam: string
          stappen: string
          user_id: string
          wanneer: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          naam: string
          stappen: string
          user_id?: string
          wanneer: string
        }
        Update: {
          created_at?: string
          id?: string
          naam?: string
          stappen?: string
          user_id?: string
          wanneer?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_bouwflow_push: {
        Args: { _lead_id: string; _lease_minutes?: number }
        Returns: boolean
      }
      claim_idle_inbound_groups: {
        Args: { p_idle_seconds?: number }
        Returns: {
          from_identifier: string
          media_ids: string[]
          notes: string
          source: string
        }[]
      }
      compass_dossier_wijzigen: {
        Args: { p_lead: string; p_nieuw: Json; p_oud: Json }
        Returns: Json
      }
      compass_fase_wijzigen: {
        Args: {
          p_lead: string
          p_naar: string
          p_reden?: string
          p_van: string
        }
        Returns: Json
      }
      compass_mag_schrijven: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      compass_notitie_toevoegen: {
        Args: { p_lead: string; p_soort?: string; p_tekst: string }
        Returns: Json
      }
      compass_wijziging_terugzetten: { Args: { p_log: string }; Returns: Json }
      dossier_document_pad_toegestaan: {
        Args: { _name: string }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      lead_fotos_pad_toegestaan: { Args: { _name: string }; Returns: boolean }
      mailcrm_dossiers: { Args: Record<PropertyKey, never>; Returns: Json }
      search_leads_fuzzy: {
        Args: { q: string }
        Returns: {
          id: string
          label: string
          score: number
        }[]
      }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      touch_inbound_window: {
        Args: {
          p_from_identifier: string
          p_new_media_id?: string
          p_new_note?: string
          p_source: string
          p_window_seconds?: number
        }
        Returns: {
          had_photos_before: boolean
          media_ids: string[]
          notes: string
        }[]
      }
      zarvis_dossier_aanvullen: {
        Args: {
          p_bevestigd?: boolean
          p_door?: string
          p_lead: string
          p_velden: Json
        }
        Returns: Json
      }
      zarvis_dossier_aanvullen_terug: {
        Args: { p_bevestigd?: boolean; p_log: string }
        Returns: Json
      }
      zarvis_klant_samenvoegen: {
        Args: {
          p_bevestigd?: boolean
          p_door?: string
          p_naar: string
          p_van: string
        }
        Returns: Json
      }
      zarvis_klant_samenvoegen_terug: {
        Args: { p_bevestigd?: boolean; p_log: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "user" | "viewer"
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
      app_role: ["admin", "user", "viewer"],
    },
  },
} as const
