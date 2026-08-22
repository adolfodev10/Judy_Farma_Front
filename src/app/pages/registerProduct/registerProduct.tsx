import { productRoutes } from "@/modules/services/api/routes/product";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

type Product = {
    id: string;
    nameProduct: string;
    price: number;
    description: string;
};

type ListProductProps = {
    products: Product[];
    onUpdate: () => void;
}

export const ProductRegister = ({ products, onUpdate }: ListProductProps) => {
    const queryClient = useQueryClient();
    const [localProducts, setLocalProducts] = useState<Product[]>(products);

    // ===== BUSCAR PRODUTOS =====
    const { data: registerProduct, isLoading } = useQuery({
        queryKey: ["registerProduct"],
        queryFn: async () => {
            const response = await productRoutes.getAll(); // ou o método correto
            return response;
        }
    });

    // ===== CRIAR PRODUTO =====
    const handleCreateProduct = async (productData: Omit<Product, 'id'>) => {
        try {
            const response = await productRoutes.createProduct(
                productData as unknown as Parameters<typeof productRoutes.createProduct>[0]
            );
            toast.success("Produto criado com sucesso!");
            queryClient.invalidateQueries({ queryKey: ["registerProduct"] });
            onUpdate();
            return response;
        } catch (error) {
            console.error("Erro ao criar produto:", error);
            toast.error("Erro ao criar produto!");
            throw error;
        }
    };

    // ===== DELETAR PRODUTO =====
    const handleDelete = async (id: string) => {
        try {
            await productRoutes.deleteProduct(id);
            toast.success("Produto eliminado com sucesso!");
            queryClient.invalidateQueries({ queryKey: ["registerProduct"] });
            onUpdate();
        } catch (error) {
            console.error("Erro ao eliminar produto:", error);
            toast.error("Erro ao eliminar produto!");
        }
    };

    // ===== EDITAR PRODUTO =====
    const handleEditProduct = async (id: string, productData: Partial<Product>) => {
        try {
            const response = await productRoutes.updateProduct(
                id,
                productData as unknown as Parameters<typeof productRoutes.updateProduct>[1]
            );
            toast.success("Produto atualizado com sucesso!");
            queryClient.invalidateQueries({ queryKey: ["registerProduct"] });
            onUpdate();
            return response;
        } catch (error) {
            console.error("Erro ao atualizar produto:", error);
            toast.error("Erro ao atualizar produto!");
            throw error;
        }
    };

    if (isLoading) {
        return <div className="text-center py-4">Carregando produtos...</div>;
    }

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nome
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Preço
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Descrição
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Acções
                        </th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y items-center text-center divide-gray-200">
                    {localProducts && localProducts.length > 0 ? (
                        localProducts.map((p) => (
                            <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {p.nameProduct}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {new Intl.NumberFormat('pt-AO', {
                                        style: 'currency',
                                        currency: 'AOA'
                                    }).format(p.price)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {p.description}
                                </td>
                                <td className="flex m-auto py-4 text-center justify-center items-center space-x-2">
                                    <button
                                        className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded-md text-sm transition-colors"
                                        onClick={() => handleEditProduct(p.id, p)}
                                    >
                                        Editar
                                    </button>
                                    <button
                                        type="button"
                                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-md text-sm transition-colors"
                                        onClick={() => handleDelete(p.id)}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                Nenhum produto cadastrado
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};