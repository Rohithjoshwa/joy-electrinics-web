export type UserRole = "customer" | "admin";
export type LoginEventType = "signup" | "login" | "logout";
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Technician Assigned"
  | "In Progress"
  | "Completed"
  | "Cancelled";
export type ServiceMode = "home_service" | "shop_visit";
export type ReviewStatus = "pending" | "approved" | "rejected";
export type SmsStatus = "pending" | "sent" | "failed" | "not_configured";

export interface OpeningHourEntry {
  day: string;
  hours: string;
  closed?: boolean;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
}

export interface Profile {
  id: string;
  full_name: string;
  mobile: string;
  email: string;
  address: string | null;
  area_city: string | null;
  role: UserRole;
  is_disabled: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoginEvent {
  id: string;
  user_id: string;
  event_type: LoginEventType;
  ip_hash: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  business_name: string;
  tagline: string;
  description: string;
  primary_phone: string;
  secondary_phone: string;
  whatsapp_number: string;
  notify_number: string;
  address: string;
  maps_url: string;
  opening_hours: OpeningHourEntry[];
  social_links: SocialLinks;
  logo_url: string | null;
  product_categories: string[];
  updated_at?: string;
}

export interface ExpertProfile {
  id: number;
  name: string;
  years_experience: string;
  role_title: string;
  bio: string;
  experience_items: string[];
  photo_url: string | null;
  updated_at?: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  icon_name: string;
  image_url: string | null;
  description: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export type ProductCategory =
  | "Televisions"
  | "Smart TVs"
  | "Speakers"
  | "Home Theatre Systems"
  | "Audio Systems"
  | "Accessories";

export type ProductAvailability =
  | "Available at store"
  | "Limited stock"
  | "Order on request"
  | "Out of stock";

export interface ProductItem {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number | null;
  availability: ProductAvailability;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductEnquiry {
  id: string;
  product_id: string | null;
  product_name: string;
  category: string | null;
  user_id: string | null;
  created_at: string;
}

export interface ServiceBooking {
  id: string;
  booking_number: string;
  idempotency_key: string;
  user_id: string | null;
  full_name: string;
  mobile: string;
  alternate_phone: string | null;
  email: string | null;
  service_type: ServiceMode;
  address: string | null;
  area_city: string | null;
  service_id: string | null;
  service_name: string;
  tv_brand: string;
  tv_model: string | null;
  problem_description: string;
  preferred_date: string | null;
  time_slot: string | null;
  image_path: string | null;
  status: BookingStatus;
  assigned_technician: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReviewItem {
  id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  comment: string;
  service_name: string | null;
  status: ReviewStatus;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface NotificationLog {
  id: string;
  booking_id: string | null;
  recipient: string;
  channel: string;
  provider: string;
  message_body: string;
  status: SmsStatus;
  provider_response: Record<string, unknown> | null;
  error_message: string | null;
  attempt_count: number;
  created_at: string;
  updated_at: string;
}
