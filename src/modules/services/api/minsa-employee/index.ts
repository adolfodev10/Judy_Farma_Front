// import BaseService from "../base";
// import { api } from "../axios";

// export type ValidMinsaEmployeeImageData = {
//     n_telefone: string;
//     email: string;
//     nome: string;
// };

// type UpdateManyImagesResponse = {
//     valid: ValidMinsaEmployeeImageData[];
//     invalid: string[];
// };

// class MinsaEmployeeService extends BaseService<
//     MinsaEmployee,
//     MinsaEmployeeToCreate,
//     MinsaEmployeeToUpdate
// > {
//     constructor() {
//         super("/minsa_employee");
//     }

//     async updatePhoto(id: string, image: File) {
//         const { data } = await api.put<MinsaEmployee>(
//             `/minsa_employee/image/${id}`,
//             { image },
//             {
//                 headers: {
//                     "Content-Type": "multipart/form-data"
//                 }
//             }
//         );
//         return data;
//     }

//     async deletePhoto(id: string) {
//         const { data } = await api.delete(
//             `/minsa_employee/image/${id}`
//         );
//         return data;
//     }

//     async deleteOriginalPhoto(id: string) {
//         const { data } = await api.delete(
//             `/minsa_employee/image/original/${id}`
//         );
//         return data;
//     }

//     async getByToken(token: string) {
//         const { data } = await api.get<MinsaEmployee>(`/MINSA/validar?token/token=${token}`);
//         return data;
//     }

//     async getByCardNumber(cardNumber: string) {
//         const { data } = await api.get<MinsaEmployee>(`/MINSA/validar/numero/${cardNumber}`);
//         return data;
//     }

//     async generateCardNumber(ids: string[]) {
//         const { data } = await api.post<MinsaEmployee[]>(
//             "/minsa_employee/card-number", ids);
//         return data;
//     }

//     async updateManyImages(data: File[]) {
//         const formData = new FormData();
//         data.forEach((file) => {
//             const fileKey = file.name.split('.')[0];
//             if (!formData.has(fileKey)) {
//                 formData.append(fileKey, file);
//             }
//         });
//         const response = await api.post<UpdateManyImagesResponse>(
//             `/minsa_employee/images`,
//             formData
//         );
//         return response.data;
//     }
// }

// export const minsaEmployeeService = new MinsaEmployeeService();