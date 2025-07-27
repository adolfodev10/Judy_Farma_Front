import { api } from "@/modules/axios";

class StockRoutes {

    async createProduct(p: IStock) {
        const response = await api.post<IStock>("/stock/create", p);
        return response.data;
    }

    async getAll() {
        const { data } = await api.get("/stock/getAll");
        return data;
    }

    async deleteProduct(productId: string) {
        const { data } = await api.delete<IStock>(`/stock/delete/${productId}`);
        return data;
    }

    async updateProduct(productId: string, p: IStock) {
        const { data } = await api.put<IStock>(`/stock/update/${productId}`, p);
        return data;
    }
}
export const stockRoutes = new StockRoutes();