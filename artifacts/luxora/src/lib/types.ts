export interface Product {
  productId: string;
  name: string;
  description: string;
  category: string;
  images: string[];
  videos: string[];
  price: number;
  originalPrice?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  razorpayLink: string;
  tags: string[];
  trending: boolean;
  isNew: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL: string;
  cart: CartItem[];
  favorites: string[];
  searchHistory: string[];
  createdAt: Date;
}

export interface Order {
  orderId: string;
  userId: string;
  userName: string;
  userEmail: string;
  products: CartItem[];
  totalAmount: number;
  paymentStatus: "pending" | "paid" | "failed";
  paymentMethod: string;
  paymentId?: string;
  shippingInfo: ShippingInfo;
  createdAt: Date;
}

export interface ShippingInfo {
  name: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}
