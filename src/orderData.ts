// Mock order data — used exactly as provided in the brief. No backend, no API.
export interface OrderInfo {
  status: string;
  message: string;
}

export const ORDERS: Record<string, OrderInfo> = {
  "111": { status: "Shipped", message: "Arriving tomorrow" },
  "222": { status: "Processing", message: "Ships within 24 hours" },
  "333": { status: "Delivered", message: "Delivered" },
};
