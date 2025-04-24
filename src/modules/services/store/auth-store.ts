import { create } from "zustand";
import Cookies from "js-cookie"; // Biblioteca para manipular cookies

interface User {
  id_user: string;
  name: string;
  email: string;
  phone_number: string;
  avatar: string | null;
  born: string;
  funcao_id: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  (set) => ({
    user: Cookies.get("authJudy-user") ? JSON.parse(Cookies.get("authJudy-user")!) : null,
    token: Cookies.get("authJudy-token") || null,
    isAuthenticated: !!Cookies.get("authJudy-token"),
    login: (user, token) => {
      // Salva o token e o usuário no cookie
      const expirationDate = new Date();
      expirationDate.setHours(expirationDate.getHours() + 5);

      Cookies.set("authJudy-token", token, { expires: expirationDate }); // Expira em 1 hora
      Cookies.set("authJudy-user", JSON.stringify(user), { expires: expirationDate },);
      set({
        user,
        token,
        isAuthenticated: true,
      });
    },
    logout: () => {
      // Remove o token e o usuário do cookie
      Cookies.remove("judy-role");
      Cookies.remove("authJudy-token");
      Cookies.remove("authJudy-user");
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
    },
  })
);