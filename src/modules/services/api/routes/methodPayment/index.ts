import { api } from "@/modules/axios";

interface IPaymentMethod {
    id: string;
    description: string;
    product_id: string;
    product: any[];
    methodPayment: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
    created_at: string;
    update_at: string;
}

class MethodPaymentRoutes {
    async createClient(c: IPaymentMethod) {
        const response = await api.post<IPaymentMethod>("/venda/create", c);
        return response.data;
    }
    async getAll() {
        const { data } = await api.get("/venda/getAll");
        return data;
    }

    async updateClient(id_client: string, c: IPaymentMethod) {
        const { data } = await api.put<IPaymentMethod>(`/client/update/${id_client}`, c);
        return data;
    }

    async deleteClient(id: string) {
        const { data } = await api.delete<IPaymentMethod>(`/client/delete/${id}`);
        return data;
    }
}

export const methodPaymentRoutes = new MethodPaymentRoutes();