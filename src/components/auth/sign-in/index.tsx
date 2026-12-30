import { useState, useEffect } from "react";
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
  const [, setIsMobile] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isModalErrorOpen, setIsModalErrorOpen] = useState(false);
  const [isModalSuccessOpen, setIsModalSuccessOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  // Detecta mobile para mostrar a logo correta
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const form = useForm<SignInSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: SignInSchema) => {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const response = await authRoute.login(values);
      const { user, token } = response;
      const funcao = await funcaoRoutes.getById(user.id_funcao);
      const expirationDate = new Date();
      expirationDate.setHours(expirationDate.getHours() + 5);
      Cookies.set("judy-role", funcao.name_funcao);
      setIsModalSuccessOpen(true);
      login(user, token);
      const rota = funcao.name_funcao === "ADMINISTRADOR" ? "/admin" : "/home";
      navigate(rota);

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
    <section className="flex overflow-hidden flex-col m-auto items-center justify-center min-h-screen w-full p-4 sm:p-6 md:p-8 bg-gradient-to-br from-slate-50 to-slate-100/50 dark:from-gray-900 dark:to-gray-950">
      <div className="flex flex-col items-center w-full max-w-md overflow-hidden">

        <div className="py-6 text-center overflow-hidden">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Bem-vindo de volta!
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Insira suas credenciais para acessar sua conta.
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col w-full space-y-4"
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Email
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="Digite o seu email"
                      {...field}
                      aria-label="Email"
                      className="h-11 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl"
                      autoComplete="email"
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage className="text-xs text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="relative">
                  <FormLabel className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Senha
                  </FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Digite a sua senha"
                        {...field}
                        aria-label="Senha"
                        className="h-11 bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all duration-200 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 rounded-xl pr-11"
                        autoComplete="current-password"
                        disabled={isLoading}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                        onClick={() => setShowPassword((prev) => !prev)}
                        tabIndex={-1}
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs text-red-500 dark:text-red-400" />
                </FormItem>
              )}
            />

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
              className="h-11 w-full mt-2 text-white font-semibold transition-all duration-300 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 hover:shadow-lg hover:shadow-cyan-500/25 rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Entrando...</span>
                </div>
              ) : (
                "Entrar"
              )}
            </Button>

            <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-0 py-4">
              <span>
                <Link
                  to="/auth/forgot-password"
                  className="text-sm font-medium text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 transition-colors hover:underline text-center sm:text-right"
                >
                  Esqueceu a senha?
                </Link>
              </span>

              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors text-center sm:text-left">
                <Link
                  to="/auth/sign-up"
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors text-center sm:text-left"
                >
                  Não possui uma conta?{" "}
                  <span className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline">
                    Cadastre-se
                  </span>
                </Link>
              </span>
            </div>
          </form>
        </Form>
      </div>
    </section>
  );
}