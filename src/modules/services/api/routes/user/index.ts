import { api } from "../../axios"

class UserRoutes {
    async createUser(userData: {
         name: string;
        email: string;
        senha: string;
        phone_number?: string;
        born: Date;
        funcao_id:string;
        user_status: "ACTIVO" | "INACTIVO";
    }) {
        const payload = {
             name: userData.name,
            email: userData.email,
            senha: userData.senha,
            phone_number: userData.phone_number,
            born: userData.born,
            funcao_id: userData.funcao_id,
            user_status: userData.user_status,
            avatar: ""
        }
        const {data} = await api.post("/user/create", payload);
        return data;
    }

    async getAllUser() {
        const { data } = await api.get<User>("/user");
        return Array.isArray(data) ? data : [];
    }

    async getUserById(id: string) {
        const { data } = await api.get<User>(`/user/${id}`);
        return data;
    }

    async getUserByFuncao(funcao: string) {
        const { data } = await api.get<User>(`/user/funcao/${funcao}`);
        return data;
    }

    async editUser(userId: string, user: UserToEdit) {
        const { data } = await api.put<User>(`/user/edit/${userId}`, user);
        return Array.isArray(data) ? data : [];
    }

    async deleteUser(userId: string) {
        const { data } = await api.delete<User>(`/user/delete/${userId}`);
        return Array.isArray(data) ? data : [];
    }

    async getAllAdmin() {
        const { data } = await api.get<User[]>("/user/getAllAdmin");
        return Array.isArray(data) ? data : [];
    }
}

export const userRoutes = new UserRoutes();
