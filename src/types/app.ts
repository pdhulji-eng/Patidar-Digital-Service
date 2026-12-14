export type Language = 'en' | 'hi';

export type SectorId = 'mandal' | 'mandir' | 'samaj' | 'vyapar';

export type DemoTab = 'dashboard' | 'members' | 'receipt' | 'hisab';

export interface MemberRecord {
  id: string;
  name: string;
  nameHi: string;
  role: string;
  roleHi: string;
  village: string;
  phone: string;
  totalContribution: number;
}

export interface TransactionRecord {
  id: string;
  receiptNo: string;
  date: string;
  month: string;
  partyName: string;
  partyNameHi: string;
  purpose: string;
  purposeHi: string;
  type: 'income' | 'expense';
  mode: 'UPI' | 'Cash' | 'Bank';
  amount: number;
}

export interface MonthlySummary {
  month: string;
  monthHi: string;
  income: number;
  expense: number;
}

export interface SectorDemoTemplate {
  id: SectorId;
  label: string;
  labelHi: string;
  orgName: string;
  orgNameHi: string;
  location: string;
  locationHi: string;
  goalAmount: number;
  goalLabel: string;
  goalLabelHi: string;
  adminPin: string;
  members: MemberRecord[];
  transactions: TransactionRecord[];
  monthlySeries: MonthlySummary[];
}

export interface PricingTier {
  id: string;
  name: string;
  nameHi: string;
  tag: string;
  tagHi: string;
  price: string;
  priceNote: string;
  priceNoteHi: string;
  description: string;
  descriptionHi: string;
  features: string[];
  featuresHi: string[];
  recommended?: boolean;
}

export interface InquiryRecord {
  id: string;
  createdAt: string;
  orgName: string;
  sector: SectorId;
  contactName: string;
  phone: string;
  city: string;
  planId: string;
  notes: string;
}
