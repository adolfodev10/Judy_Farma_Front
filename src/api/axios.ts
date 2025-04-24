import axios from 'axios';


// baseURL:"http://192.168.93.243:3300"
export const api = axios.create({
    baseURL: "http://localhost:3300",
    withCredentials: true
});