import axios from "axios";
import Cookies from "js-cookie";



// const apiUrl = import.meta.env.VITE_API_DATABASE_URL;
const localURL = import.meta.env.VITE_API_URL;

const getToken = (): string | null => {
    let token = Cookies.get("authJudy-token") || localStorage.getItem("judy-token");
    if (!token) return null;
    if (token?.split(".").length !== 3) return null;
    return token;
};



export const api = axios.create({
    // baseURL: apiUrl,
    baseURL: localURL,
    withCredentials: true,
    timeout: 60000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    }
    return config;
}, (error) => Promise.reject(error),
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("judy-token");
            localStorage.removeItem("judy-role");

            Cookies.remove("authJudy-token");
            Cookies.remove("authJudy-user");

        }
        return Promise.reject(error);
    }
);