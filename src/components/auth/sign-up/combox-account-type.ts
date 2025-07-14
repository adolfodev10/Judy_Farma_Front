import { funcaoRoutes } from "@/modules/services/api/routes/funcao";

export async function fetchAccountTypes(){
    const data = await funcaoRoutes.getAllNotAdmin();

    const filteredFuncoes = data
    const ACCOUNT_TYPES = Array.isArray(filteredFuncoes) && filteredFuncoes.map((funcao)=> ({
        label: funcao.name_funcao,
        value: funcao.id_funcao
    }));

    return ACCOUNT_TYPES;
}