export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDto {
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface UpdateCategoryDto extends CreateCategoryDto {}
