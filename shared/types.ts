export type UserRole = 'customer' | 'dealer' | 'admin';

export type DealerStatus = 'pending' | 'approved' | 'rejected';

export type ProductCategory =
  | 'Purifiers'
  | 'Dispensers'
  | 'Pumps'
  | 'Filters'
  | 'Spares';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  shortDesc: string;
  description: string;
  retailPrice: number; // INR
  dealerPrice: number; // INR wholesale
  mrp: number; // INR strikethrough
  minDealerQty: number; // MOQ for dealers
  stock: number;
  rating: number;
  reviewsCount: number;
  warranty: string;
  capacity?: string;
  imageKey: string; // matches filename stem in products/
  imageUrl: string; // local /products/... or remote Cloudinary/ImgBB URL
  specs: Record<string, string>;
  featured?: boolean;
  tags: string[];
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  dealerStatus?: DealerStatus;
  businessName?: string;
  gstNumber?: string;
  referralCode: string;
  referredBy?: string;
  referralCredits: number;
  fcmToken?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  category: ProductCategory;
  imageKey: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export interface DeliveryAddress {
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  role: 'customer' | 'dealer';
  businessName?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  referralCodeUsed?: string;
  deliveryFee: number;
  total: number;
  paymentMethod: 'razorpay_test' | 'cod';
  paymentId?: string;
  paymentStatus: 'paid' | 'pending';
  status: OrderStatus;
  address: DeliveryAddress;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type ServiceType =
  | 'Installation'
  | 'Filter Replacement'
  | 'RO Repair'
  | 'AMC Plan'
  | 'TDS Check';

export type ServiceStatus =
  | 'requested'
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface ServiceBooking {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userPhone: string;
  serviceType: ServiceType;
  productModel: string;
  preferredDate: string;
  timeSlot: string;
  address: string;
  issueNotes: string;
  status: ServiceStatus;
  technicianName?: string;
  createdAt: string;
  updatedAt: string;
}
