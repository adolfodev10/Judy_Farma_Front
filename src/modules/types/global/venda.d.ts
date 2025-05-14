interface IVenda {
    vendas?: any[]
    id_venda: string
    description: string
    user_id: string;
    product_id: string
    created_at: string
    updated_at: string

    status: "ACTIVO" | "INACTIVO";
}

interface IVendaToCreate {
    user_id?:string
    description:string
}