// enums
import { PriceLevelCategory } from '../enums/Challenge';

// types
import type { TransportType } from './Route';

export interface ChallengeDescription {
  dateStart: string;
  dateEnd: string;
  link: {
    title: string;
    url: string;
  };
  description: string;
  transportTypes: TransportType[];
}

export enum PhaseType {
  registration = 'registration',
  competition = 'competition',
  entryEnabled = 'entry_enabled',
  payment = 'payment',
  invoices = 'invoices',
  results = 'results',
}

export interface Phase {
  phase_type: PhaseType;
  date_from: string;
  date_to: string;
}

export interface PriceLevel {
  name: string;
  price: number;
  category: PriceLevelCategory;
  takes_effect_on: string;
}

export interface Campaign {
  phase_set: Phase[];
  price_level: PriceLevel[];
  id: number;
  slug: string;
  days_active: number;
  year: string;
  campaign_type: string;
  max_team_members: number;
  description: string;
  benefitial_admission_fee: number;
  benefitial_admission_fee_company: number;
}

export interface CampaignTypeBillingDetails {
  address: string;
  bank_account_number: string;
  bank_name: string;
  bic_swift: string;
  company_id: string;
  iban: string;
  name: string;
  vat_number: string;
}

export interface CampaignType {
  id: number;
  slug: string;
  name: string;
  name_en: string | null;
  name_cs: string;
  web: string;
  campaigns: string[];
  frontend_url: string;
  contact_email: string;
  organization_coordinator_contact_email: string;
  city_coordinator_contact_email: string;
  billing_details: CampaignTypeBillingDetails | null;
  faq_url: string;
  faq_organization_coordinator_url: string;
}

export interface ThisCampaignResponse {
  count: number;
  next: string;
  previous: string;
  results: Campaign[];
}
