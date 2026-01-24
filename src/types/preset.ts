// Full preset data including all settings
export interface PresetData {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;

  // Template settings
  currency: string;
  dateFormat: string;
  taxEnabled: boolean;
  taxLabel: string;
  discountEnabled: boolean;
  discountLabel: string;
  poEnabled: boolean;
  shadingEnabled: boolean;
  shadingColor: string;
  tableBordersEnabled: boolean;
  paperTextureEnabled: boolean;

  // Company info
  from: string;
  billedTo: string;
  invoiceDate: string;

  // Payment details (stored as JSON)
  paymentDetails: Record<string, string>;

  // Default notes
  notes: string;

  // Invoice-level field values (invoice number, due date, etc.)
  invoiceFields: Record<string, string>;

  // Line items
  rows: Array<{
    description: string;
    quantity: string;
    price: string;
  }>;
}

// Minimal preset data for list display
export interface PresetListItem {
  id: string;
  name: string;
  isDefault: boolean;
  currency: string;
  from: string;
  createdAt: string;
  updatedAt: string;
}

// Data to create a new preset
export interface CreatePresetInput {
  name: string;
  isDefault?: boolean;
  currency: string;
  dateFormat: string;
  taxEnabled: boolean;
  taxLabel: string;
  discountEnabled: boolean;
  discountLabel: string;
  poEnabled: boolean;
  shadingEnabled: boolean;
  shadingColor: string;
  tableBordersEnabled: boolean;
  paperTextureEnabled: boolean;
  from: string;
  billedTo: string;
  invoiceDate: string;
  paymentDetails: Record<string, string>;
  notes: string;
  invoiceFields: Record<string, string>;
  rows: Array<{
    description: string;
    quantity: string;
    price: string;
  }>;
}

// Data to update an existing preset
export interface UpdatePresetInput {
  name?: string;
  isDefault?: boolean;
  currency?: string;
  dateFormat?: string;
  taxEnabled?: boolean;
  taxLabel?: string;
  discountEnabled?: boolean;
  discountLabel?: string;
  poEnabled?: boolean;
  shadingEnabled?: boolean;
  shadingColor?: string;
  tableBordersEnabled?: boolean;
  paperTextureEnabled?: boolean;
  from?: string;
  billedTo?: string;
  invoiceDate?: string;
  paymentDetails?: Record<string, string>;
  notes?: string;
  invoiceFields?: Record<string, string>;
  rows?: Array<{
    description: string;
    quantity: string;
    price: string;
  }>;
}
