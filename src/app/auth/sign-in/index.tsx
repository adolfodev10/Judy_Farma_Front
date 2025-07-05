import { authRoute } from "@/api/routes/auth";
import { funcaoRoutes } from "@/api/routes/funcao";
import MainContent from "@/components/login/main-content";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { SignInSchema } from "@/modules/validation/signup/login";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const SignIn = () => {
  const { logout, login } = useAuthStore();
  const navigate = useNavigate();

  // useEffect(() => {
  //   if (isAuthenticated) {
  //     navigate("/home");
  //   }
  // }, [isAuthenticated, logout]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const onLoad = async (values: SignInSchema) => {
    const response = await authRoute.login(values);
    const { user, token } = response;
    const entity = await funcaoRoutes.getById(user.id_funcao);
    console.log("FUNÇÃO: ",entity.name_funcao);

    if (!user || (!token && !entity)) {
      toast.error("Credenciais invalidas.");
      return;
    }
    const rota = entity.name_funcao === "ADMINISTRADOR" ? "/admin": "/home";
    login(user, token);
    navigate(rota);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      logout();
      navigate("/auth/sign-in");
    }, 500);

    return () => clearTimeout(timer);
  }, [logout, navigate, onLoad]);

  return <MainContent />;
};

export default SignIn;
