export type Product = {
  id: number;
  name: string;
  volume: string;
  per_box: number;
  price: number;
  wholesale_price: number;
  image_url: string;
};

export type CatalogSeries = {
  id: number;
  slug: string;
  title: string;
  nav_label: string;
  products: Product[];
};

export type OrderMode = "retail" | "wholesale";

export type OrderCreateInput = {
  request_id: string;
  mode: OrderMode;
  items: {
    product_id: number;
    quantity: number;
  }[];
  city: string;
  address: string;
  customer_name: string;
  full_name: string;
  cdek_address: string;
  phone: string;
};

export type OrderItem = {
  product_id: number;
  product_name: string;
  product_volume: string;
  per_box: number;
  retail_price: number;
  unit_price: number;
  quantity: number;
  unit: "шт" | "короб";
  line_total: number;
};

export type OrderSuccess = {
  ok: true;
  order_id: string;
  order_number: string;
  zone: "kemerovo" | "cdek";
  phone: string;
  mode: OrderMode;
  total: number;
  items: OrderItem[];
  message: string;
  share_url: string;
  max_delivered: boolean;
  max_bot_url: string | null;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  request_id: string;
  product_id: number;
  product_name: string;
  product_volume: string;
  product_price: number;
  city: string;
  delivery_zone: "kemerovo" | "cdek";
  address: string | null;
  customer_name: string | null;
  full_name: string | null;
  cdek_address: string | null;
  phone: string;
  mode: OrderMode;
  total: number;
  items: OrderItem[];
  message: string;
  status: "new" | "contacted" | "completed";
  max_delivered: boolean;
  max_error: string | null;
  created_at: string | null;
  updated_at: string | null;
};

export type OrderStatusCounts = {
  new: number;
  contacted: number;
  completed: number;
};

export type AdminProductCreateInput = {
  series_id: number | null;
  new_series_title: string | null;
  name: string;
  volume: string;
  per_box: number;
  price: number;
  wholesale_price: number;
  image_url: string;
};

export type AdminProductCreateResult = {
  ok: true;
  product: Product;
  series: {
    id: number;
    slug: string;
    title: string;
    nav_label: string;
  };
};
