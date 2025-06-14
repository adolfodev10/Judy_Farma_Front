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

export function SignInForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [isModalSuccessOpen, setIsModalSuccessOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { logout, isAuthenticated } = useAuthStore();
  useEffect(() => {
    if (isAuthenticated) {
      navigate("/venda");
    }
  }, [isAuthenticated, logout]);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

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
      const expirationDate = new Date();
      expirationDate.setHours(expirationDate.getHours() + 5);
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
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-8 w-full max-w-md mx-auto py-5 px-6 text-black"
      >
        <div className="space-y-4">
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
                <div className="flex justify-between pt-2">
                  <Link to="/auth/forgot-password">
                    <p className="text-sm font-medium text-gray-600 hover:text-gray-800 hover:underline cursor-pointer">
                      Esqueceu a senha?
                    </p>
                  </Link>
                  <Link to="/auth/sign-up">
                    <p className="text-sm font-medium text-[#096352] hover:text-[#40c59de8] hover:underline cursor-pointer">
                      Não possui uma conta?
                    </p>
                  </Link>
                </div>
              </FormItem>
            )}
          />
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

        <Button
          type="submit"
          className="w-full bg-[#096352] hover:bg-[#40c59de8] text-base dark:text-white"
          disabled={isLoading}
        >
          {isLoading ? "Entrando..." : "Entrar"}
        </Button>
      </form>
    </Form>
  );
}
