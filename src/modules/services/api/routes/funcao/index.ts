import { api } from "../../axios";

function isValidUUID(uuid: string) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}


class FuncaoRoutes {
  async create(funcao: FuncaoToCreate) {
    const { data } = await api.post<Funcao>("/funcao/create", funcao);
    return Array.isArray(data.funcao) ? data.funcao : []
  }

  async getAll() {
    const { data } = await api.get<FuncaoToGetAll>("/funcao/getAll");
    return data.funcoes
  }

  async getAllNotAdmin() {
    const { data } = await api.get<FuncaoToGetAll>("/funcao/getAllNotAdmin");
    return data.funcoes;
  }

  async getById(id: string) {
    if (!id || !isValidUUID(id)) {
      throw new Error("ID inválido. O ID precisa ser um UUID.");
    }
    const { data } = await api.get<FuncaoById>(`/funcao/${id}`);
    // return Array.isArray(data.entity) ? data.entity : []
    return data.funcao
  }

  async getFuncaoByName(name: string) {
    const { data } = await api.get(`/funcao/getByname/${name}`);
    return data;
  }

}

export const funcaoRoutes = new FuncaoRoutes();