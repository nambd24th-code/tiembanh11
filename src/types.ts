export enum OrderStatus {
  PENDING = 'PENDING', // Chờ xác nhận
  SHIPPING = 'SHIPPING', // Đang giao
  COMPLETED = 'COMPLETED', // Hoàn thành
  CANCELLED = 'CANCELLED' // Đã hủy
}

export enum Category {
  CAKE = 'Bánh Kem',
  SWEET_BREAD = 'Bánh Ngọt',
  BREAD = 'Bánh Mì'
}

export interface Review {
  id: string;
  userId?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  salePrice?: number;
  description: string;
  category: Category;
  images: string[];
  stock: number;
  rating: number;
  reviewsCount: number;
  reviews?: Review[];
  createdAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerName: string;
  address: string;
  phoneNumber: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface WishlistItem {
  productId: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
