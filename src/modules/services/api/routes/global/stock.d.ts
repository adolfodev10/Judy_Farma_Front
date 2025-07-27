interface Stock {
    // eslint-disabled-next-line @typescript-eslint/no-explicity-any
    id_stock: string;
    name: string;
    description?: string;
    quantity: string;
    price: string;
    date_validate: Date;
    status?: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;
    user_id:string;
}

interface StockToCreate {
    id_stock?: string;
    name: string;
    description?: string;
    quantity: string;
    price: string;
    date_validate: Date;
    status?: string;
    created_at: string;
    updated_at: string;
}