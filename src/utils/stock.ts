interface Stock {
    // eslint-disabled-next-line @typescript-eslint/no-explicity-any
    id_stock: string;
    name: string;
    description?: string;
    quantity: string;
    price: string;
    date_validate: Date;
    quantity_out?: string;
    status?: "NAO_VENDIDO" | "VENDIDO" | "EXPIRADO" | "VENDENDO";
    created_at: string;
    updated_at: string;
}

interface StockTotal {
    price: string;
    quantity: string;
}

// type Stock = {
//   id_stock: string;
//   name: string;
//   price: string;
//   quantity: string;
//   description: string;
//   date_validate: Date;
//   quantity_out?: string;
//   logo?: string | null;
//   status: string;
//   created_at: string;
//   updated_at: string;
// };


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

interface IStock {
    id_stock?: string;
    name_product?: string;
    price: string;
    quantity: string;
    description?: string;
    date_validate: Date;
    status?: string;
    created_at: string;
    updated_at: string;
    user_id?: string;
};
