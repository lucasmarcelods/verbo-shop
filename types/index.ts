// Perfis de acesso do sistema
export type UserRole = 'admin' | 'seller' | 'customer';

// Formas de pagamento aceitas
export type PaymentMethod = 'cash' | 'card' | 'pix';

// Tipos de movimentação de estoque
export type MovementType = 'entry' | 'exit' | 'adjustment';

// Entidade: Usuário
export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  created_at: string;
}

// Entidade: Categoria
export interface Category {
  id: string;
  name: string;
}

// Entidade: Livro
export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  isbn?: string;
  price: number;
  cover_url?: string;
  description?: string;
  category_id: string;
  is_active: boolean;
  created_at: string;
  category?: Category;
}

// Entidade: Estoque
export interface Stock {
  id: string;
  book_id: string;
  quantity: number;
  min_quantity: number;
  updated_at: string;
  book?: Book;
}

// Entidade: Venda (cabeçalho)
export interface Sale {
  id: string;
  seller_id: string;
  customer_id?: string;
  total_amount: number;
  payment_method: PaymentMethod;
  notes?: string;
  created_at: string;
  seller?: User;
  customer?: User;
  items?: SaleItem[];
}

// Entidade: Item da venda
export interface SaleItem {
  id: string;
  sale_id: string;
  book_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  book?: Book;
}

// Entidade: Movimentação de estoque
export interface StockMovement {
  id: string;
  book_id: string;
  type: MovementType;
  quantity: number;
  reason: string;
  sale_id?: string;
  created_by: string;
  created_at: string;
  book?: Book;
  creator?: User;
}
