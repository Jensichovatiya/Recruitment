/**
 * Website Builder — curated stock photos.
 * URLs from Unsplash (free to use, no API key needed at this scale).
 * Categorized for quick browsing in the image picker dialog.
 */

export interface StockImage {
  url: string
  thumb: string
  alt: string
}

export interface StockCategory {
  id: string
  name: string
  images: StockImage[]
}

const u = (id: string, alt: string): StockImage => ({
  url: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`,
  thumb: `https://images.unsplash.com/${id}?auto=format&fit=crop&w=400&q=70`,
  alt,
})

export const STOCK_CATEGORIES: StockCategory[] = [
  {
    id: 'business', name: 'Business',
    images: [
      u('photo-1497032628192-86f99bcd76bc', 'Modern office desk'),
      u('photo-1486406146926-c627a92ad1ab', 'Team meeting'),
      u('photo-1497366216548-37526070297c', 'Conference room'),
      u('photo-1573164713988-8665fc963095', 'Business handshake'),
      u('photo-1556761175-5973dc0f32e7', 'Working on laptop'),
      u('photo-1551836022-d5d88e9218df', 'Office workspace'),
    ],
  },
  {
    id: 'people', name: 'People',
    images: [
      u('photo-1494790108377-be9c29b29330', 'Smiling woman portrait'),
      u('photo-1500648767791-00dcc994a43e', 'Man portrait'),
      u('photo-1438761681033-6461ffad8d80', 'Young woman'),
      u('photo-1472099645785-5658abf4ff4e', 'Confident man'),
      u('photo-1544005313-94ddf0286df2', 'Smiling person'),
      u('photo-1463453091185-61582044d556', 'Professional headshot'),
    ],
  },
  {
    id: 'tech', name: 'Tech',
    images: [
      u('photo-1518770660439-4636190af475', 'Circuit board'),
      u('photo-1517694712202-14dd9538aa97', 'Code on screen'),
      u('photo-1581091226825-a6a2a5aee158', 'Working at computer'),
      u('photo-1488590528505-98d2b5aba04b', 'Laptop with code'),
      u('photo-1484417894907-623942c8ee29', 'Screen with stats'),
      u('photo-1531297484001-80022131f5a1', 'Modern laptop'),
    ],
  },
  {
    id: 'fashion', name: 'Fashion',
    images: [
      u('photo-1483985988355-763728e1935b', 'Fashion model'),
      u('photo-1539008835657-9e8e9680c956', 'Stylish outfit'),
      u('photo-1490481651871-ab68de25d43d', 'Clothing rack'),
      u('photo-1551488831-00ddcb6c6bd3', 'Folded clothing'),
      u('photo-1542060748-10c28b62716f', 'Linen fabric'),
      u('photo-1469334031218-e382a71b716b', 'Shoes on wood'),
    ],
  },
  {
    id: 'food', name: 'Food',
    images: [
      u('photo-1546069901-ba9599a7e63c', 'Healthy bowl'),
      u('photo-1565299624946-b28f40a0ae38', 'Pizza'),
      u('photo-1504674900247-0877df9cc836', 'Restaurant plate'),
      u('photo-1513104890138-7c749659a591', 'Pizza on board'),
      u('photo-1546833999-b9f581a1996d', 'Coffee cup'),
      u('photo-1551183053-bf91a1d81141', 'Pasta dish'),
    ],
  },
  {
    id: 'nature', name: 'Nature',
    images: [
      u('photo-1506744038136-46273834b3fb', 'Mountain lake'),
      u('photo-1441974231531-c6227db76b6e', 'Forest road'),
      u('photo-1470071459604-3b5ec3a7fe05', 'Snowy peak'),
      u('photo-1418065460487-3e41a6c84dc5', 'Beach sunset'),
      u('photo-1501785888041-af3ef285b470', 'Mountain valley'),
      u('photo-1426604966848-d7adac402bff', 'Lake reflection'),
    ],
  },
  {
    id: 'product', name: 'Product',
    images: [
      u('photo-1505740420928-5e560c06d30e', 'Headphones'),
      u('photo-1542291026-7eec264c27ff', 'Red sneakers'),
      u('photo-1553062407-98eeb64c6a62', 'Skincare bottle'),
      u('photo-1523275335684-37898b6baf30', 'Watch'),
      u('photo-1572635196237-14b3f281503f', 'Sunglasses'),
      u('photo-1611652022419-a9419f74343d', 'Tech accessory'),
    ],
  },
  {
    id: 'abstract', name: 'Abstract',
    images: [
      u('photo-1557682250-33bd709cbe85', 'Purple gradient'),
      u('photo-1614850715649-1d0106293bd1', 'Pink waves'),
      u('photo-1579546929518-9e396f3cc809', 'Pastel gradient'),
      u('photo-1558591710-4b4a1ae0f04d', 'Abstract paint'),
      u('photo-1614851099175-e5b30eb6f696', 'Smooth waves'),
      u('photo-1604079628040-94301bb21b91', 'Soft texture'),
    ],
  },
]

