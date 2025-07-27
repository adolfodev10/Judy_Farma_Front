import { api } from "@/modules/axios";

interface Invoice {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    invoices?:any[];
    id_invoice:string;
    client_id: string;
    product_id: string;
    price: string;
    date: string;
    approval: "PAGAS" | "NAO_PAGAS";
}

class InvoiceRoutes {
    async createInvoice(invoice: Invoice) {
        const { data } = await api.post<Invoice>(`/invoice/create`, invoice);
        return data;
    }
    async getAll() {
        const { data } = await api.get<Invoice>("/invoice/getAll");
        return data;
    }   
}

export const invoiceRoutes = new InvoiceRoutes();