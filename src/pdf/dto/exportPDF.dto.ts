export class ExportPdfDto {
  eventName: string;
  location: string;
  time: string;

  budgets: {
    content: string;
    quantity: number;
    unit: string;
    price: number;
    note?: string;
  }[];

  createdDate: string;
  createdBy: string;
  reviewedBy: string;
  approvedBy: string;
}
