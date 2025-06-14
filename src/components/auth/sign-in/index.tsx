import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import Cookies from "js-cookie";
import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { Link, useNavigate } from "react-router-dom";
import { formSchema, SignInSchema } from "@/modules/validation/signup/login";
import { authRoute } from "@/api/routes/auth";
import { funcaoRoutes } from "@/api/routes/funcao";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/ui/form";
import { Input } from "@/components/shadcn/ui/input";
import {
  AlertDialogErrorMessage,
  AlertDialogSuccessMessage,
} from "@/components/alert-dialog";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";

const conteudos = [
  {
    logo: "/logo.png",
    logoMobile: "/logoMobile.png",
    citation: "O melhor sistema de controle de estoque para sua empresa",
  },
];

export function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [isMobile] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [isModalSuccessOpen, setIsModalSuccessOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const { logout, isAuthenticated } = useAuthStore();
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/venda");
    }
  }, [isAuthenticated, logout]);

  const form = useForm<SignInSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      logout();
      navigate("/auth/sign-in");
    }, 500);
    return () => clearTimeout(timer);
  }, [logout, navigate]);

  const onSubmit = async (values: SignInSchema) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await authRoute.login(values);
      const { user, token } = response;
      const funcao = await funcaoRoutes.getById(user.id_funcao);

      if (user && token && funcao) {
        Cookies.set("judy-role", funcao.name_funcao);
        login(user, token);
        navigate("/venda");
        setIsModalSuccessOpen(true);
      }
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error: any) {
      setIsModalErrorOpen(true);
      setErrorMessage("Falha ao realizar login. Verifique suas credenciais.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseErrorModal = () => {
    setIsModalErrorOpen(false);
    setErrorMessage("");
  };

  const handleCloseSuccessModal = () => {
    setIsModalSuccessOpen(false);
  };

  return (
    <section className="flex flex-col m-auto items-center justify-center min-h-screen w-full p-4 sm:p-6 md:p-8">
      <div className="flex flex-col items-center  w-full max-w-md">
        {conteudos.map((content) => (
          <div
            key={content.logo}
            className="flex flex-col gap-3 m-auto w-full text-center"
          >
            {!isMobile ? (
              <></>
            ) : (
              <img
                className="m-auto w-1/2 sm:h-20"
                src={content.logoMobile}
                alt="Logotipo"
                onDragStart={(event) => event.preventDefault()}
                onContextMenu={(event) => event.preventDefault()}
              />
            )}
            {conteudos.length > 0 ? (
              <p className="flex text-center font-semibold text-sm w-full m-auto sm:w-72 md:w-80 mb-4 sm:text-base">
                {content.citation}
              </p>
            ) : (
              <Skeleton className="h-4 mt-2 mb-3 bg-black w-24 mx-auto" />
            )}
          </div>
        ))}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col w-full max-w-md sm:max-w-md md:max-w-lg spae-y-3"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Digite o seu email"
                      {...field}
                      aria-label="Email"
                      className="text-black border dark:text-white"
                      autoComplete="off"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="relative">
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <div>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Digite a sua senha"
                        {...field}
                        aria-label="Senha"
                        className="text-black border dark:text-white"
                        autoComplete="off"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="absolute right-4 top-[53px] transform text-gray-500 -translate-y-1/2"
                        onClick={() => setShowPassword((prev) => !prev)}
                      >
                        {showPassword ? (
                          <Eye className="w-5 h-5" />
                        ) : (
                          <EyeOff className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="h-10 w-full mt-3 text-white transition-all cursor-pointer bg-black hover:bg-[#000000b5]"
              disabled={isLoading}
            >
              {isLoading ? "Entrando..." : "Entrar"}
            </Button>

            <div className="flex justify-between py-4">
              <Link
                to="/auth/forgot-password"
                className="text-right text-sm font-medium"
              >
                Esqueceu a senha?
              </Link>

              <Link
                to="/auth/sign-up"
                className="text-left text-sm font-medium"
              >
                Não possui uma conta?
              </Link>
            </div>
          </form>
        </Form>
      </div>

      <AlertDialogErrorMessage
        isOpen={isModalErrorOpen}
        message={errorMessage}
        onClose={handleCloseErrorModal}
      />
      <AlertDialogSuccessMessage
        isOpen={isModalSuccessOpen}
        message="Login realizado com sucesso!"
        onClose={handleCloseSuccessModal}
      />
    </section>
  );
}
