import { useForm } from "react-hook-form";
import { Input } from "@/components/shadcn/ui/input";
import { Label } from "@/components/shadcn/ui/label";
import { toast } from "sonner";
import { Button } from "@/components/shadcn/ui/button";

interface Props {
  product?: IProduct | null;
  onSave: (product: IProduct) => void;
  isLoading?: boolean;
}

export const ProductRegisterPage = ({ product, onSave, isLoading }: Props) => {
  const { register, handleSubmit } = useForm<IProduct>({
    defaultValues: {
      name_product: "",
      description: "",
      price:"",
      quantity:"",
      date_validate:"",
      user_id:""
    },
  });

  const handleSave = (data: IProduct) => {
    if (!data.name_product || !data.description) {
      toast.error("Todos os campos são obrigatórios.");
      return;
    }
    const productData = {
      ...data,
      user_id: product?.user_id || "",
    };

    if (product?.id_product) {
      productData.id_product = product.id_product;
    }
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    //@ts-ignore
    onSave(productData);
  };

  return (
    <>
      <h1 className="text-center text-xl text-teal-700 items-center font-semibold mt-5">
        Cadastrar Produto
      </h1>
      <div className="flex w-full  bg-gray-50 items-center justify-around gap-2">
        <form
          onSubmit={handleSubmit(handleSave)}
          className="flex w-full m-auto flex-col gap-6 md:gap-4 p-4 md:p-6"
        >
          <div className="flex flex-col gap-3 md:gap-5 lg:w-1/3 w-full md:w-1/2 md:m-auto">
            <Label htmlFor="name" className="text-gray-500">
            Nome do Produto
            </Label>
            <Input
              type="text"
              disabled={isLoading}
              {...register("name_product", {
                required: "Nome do produto é obrigatório",
              })}
              className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
              placeholder="Nome do Produto"
            />
            <Label htmlFor="price" className="text-gray-500">
              Preço
            </Label>
            <Input
              type="text"
              min={100}
              {...register("price", { required: "Preço é obrigatório" })}
              className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
              placeholder="Preço"
            />
            <Label htmlFor="quantity" className="text-gray-500">
              Quantidade
            </Label>
            <Input
              type="text"
              step="0"
              min={1}
              {...register("quantity")}
              className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
              placeholder="Quantidade"
            />

            <Input
              type="text"
              {...register("description", {required: "Descrição é obrigatória"})}
              className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
              placeholder="Descrição"
            />
            <Label htmlFor="date" className="-mb-4 text-gray-500">
              Data de Validade
            </Label>
            <Input
              type="date"
              id="date"
              step="0.01"
              {...register("date_validate", {
                required: "Data de Validade é Obrigatória",
              })}
              className="block bg-gray-200 p-2 w-full box-border border-none rounded-md outline-none"
              placeholder="Quantidade"
            />
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full  p-2 border-none hover:scale-105 transition-all rounded-md bg-teal-700 text-white cursor-pointer"
            >
              {isLoading ? "Cadastrando..." : "Cadastrar Produto"}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};
