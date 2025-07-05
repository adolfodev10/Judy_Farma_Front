import { api } from "../../axios";

interface IVendaToCreate {
    description: string;
    product_id: string;
    user_id: string;
    cliente_id: string;
    usersId_user: string;
    created_at: string;
}


class VendaRoutes {
    async createVenda(p: IVendaToCreate) {
        const formData = new FormData();

        formData.append("description", p.description)
        formData.append("product_id", p.product_id)
        formData.append("user_id", p.user_id)
        formData.append("cliente_id", p.cliente_id)
        formData.append("usersId_user", p.usersId_user);
        formData.append("created_at", p.created_at);

        const response = await api.post("/venda/create", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            }
        })
        return response.data;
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