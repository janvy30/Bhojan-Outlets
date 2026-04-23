import BASE_URL  from '../../../config/api';

const API = BASE_URL;

export interface ApiMenuItem {
  id: number;
  name: string;
  price: number;
  category_id: number;
  category_name: string;
  veg_type: string;
  image?: string;
  image_uris?: string[];
  is_available: boolean;
  add_ons?: Array<{ id: number; name: string; price: number }>;
}

export async function fetchMenuItems(orderType?: string): Promise<ApiMenuItem[]> {
  const url = orderType ? `${API}/ordermenu?order_type=${encodeURIComponent(orderType)}` : `${API}/ordermenu/`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch menu: ${res.status}`);
  }
  return res.json();
}
