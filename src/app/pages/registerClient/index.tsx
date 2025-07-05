import { useEffect, useState } from "react";
import { Register } from "./register";
import { MenuClient } from "@/components/shadcn/menu-client";
import { clientRoutes } from "@/modules/services/api/routes/client";

type Client = {
  id: string;
  name: string;
  telefone: string;
};

export const RegisterClients = () => {
  const [clientes, setClients] = useState<Client[]>([]);

  const fetchClients = async () => {
    try {
      const response = await clientRoutes.getAll();
      setClients(response.data);
    } catch (error) {
      console.error("Erro ao buscar clientes", error);
    }
  };

  useEffect(() => {
    fetchClients();
  }, []);

  return (
    <>
      <MenuClient />
      <div className="p-5 mt-3 w-full max-w-4xl mx-auto rounded-md">
        <div className="p-4 rounded-md">
          <Register clientes={clientes} onUpdate={fetchClients} />
        </div>
      </div>
    </>
  );
};
