import { api } from "@/modules/axios";

class StockRoutes {

    async createProduct(p: IProduct) {
        const response = await api.post<IProduct>("/stock/create", p);
        return response.data;
    }

    async getAll() {
        const { data } = await api.get("/stock/getAll");
        return data;
    }

    async deleteProduct(productId: string) {
        const { data } = await api.delete<IProduct>(`/stock/delete/${productId}`);
        return data;
    }

    async updateProduct(productId: string, p: IProduct) {
        const { data } = await api.put<IProduct>(`/stock/update/${productId}`, p);
        return data;
    }
}
export const stockRoutes = new StockRoutes();