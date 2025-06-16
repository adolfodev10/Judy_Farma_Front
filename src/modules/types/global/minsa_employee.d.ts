type MinsaEmployee = {
    id: string;
    nome: string;
    n_telefone: string;
    id_funcao: string;
    n_bi?: string | null;
    email: string | null;
    funcao: MinsaRole | null;
    foto: string | null;
    foto_original: string | null;
    numero_cartao: string | null;
};

type MinsaEmployeeToken = MinsaEmployee & { token: string };

type MinsaEmployeeToCreate = Omit<
MinsaEmployee,
 | "id"
 | "cargo"
 | "foto"
 | "foto_original"
 | "numero_cartao"
 | "funcao"
 | "n_bi"
 | "id_funcao"
 | "n_telefone"
 | "email"
 | "nome"
 > & {
    cargo: string;
    foto: string;
    foto_original: string;
    numero_cartao: string;
    funcao: string;
    n_bi?: string;
    id_funcao?: string;
    n_telefone?: string;
    email?: string;
    nome: string;
 }

type MinsaEmployeeToUpdate = Partial<MinsaEmployee>