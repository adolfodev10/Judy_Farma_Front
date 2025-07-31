import { api } from "@/modules/axios";

interface IProducts {
    name_product?: string;
    description: string;
    price: string;
    quantity: string;
    date_validate: Date;
    date_venda?: Date;
    logo: string | null;
    status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;

}
class ProductRoutes {
    async createProduct(p: IProduct) {
        const response = await api.post<IProduct>("/product/create", p);
        return response.data;
    }


    async getAll() {
        const { data } = await api.get("/product/getAll");
        return data;
    }

    async getAllProductTheVenda() {
        const { data } = await api.get<IProduct[]>("/product/getAllProductTheVenda");
        return data;
    }
    async getAllProduct(filters?: { category?: string; minPrice?: string; maxPrice?: string; name?: string }) {
        const params = new URLSearchParams(filters || {}).toString();
        const response = await api.get<IProduct[]>(`/product/getAll?${params}`);
        return response.data;
    }

    async getAllProductSupport() {
        const { data } = await api.get<IProduct[]>("/product/getAllProductSupport");
        return data;
    }

    async getAllProductActiveAndInactive() {
        const { data } = await api.get<IProduct>("/product/getAllActiveAndInactive");
        return data;
    }

    async getProductIdOnUser(userId: string) {
        const { data } = await api.get<IProduct>(`/product/getProductIdOnUser/${userId}`);
        return data;
    }

    async updateProduct(productId: string, product: IProducts) {
        const { data } = await api.put<IProduct>(`/product/edit/${productId}`, product);
        return data;
    }

    async deleteProduct(productId: string) {
        const { data } = await api.delete<IProduct>(`/product/delete/${productId}`);
        return data;
    }

    async getAllProductInactive() {
        const { data } = await api.get<IProduct>("/product/getAllInactive");
        return data;
    }

    async getAllProductPending() {
        const response = await api.get<IProduct>("/product/getAllProductPending");
        return response.data;
    }

    async getAllProductRejected() {
        const response = await api.get<IProduct>("/product/getAllProductRejected");
        return response.data;
    }

    async getAllProductApproved() {
        const response = await api.get<IProduct>("/product/getAllProductApproved");
        return response.data;
    }

    async changeApproval(productId: string, approval: "APPROVED" | "PENDING" | "REJECTED") {
        const { data } = await api.put(`/product/change-approval/${productId}`, { approval });
        return data;
    }

    async getProductById(productId: string) {
        const response = await api.get(`/product/${productId}`);
        return response.data;
    }

    async getProductsByBusiness(businessId: string) {
        const response = await api.get<IProduct>(`/product/get-by-business-id/${businessId}`);
        return response.data;
    }

    async getProductByName(name: string) {
        const response = await api.get<IProduct>(`/product/getProductByName/${name}`);
        return response.data;
    }

    async getRelationedProduct(id_category: string) {
        const response = await api.get<IProduct[]>(`/product/relationedProduct/${id_category}`)
        return response.data
    }

    async getProductsWhenCategory(categoryId: string) {
        const response = await api.get<IProduct[]>(`/product/category/${categoryId}`);
        return response.data;
    }

    async getProductsApprovedOrPendingByBusiness(businessId: string) {
        const response = await api.get<IProduct[]>(`/product/aprovedd-or-pending-by-business-id/${businessId}`);
        return response.data;
    }

    async getProfitByMonth() {
        const { data } = await api.get(`/product/getProfitByMonth`);
        return data;
    }
}

export const productRoutes = new ProductRoutes();