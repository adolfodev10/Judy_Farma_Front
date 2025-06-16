import axios from 'axios';
import { URL_DATABASE } from "../../url";

// baseURL:"http://192.168.93.243:3300"
export const api = axios.create({
    baseURL: URL_DATABASE,
    withCredentials: true
});