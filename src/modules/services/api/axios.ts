import axios from "axios";

const apiUrl = "https://judy-farma-back.onrender.com";
// const localURL = import.meta.env.VITE_API_URL;

export const api = axios.create({
    baseURL: apiUrl,
    // baseURL: localURL,
    withCredentials: true
});