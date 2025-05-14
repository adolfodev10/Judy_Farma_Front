import { ProductRegisterPage } from "@/app/pages/registerProduct";
import { productRoutes } from "@/modules/services/api/routes/product";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

export const Begin = () => {
  const { user } = useAuthStore();
  const user_id = user?.id_user ?? "";

  const queryClient = useQueryClient();
  const [editingProduct, setEditingProduct] = useState<IProduct | null>(null);

  const mutation = useMutation({
    mutationFn: async (p: IProduct) => {
      if (p.id_product) {
        return await productRoutes.updateProduct(p.id_product, p);
      } else {
        return await productRoutes.createProduct(p);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast.success("Produto criado com sucesso!");
      setEditingProduct(null);
    },
    onError: () => {
      toast.error("Erro ao criar produto !");
    },
  });

  const handleSave = async (p: IProduct) => {
    const { id_product } = p;

    const changedFields = editingProduct
      ? getChangeFields(editingProduct, p)
      : p;
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    await mutation.mutate({ id_product, ...changedFields, user_id });
  };

  const getChangeFields = (original: IProduct, updated: IProduct) => {
    const changeFields: Partial<IProduct> = {};
    for (const key in updated) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      // @ts-ignore
      if (updated[key] !== original[key]) {
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        changeFields[key] = updated[key];
      }
    }
    return changeFields;
  };

  return (
    <div className="overflow-x-auto animate-fadeIn">
      <ProductRegisterPage
        product={editingProduct}
        isLoading={mutation.isPending}
        onSave={handleSave}
      />
    </div>
  );
};
