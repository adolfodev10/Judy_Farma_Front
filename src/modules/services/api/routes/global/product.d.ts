interface IProduct {
  // eslint-disabled-next-line @typescript-eslint/no-explicity-any
  id_product: string;
  products?: any[]
  name_product: string;
  logo: string | null;
  user_id?: string;
  created_at: string;
  updated_at: string;
  // id?: string | null;

  business_id: string;
  title: string;
  description: string;
  status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
  approval: "PENDING" | "APPROVED" | "REJECTED";
  deleted_at: string;
  category_id?: string
  category_name?: string
  subctegory_id?: string
  subcategory_name?: string
  quantity: string
  price?: string;
  is_listed?: boolean;
  image?: string;
  date_validate: string;
}

interface IProductToCreate {
  user_id?: string
  category_id: string
  subctegory_id: string
  name: string
  description: string
  quantity: number
  image: string
  price: number
  business_id?: string
  is_listed?: boolean

}


