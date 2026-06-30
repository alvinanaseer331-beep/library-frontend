import type {
  Author,
  Book,
  Borrow,
  Category,
  DashboardStats,
  Fine,
  LoginResponse,
  MessageResponse,
  Notification,
  PaginatedResponse,
  Publisher,
  ReportResponse,
  Reservation,
  Review,
  User,
} from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

export function setToken(token: string): void {
  localStorage.setItem("access_token", token);
}

export function clearToken(): void {
  localStorage.removeItem("access_token");
}

type QueryParams = Record<string, string | number | boolean | undefined>;

function buildUrl(path: string, params?: QueryParams): string {
  const url = new URL(`${API_BASE}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function parseError(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail.map((e: { msg: string }) => e.msg).join(", ");
    }
    return response.statusText || "Request failed";
  } catch {
    return response.statusText || "Request failed";
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { params?: QueryParams } = {},
): Promise<T> {
  const { params, ...init } = options;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(init.headers ?? {}),
  };

  const token = getToken();
  if (token) {
    (headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path, params), {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await parseError(response));
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

// Auth
export const authApi = {
  register: (data: {
    email: string;
    username: string;
    password: string;
    full_name?: string;
  }) => request<User>("/api/auth/register", { method: "POST", body: JSON.stringify(data) }),

  login: (data: { username: string; password: string }) =>
    request<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  logout: () =>
    request<MessageResponse>("/api/auth/logout", { method: "POST" }),

  profile: () => request<User>("/api/auth/profile"),

  updateProfile: (data: {
    email?: string;
    username?: string;
    full_name?: string;
  }) =>
    request<User>("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  changePassword: (data: {
    current_password: string;
    new_password: string;
  }) =>
    request<MessageResponse>("/api/auth/change-password", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// Users (Admin)
export const usersApi = {
  list: (page = 1, page_size = 20) =>
    request<PaginatedResponse<User>>("/api/users", { params: { page, page_size } }),

  get: (id: number) => request<User>(`/api/users/${id}`),

  update: (
    id: number,
    data: Partial<{
      email: string;
      username: string;
      full_name: string;
      is_active: boolean;
      role: string;
    }>,
  ) =>
    request<User>(`/api/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/users/${id}`, { method: "DELETE" }),
};

// Books
export const booksApi = {
  list: (params?: {
    page?: number;
    page_size?: number;
    search?: string;
    category?: string;
    author?: string;
    publisher?: string;
    language?: string;
    available?: boolean;
  }) => request<PaginatedResponse<Book>>("/api/books", { params }),

  get: (id: number) => request<Book>(`/api/books/${id}`),

  create: (data: Partial<Book>) =>
    request<Book>("/api/books", { method: "POST", body: JSON.stringify(data) }),

  update: (id: number, data: Partial<Book>) =>
    request<Book>(`/api/books/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/books/${id}`, { method: "DELETE" }),
};

// Categories
export const categoriesApi = {
  list: (page = 1, page_size = 100) =>
    request<PaginatedResponse<Category>>("/api/categories", {
      params: { page, page_size },
    }),

  get: (id: number) => request<Category>(`/api/categories/${id}`),

  create: (data: { name: string; description?: string }) =>
    request<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: { name?: string; description?: string }) =>
    request<Category>(`/api/categories/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/categories/${id}`, { method: "DELETE" }),
};

// Authors
export const authorsApi = {
  list: (page = 1, page_size = 100) =>
    request<PaginatedResponse<Author>>("/api/authors", {
      params: { page, page_size },
    }),

  get: (id: number) => request<Author>(`/api/authors/${id}`),

  create: (data: { name: string; bio?: string }) =>
    request<Author>("/api/authors", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: { name?: string; bio?: string }) =>
    request<Author>(`/api/authors/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/authors/${id}`, { method: "DELETE" }),
};

// Publishers
export const publishersApi = {
  list: (page = 1, page_size = 100) =>
    request<PaginatedResponse<Publisher>>("/api/publishers", {
      params: { page, page_size },
    }),

  get: (id: number) => request<Publisher>(`/api/publishers/${id}`),

  create: (data: { name: string; address?: string; contact?: string }) =>
    request<Publisher>("/api/publishers", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (
    id: number,
    data: { name?: string; address?: string; contact?: string },
  ) =>
    request<Publisher>(`/api/publishers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/publishers/${id}`, { method: "DELETE" }),
};

// Borrow
export const borrowApi = {
  borrow: (book_id: number) =>
    request<Borrow>("/api/borrow", {
      method: "POST",
      body: JSON.stringify({ book_id }),
    }),

  list: (page = 1, page_size = 20) =>
    request<PaginatedResponse<Borrow>>("/api/borrow", {
      params: { page, page_size },
    }),

  myBooks: (page = 1, page_size = 20) =>
    request<PaginatedResponse<Borrow>>("/api/borrow/my-books", {
      params: { page, page_size },
    }),

  get: (id: number) => request<Borrow>(`/api/borrow/${id}`),

  returnBook: (id: number) =>
    request<Borrow>(`/api/borrow/${id}/return`, { method: "PUT" }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/borrow/${id}`, { method: "DELETE" }),
};

// Reservations
export const reservationsApi = {
  create: (book_id: number) =>
    request<Reservation>("/api/reservations", {
      method: "POST",
      body: JSON.stringify({ book_id }),
    }),

  list: (page = 1, page_size = 20) =>
    request<PaginatedResponse<Reservation>>("/api/reservations", {
      params: { page, page_size },
    }),

  get: (id: number) => request<Reservation>(`/api/reservations/${id}`),

  cancel: (id: number) =>
    request<MessageResponse>(`/api/reservations/${id}`, {
      method: "DELETE",
    }),
};

// Fines
export const finesApi = {
  list: (params?: { page?: number; page_size?: number; paid?: boolean }) =>
    request<PaginatedResponse<Fine>>("/api/fines", { params }),

  get: (id: number) => request<Fine>(`/api/fines/${id}`),

  pay: (id: number) =>
    request<Fine>(`/api/fines/${id}/pay`, { method: "PUT" }),
};

// Dashboard
export const dashboardApi = {
  stats: () => request<DashboardStats>("/api/dashboard"),
};

// Notifications
export const notificationsApi = {
  list: (params?: {
    page?: number;
    page_size?: number;
    unread_only?: boolean;
  }) => request<PaginatedResponse<Notification>>("/api/notifications", { params }),

  create: (data: { user_id: number; title: string; message: string }) =>
    request<Notification>("/api/notifications", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  markRead: (id: number) =>
    request<Notification>(`/api/notifications/${id}/read`, {
      method: "PUT",
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/notifications/${id}`, {
      method: "DELETE",
    }),
};

// Reviews
export const reviewsApi = {
  create: (data: { book_id: number; rating: number; comment?: string }) =>
    request<Review>("/api/reviews", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: (params?: {
    page?: number;
    page_size?: number;
    book_id?: number;
    user_id?: number;
  }) => request<PaginatedResponse<Review>>("/api/reviews", { params }),

  get: (id: number) => request<Review>(`/api/reviews/${id}`),

  update: (id: number, data: { rating?: number; comment?: string }) =>
    request<Review>(`/api/reviews/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<MessageResponse>(`/api/reviews/${id}`, { method: "DELETE" }),
};

// Reports (Admin)
export const reportsApi = {
  borrowedBooks: () =>
    request<ReportResponse<Borrow>>("/api/reports/borrowed-books"),

  overdueBooks: () =>
    request<ReportResponse<Borrow>>("/api/reports/overdue-books"),

  fines: (paid?: boolean) =>
    request<ReportResponse<Fine>>("/api/reports/fines", { params: { paid } }),

  users: () => request<ReportResponse<User>>("/api/reports/users"),

  books: () => request<ReportResponse<Book>>("/api/reports/books"),
};
