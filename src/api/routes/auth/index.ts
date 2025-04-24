import { api } from "@/modules/services/api/axios";


class AuthClass {
  async login(log: Login) {
    const { data } = await api.post<UserAuth>("/auth/login", log, {
      method: "POST",
      withCredentials: true,

    })
    return data;
  }
  async getUser() {
    const { data } = await api.get<UserAuth>("/auth/user-info", {
      withCredentials: true
    })
    return data;
  }

  async logout() {
    const { data } = await api.post("/auth/logout", {}, {
      withCredentials: true
    })
    return data;
  }
}

export const authRoute = new AuthClass();