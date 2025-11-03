
export enum Tab {
  InvoiceAnalyzer = 'Invoice Analyzer',
  ImageGenerator = 'Image Generator',
  TaxChat = 'Tax Chat',
}

export interface LineItem {
  description: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface ExtractedInvoiceData {
  vendor_name: { value: string; explanation: string };
  invoice_number: { value: string; explanation: string };
  invoice_date: { value: string; explanation: string };
  total_amount: { value: number; explanation: string };
  line_items: { value: LineItem[]; explanation: string };
}
