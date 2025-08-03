import axios from 'axios';
import { URL_DATABASE } from "../../url";

// baseURL:'https://judy-farma-back.onrender.com'
export const api = axios.create({
    baseURL: URL_DATABASE,
    withCredentials: true
});