import { api } from "@/modules/axios";

interface IClient {
    id?: string;
    name?: string;
    telefone?: string;
}

class ClientRoutes {
    async createClient(c: IClient) {
        const response = await api.post<IClient>("/client/create", c);
        return response.data;
    }
    async getAll() {
        const { data } = await api.get("/client/getAll");
        return data;
    }

    async updateClient(idClient: string, c: IClient) {
        const { data } = await api.put<IClient>(`/client/update/${idClient}`, c);
        console.log("Data: ",c);
        return data;
    }

    async deleteClient(id: string) {
        const { data } = await api.delete<IClient>(`/client/delete/${id}`);
        return data;
    }
}

export const clientRoutes = new ClientRoutes();