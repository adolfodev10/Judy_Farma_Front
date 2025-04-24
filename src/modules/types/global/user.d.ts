

interface User {
    id_user: string,
    name: string,
    email: string,
    phone_number: string,
    password: string,
    avatar: string,
    born?: Date,
    id_funcao: string,
    created_at: string,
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
    avatar?: string,
    born?: string,
}

interface IImageArchive {
    id_avatar: string;
    image: string;
    user_id: string;
    created_at: string;
}