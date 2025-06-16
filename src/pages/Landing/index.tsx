import CardTotalVendas from "@/components/cards/total-vendas";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";

export const Landing = () => {
  return (
    <main
      className="w-full  justify-between overflow-hidden bg-fixed bg-cover bg-center m-auto p-2"
      style={{ backgroundImage: "url('../../src/assets/fundo.svg')" }}
    >
      {/* Container Principal */}
      <div className="mt-2 flex-1 gap-3 font-sans flex flex-col-reverse md:flex-row justify-around items-center">
        {/* Total de Clientes */}
          <Card className="w-full text-2xl bg-transparent md:text-4xl font-semibold mb-4">
            <CardHeader>
              <CardTitle className="text-xl">Total de Clientes</CardTitle>
            </CardHeader>
            <CardContent>
              <h1 className="text-teal-600 text-2xl">{"0"}</h1>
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
              <h1 className="text-teal-600 text-2xl">{"0"}</h1>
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
    </main>
  );
};
