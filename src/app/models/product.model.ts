export interface Product {
  id: string;
  name: string;
  price: number;
  quantity: number;
  category: string;
  image: string;
  status: 'active' | 'inactive' | 'discontinued';
  createdAt: Date | string;
  updatedAt: Date | string;
}
