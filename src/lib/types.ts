export type DonationStatus = 'Menunggu Verifikasi' | 'Dijemput Kurir' | 'Disalurkan';
export type ReportType = 'monthly' | 'per_donation';

export interface Donation {
  id: string;
  nama_donatur: string;
  email: string;
  no_wa: string;
  nama_barang: string;
  deskripsi: string;
  link_foto: string;
  images: string[];
  is_anonymous: boolean;
  status: DonationStatus;
  report_id: string | null;
  flag_incorrect: boolean;
  flag_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  photo_url: string;
  pdf_url: string;
  report_type: ReportType;
  created_at: string;
  updated_at: string;
}
// Insert type for donations: make some fields optional for inserts
type DonationInsert = Omit<Donation, 'id' | 'created_at' | 'updated_at'> & {
  report_id?: string | null;
  flag_incorrect?: boolean;
  flag_note?: string | null;
};

// Report insert type
type ReportInsert = Omit<Report, 'id' | 'created_at' | 'updated_at'>;

export interface Database {
  public: {
    Tables: {
      donations: {
        Row: Donation;
        Insert: DonationInsert;
        Update: Partial<Omit<Donation, 'id' | 'created_at' | 'updated_at'>>;
      };
      reports: {
        Row: Report;
        Insert: ReportInsert;
        Update: Partial<Omit<Report, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
  };
}
