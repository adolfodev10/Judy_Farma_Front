import { api } from "../../axios";

interface IVendaToCreate {
    id?: string;
    name_product?: string;
    description?: string;
    methodPayment?: "MULTICAIXA_EXPRESS" | "CACHE" | "TPA";
    date_validate: Date;
    price: string;
    quantity: string;
    status: "VENDIDO" | "VENDENDO" | "NAO_VENDIDO" | "EXPIRADO";
    created_at: string;
    updated_at: string;
    date_venda?: Date;
    client_name?: string;
    client_telefone?: string;
    payment_details: {
        cache: number;
        tpa: number;
        total: number;
    }
}


class VendaRoutes {
    async createVenda(p: IVendaToCreate) {
        const { data } = await api.post("/venda/create", p);
        return data;
    }

    async getAll() {
        const { data } = await api.get("/venda/getAll");
        return data;
    }


    async updateVenda(vendaId: string, venda: Omit<IVenda, "id_venda" | "user_id" | "created_at" | "updated_at">) {
        const { data } = await api.put<IVenda>(`/venda/edit/${vendaId}`, venda);
        return data;
    }

    async changeApproval(vendaId: string, approval: "ACTIVO" | "INACTIVO") {
        const { data } = await api.put(`/venda/change-approval/${vendaId}`, { approval });
        return data;
    }

    async getVendaById(vendaId: string) {
        const response = await api.get(`/venda/${vendaId}`);
        return response.data;
    }
}

export const vendaRoutes = new VendaRoutes();