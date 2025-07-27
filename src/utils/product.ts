interface IProduct {
    id_product: string;
    name_product: string;
    price: string;
    quantity: string;
    description?: string;
    created_at: string;
    date_validate: Date;
    user_id: string;
}

interface Product {
    id_product: string;
    name_product: string;
    description: string;
    user_id: string;
    price: string;
    quantity: string;
    date_validate: Date;
    status: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;
    logo?: string | null;
    vendas?: {
        id_venda: string;
        name_venda: string;
        quantity: string;
        date_validate: string;
        price: string;
        description: string;
        user_id: string;
        product_id: string;
        created_at: string;
        updated_at: string;
    }[];
}
