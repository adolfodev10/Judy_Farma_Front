import CardTotalDividas from "@/components/cards/total-dividas";
import CardTotalLucroByMonth from "@/components/cards/total-lucro";
import CardTotalVendas from "@/components/cards/total-vendas";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import { clientRoutes } from "@/modules/services/api/routes/client";
import { userRoutes } from "@/modules/services/api/routes/user";
import { useQuery } from "@tanstack/react-query";

export const Landing = () => {
  const { data: totalClients } = useQuery({
    queryKey: ["total-clients"],
    queryFn: async () => {
      const response = await clientRoutes.getAll();
      return response;
    },
  });

  const { data: totalFuncionarios } = useQuery({
    queryKey: ["total-funcionarios"],
    queryFn: async () => {
      const response = await userRoutes.getAllUser();
      return response;
    },
  });
  return (
    <main className="w-full  justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2">
      {/* Container Principal */}
      <div className="mt-2 flex-1 gap-3 font-sans flex flex-col-reverse md:flex-row justify-around items-center">
        {/* Total de Clientes */}
        <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Clientes</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-teal-600 text-2xl">{totalClients?.length}</h1>
          </CardContent>
          <CardFooter>
            <p className="text-gray-700 text-sm font-normal">
              Todos clientes cadastrados na farmácia
            </p>
          </CardFooter>
        </Card>

        {/* Total de Dívidas */}
        <Card className="text-2xl w-full bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Dívidas</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-teal-600 text-2xl">{"0"}</h1>
          </CardContent>
          <CardFooter>
            <p className="text-gray-700 text-sm font-normal">
              Todos kilapes feitos na farmácia
            </p>
          </CardFooter>
        </Card>

        {/* Outra div */}
        <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
          <CardHeader>
            <CardTitle className="text-xl">Total de Funcionários</CardTitle>
          </CardHeader>
          <CardContent>
            <h1 className="text-teal-600 text-2xl">
              {totalFuncionarios?.length}
            </h1>
          </CardContent>
          <CardFooter>
            <p className="text-gray-700 text-sm font-normal">
              Todos os que trabalham na farmácia
            </p>
          </CardFooter>
        </Card>
      </div>

      {/* Seção "About" */}
      <CardTotalVendas />
      <div className="flex mt-2 gap-3">
        <CardTotalLucroByMonth />
        <CardTotalDividas />
      </div>
    </main>
  );
};
