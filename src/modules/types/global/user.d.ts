interface User {
    id_user: string,
    name: string,
    email: string,
    phone_number: string,
    senha: string,
    avatar: string,
    born?: Date,
    created_at: string,
    funcao_id: string,
    updated_at: string,
    user_status: "ACTIVO" | "INACTIVO",
}


interface UserAuth {
    token: string;
    user: {
        id_user: string,
        name: string,
        email: string,
        phone_number: string,
        avatar: string | null,
        born: string,
        id_funcao: string,
    }
}

interface UserToCreate {
    name: string,
    email: string,
    phone_number: string,
    password: string,
    avatar?: string,
    born: Date,
    id_funcao: string,
}

interface UserToEdit {
    name?: string,
    email?: string,
    password?: string,
    phone_number?: string,
    funcao_id?: string,
    avatar?: string,
    user_status?: "ACTIVO" | "INACTIVO",
    born?: string,
}

interface IImageArchive {
    id_avatar: string;
    image: string;
    user_id: string;
    created_at: string;
}