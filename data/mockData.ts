/**
 * mockData.js - Mock Data for Testing and Development
 * 
 * Contains:
 * - MOCK_TABLES: Sample table data for dine-in service
 * - MOCK_MENU: Sample menu items with prices, categories, types
 * - CATEGORIES: List of menu categories
 */

/**
 * Mock Tables Data
 * Generates 12 tables with random occupied/vacant status
 */
export interface TableData {
  id: number;
  status: 'vacant' | 'occupied';
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  type: 'veg' | 'non-veg' | 'vegan';
  image: string;
  addOns?: {
    id: string;
    name: string;
    price: number;
  }[];
}

export const MOCK_TABLES: TableData[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  status: Math.random() > 0.6 ? 'occupied' : 'vacant'
}));

/**
 * Mock Menu Items
 * Each item contains:
 * - id: Unique identifier
 * - name: Item name
 * - price: Price in rupees
 * - category: Category for filtering
 * - type: 'veg' or 'non-veg'
 * - image: Image URL from Unsplash
 * - addOns: Optional additional items with prices
 */
export const MOCK_MENU: MenuItem[] = [
  {
    id: '1',
    name: 'Butter Chicken',
    price: 390,
    category: 'Recommended',
    type: 'non-veg',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398',
    addOns: []
  },
  {
    id: '2',
    name: 'Paneer Tikka',
    price: 280,
    category: 'Starters',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1599487405270-8940b1f1e737',
    addOns: []
  },
  {
    id: '3',
    name: 'Chicken Biryani',
    price: 380,
    category: 'Main Course',
    type: 'non-veg',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8',
    addOns: [{ id: 'a1', name: 'Extra Egg', price: 20 }]
  },
  {
    id: '4',
    name: 'Tandoori Roti',
    price: 30,
    category: 'Main Course',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d',
    addOns: []
  },
  {
    id: '5',
    name: 'Paneer Butter Masala',
    price: 320,
    category: 'Recommended',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1606755962771-3a8f2f7a345b',
    addOns: []
  },
  {
    id: '6',
    name: 'Chicken 65',
    price: 240,
    category: 'Starters',
    type: 'non-veg',
    image: 'https://images.unsplash.com/photo-1608177074776-7aee37f6b692',
    addOns: []
  },
  {
    id: '7',
    name: 'Dal Makhani',
    price: 220,
    category: 'Main Course',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1604908811623-799b0cc7b46a',
    addOns: []
  },
  {
    id: '8',
    name: 'Masala Chai',
    price: 60,
    category: 'Beverages',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1528825871115-3581a5387919',
    addOns: []
  },
  {
    id: '9',
    name: 'Mango Lassi',
    price: 100,
    category: 'Beverages',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141',
    addOns: []
  },
  {
    id: '10',
    name: 'Naan',
    price: 35,
    category: 'Main Course',
    type: 'veg',
    image: 'https://images.unsplash.com/photo-1608297960377-3df6f8d04d4c',
    addOns: []
  }
];

/**
 * Menu Categories
 * Used for category tabs and menu filtering
 */
export const CATEGORIES = [
  'Recommended',
  'Starters',
  'Main Course',
  'Beverages'
];
