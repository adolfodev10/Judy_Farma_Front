import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronsUpDown, Eye, EyeOff } from "lucide-react";
import { userRoutes } from "@/modules/services/api/routes/user";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/ui/popover";
import { Button } from "@/components/shadcn/ui/button";
// import { cn } from "@/lib/utils";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/shadcn/ui/command";
import { SignUpSchema } from "@/modules/validation/signup/sign-up";
import { Input } from "@/components/shadcn/ui/input";
import {
  AlertDialogError,
  AlertDialogOnSucess,
  AlertDialogTermsAndPrivacy,
} from "@/components/alert-dialog";
import { useQuery } from "@tanstack/react-query";
import { fetchAccountTypes } from "./combox-account-type";
import { formSignInSchema } from "@/modules/validation/signup";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function SignUpForm() {
  const [isModalSuccessOpen, setIsModalSuccessOpen] = useState(false);
  const [accountTypes, setAccountTypes] = useState<
    { label: string; value: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { data: fetchedAccountTypes, isSuccess } = useQuery({
    queryKey: ["account-types"],
    queryFn: fetchAccountTypes,
    staleTime: 300000,
  });

  useEffect(() => {
    if (isSuccess && fetchedAccountTypes) {
      setAccountTypes(fetchedAccountTypes);
    }
  }, [isSuccess, fetchedAccountTypes]);

  const form = useForm<SignUpSchema>({
    resolver: zodResolver(formSignInSchema),
    defaultValues: {
      name: "",
      email: "",
      phone_number: "",
      password: "",
      funcao_id: "",
      born: undefined,
    },
  });

  const formRef = useRef<HTMLFormElement>(null);

  const handleConfirm = () => {
    formRef.current?.requestSubmit();
  };

  const onSubmit = async (values: SignUpSchema) => {
    setIsLoading(true);
    const isValid = await form.trigger();

    if (isValid) {
      try {
        const payload = {
          name: values.name?.trim() || "",
          email: values.email?.trim() || "",
          phone_number: values.phone_number?.trim() || "",
          senha: values.password,
          avatar: "",
          born: values.born ? new Date(values.born).toISOString() : undefined,
          funcao_id: values.funcao_id,
        };

        console.log("Payload: ", payload);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await userRoutes.createUser(payload as any);
        form.reset();
        setIsModalSuccessOpen(true);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (error: any) {
        console.error("Erro ao cadastrar usuário: ", error);
        if (
          error.response?.status === 400 &&
          error.response?.data?.error ===
            "Email or phone number already registered"
        ) {
          toast.error(
            "Email ou número de telefone já cadastrado. Tente novamente."
          );
          setErrorMessage("Erro : Email ou número de telefone já cadastrado.");
        } else {
          toast.error("Erro ao cadastrar usuário. Tente novamente.");
          setErrorMessage("Erro ao cadastrar usuário. Tente novamente.");
        }
        console.error("Erro ao cadastrar usuário: ", error);
      } finally {
        setIsLoading(false);
      }
    } else {
      setErrorMessage("Erro na validação dos campos obrigatórios.");
      setIsLoading(false);
    }
  };

  const handleNextStep = async () => {
    const isValid = await form.trigger(["name", "born"]);
    if (isValid) setStep(2);
  };

  const handlePreviousStep = () => setStep(1);

  const renderFormField = (
    name: keyof SignUpSchema,
    label: string,
    type = "text",
    placeholder = "",
    autoComplete?: string
  ) => (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={name === "password" ? "relative" : ""}>
          <FormLabel className="dark:text-white">
            {label}
            <span className="text-red-700 font-bold ml-0.5">*</span>
          </FormLabel>
          <FormControl>
            <div>
              <Input
                type={name === "password" && showPassword ? "text" : type}
                placeholder={placeholder}
                autoComplete={autoComplete}
                {...field}
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                //@ts-ignore
                value={field.value !== undefined ? field.value : ""}
                onChange={(e) => field.onChange(e.target.value || "")}
                className="text-black border  dark:text-white"
              />
              {name === "password" && (
                <Button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-[53px] bg-transparent hover:bg-transparent transform text-gray-500 -translate-y-1/2"
                >
                  {showPassword ? (
                    <Eye className="w-5 h-5" />
                  ) : (
                    <EyeOff className="w-5 h-5" />
                  )}
                </Button>
              )}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(onSubmit)}
        className="w-full px-4 space-y-5 text-black dark:text-white"
      >
        <div className={cn("space-y-4", step !== 1 && "hidden")}>
          {renderFormField(
            "name",
            "Nome",
            "text",
            "Digite o seu nome completo",
            "name"
          )}
          {renderFormField("born", "Data de nascimento", "date", "", "bday")}
          <div className="flex justify-between items-center">
            <Link to="/auth/sign-in">
              <Button className="w-full text-md sm:w-[150px]">
                Já tenho uma conta
              </Button>
            </Link>
            <Button
              type="button"
              onClick={handleNextStep}
              className="bg-[#096352] hover:bg-[#40c59de8] dark:text-white text-md"
            >
              Próximo
            </Button>
          </div>
        </div>

        <div className={cn("space-y-4", step !== 2 && "hidden")}>
          {renderFormField(
            "phone_number",
            "Número de Telefone",
            "tel",
            "Digite o seu número de telefone",
            "tel"
          )}
          {renderFormField(
            "email",
            "Email",
            "email",
            "Digite seu Email",
            "email"
          )}
          {renderFormField(
            "password",
            "Senha",
            "password",
            "Digite a sua senha",
            "new-password"
          )}
          <FormField
            control={form.control}
            name="funcao_id"
            render={({ field }) => (
              <FormItem className="flex flex-col text-black dark:text-white">
                <FormLabel className="dark:text-white">
                  Tipo de Usuário
                </FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        role="combobox"
                        className={cn(
                          "w-full justify-between",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        {field.value
                          ? accountTypes.find(
                              (item) => item.value === field.value
                            )?.label
                          : "Selecione o tipo de usuário"}
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="min-w-[150px] md:w-max p-2">
                    <Command>
                      <CommandList>
                        <CommandGroup>
                          {accountTypes.map((item) => (
                            <CommandItem
                              key={item.value}
                              value={item.label}
                              onSelect={() =>
                                form.setValue("funcao_id", item.value)
                              }
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  item.value === field.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {item.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex justify-between">
            <Button
              type="button"
              onClick={handlePreviousStep}
              className="text-md"
            >
              Voltar
            </Button>
            <AlertDialogTermsAndPrivacy onConfirm={handleConfirm}>
              <Button
                type="button"
                className="bg-[#074d39] hover:bg-[#10342de8] text-md dark:text-white"
              >
                {isLoading ? "Cadastrando..." : "Cadastrar-se"}
              </Button>
            </AlertDialogTermsAndPrivacy>
          </div>
        </div>
        {errorMessage && <AlertDialogError message={errorMessage} />}

        {isModalSuccessOpen && (
          <AlertDialogOnSucess
            isLoading={isLoading}
            isOpen={isModalSuccessOpen}
          />
        )}
      </form>
    </Form>
  );
}
