import { api } from "@/api/axios";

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
}
export const stockRoutes = new StockRoutes();