interface IProduct {
  // eslint-disabled-next-line @typescript-eslint/no-explicity-any
  id_product: string;
  name_product: string;
  description?: string;
  user_id: string;
  logo?: string | null;
  created_at: string;
  updated_at: string;
  date_validate: Date;
  date_venda?: Date;
  price: string;
  quantity: string
  status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
}

interface IProductToCreate {
  user_id?: string
  category_id: string
  subctegory_id: string
  name_product: string
  description: string
  quantity: string
  image: string
  price: string
  business_id?: string
  is_listed?: boolean
  date_validate: string;
  date_venda?: Date;


}


