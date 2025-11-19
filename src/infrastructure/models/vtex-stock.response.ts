export class VtexStockResponse {
  Id: number;
  ProductId: number;
  NameComplete: string;
  ProductName: string;
  ProductDescription: string;
  IsActive: boolean;
  CommercialConditionId: number;
  AvailableQuantity?: number; // Added for inventory level checking
}

export class VtexPriceResponse {
  itemId: string;
  listPrice: number;
  costPrice: number;
  markup: number;
  basePrice: number;
  fixedPrices: any[];
}