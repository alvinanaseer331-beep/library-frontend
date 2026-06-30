export type UserRole = "member" | "admin";

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

export interface MessageResponse {
  message: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface Book {
  id: number;
  title: string;
  isbn: string | null;
  description: string | null;
  language: string | null;
  total_copies: number;
  available_copies: number;
  published_year: number | null;
  category_id: number | null;
  author_id: number | null;
  publisher_id: number | null;
  created_at: string;
  updated_at: string;
  category_name: string | null;
  author_name: string | null;
  publisher_name: string | null;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Author {
  id: number;
  name: string;
  bio: string | null;
  created_at: string;
}

export interface Publisher {
  id: number;
  name: string;
  address: string | null;
  contact: string | null;
  created_at: string;
}

export type BorrowStatus = "active" | "returned";

export interface Borrow {
  id: number;
  user_id: number;
  book_id: number;
  borrowed_at: string;
  due_date: string;
  returned_at: string | null;
  status: BorrowStatus;
  book_title: string;
  username: string;
}

export type ReservationStatus = "active" | "expired" | "cancelled";

export interface Reservation {
  id: number;
  user_id: number;
  book_id: number;
  reserved_at: string;
  expires_at: string;
  status: ReservationStatus;
  book_title: string;
  username: string;
}

export interface Fine {
  id: number;
  borrow_id: number;
  user_id: number;
  amount: number;
  reason: string;
  paid: boolean;
  paid_at: string | null;
  created_at: string;
  username: string;
}

export interface DashboardStats {
  total_books: number;
  total_users: number;
  active_borrows: number;
  overdue_borrows: number;
  active_reservations: number;
  unpaid_fines: number;
  total_fine_amount: number;
  available_books: number;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

export interface Review {
  id: number;
  user_id: number;
  book_id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  updated_at: string;
  username: string;
  book_title: string;
}

export interface ReportResponse<T> {
  items: T[];
  total: number;
}
