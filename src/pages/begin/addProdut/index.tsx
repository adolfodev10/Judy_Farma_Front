import { ProductRegisterPage } from "@/app/pages/registerProduct";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useState } from "react";
import { toast } from "sonner";

interface Product {
  id_product: string;
  name_product: string;
  description: string;
  price: string;
  quantity: string;
  date_validate: string;
  logo: string | null;
  status: "VENDIDO" | "NAO_VENDIDO";
  created_at: string;
  updated_at: string;
}

export const Begin = () => {
  const [produtos, setProdutos] = useState<Product[]>([]);

  const fecthProducts = async () => {
    try {
      const response = await productRoutes.getAll();
      setProdutos(response.data);
    } catch (error) {
      console.log("Erro ao buscar produtos", error);
      toast.error("Erro ao buscar produtos");
    }
  };
  return (
    <>
      <ProductRegisterPage produtos={produtos} onUpdate={fecthProducts} />
    </>
  );
};
