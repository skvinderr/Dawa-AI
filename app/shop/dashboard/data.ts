export interface StoreOption {
  id: string;
  name: string;
  type: string;
  area: string;
  address: string;
  phone: string;
}

export interface InventoryItem {
  id: string;
  storeId: string;
  medicineId: string;
  brandName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: number;
  mrp: number;
  sellingPrice: number;
  quantity: number;
  batchNo: string;
  expiryDate: string;
  isJanAushadhi: boolean;
  salts: { name: string; strength: string }[];
}

export interface OrderItem {
  id: string;
  brandName: string;
  dosageForm: string;
  quantity: number;
  unitPrice: number;
  isJanAushadhi: boolean;
}

export interface CustomerOrder {
  id: string;
  status: string;
  mode: string;
  createdAt: string;
  totalPaid: number;
  savings: number;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
}

export interface DemandItem {
  name: string;
  medicineId: string | null;
  searchCount: number;
  distanceKm: number;
  trend: string;
  isTrendUp: boolean;
  stocksThis: boolean;
  currentStock: number;
}

export interface UnmetDemandItem {
  id: string;
  medicineName: string;
  salt: string;
  citizensWaiting: number;
  area: string;
  urgency: string;
  note: string;
}

export interface NearExpiryItem {
  id: string;
  medicineId: string;
  brandName: string;
  batchNo: string;
  expiryDate: string;
  quantity: number;
  daysLeft: number;
  sellingPrice: number;
  suggestedDiscountPercent: number;
  suggestedDiscountedPrice: number;
}

export interface DashboardData {
  demandPanel: {
    timeframe: string;
    radiusKm: number;
    totalSearchesAnalyzed: number;
    items: DemandItem[];
  };
  unmetDemand: UnmetDemandItem[];
  stockHealth: {
    lowStockCount: number;
    lowStockItems: any[];
    outOfStockCount: number;
    outOfStockItems: any[];
    nearExpiryCount: number;
    nearExpiryItems: NearExpiryItem[];
  };
  revenueSnapshot: {
    totalRevenue: number;
    totalOrdersCount: number;
    totalSavingsGiven: number;
    chartData: { date: string; revenue: number; orders: number; savings: number }[];
  };
}

export interface RestockItem {
  id: string;
  name: string;
  searchCount?: number;
  currentStock?: number;
  reason: string;
  addedAt: string;
}

export async function loadDashboard(storeId: string) {
  const query = new URLSearchParams({ storeId });
  const [stock, sales, dashboard] = await Promise.all(
    ["inventory", "orders", "dashboard"].map(async resource => {
      const response = await fetch(`/api/shop/${resource}?${query}`);
      if (!response.ok) throw new Error("Store information unavailable");
      const data = await response.json();
      if (!data.success) throw new Error("Store information unavailable");
      return data;
    })
  );
  return { inventory: stock.inventory as InventoryItem[], orders: sales.orders as CustomerOrder[],
    dashboard: dashboard as DashboardData };
}
