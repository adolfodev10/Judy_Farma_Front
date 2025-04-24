import { z } from "zod";

const noSpaces = (val: string) => {
  return val.trim().length > 0;
};

export const formSignInSchema = z.object({
  name: z.string({
    required_error: "Introduza o seu nome!",
    message: "Introduza o seu nome!"
  })
    .min(3, { message: "Digite um nome válido!" })
    .refine(noSpaces, { message: "O nome não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  email: z.string({
    required_error: "Introduza o seu email!",
    message: "Introduza o seu email!"
  })
    .email({ message: "Digite um email válido!" })
    .refine(noSpaces, { message: "O email não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  phone_number: z.string({
    required_error: "Introduza o seu numero de telefone!",
    message: "Introduza o seu numero de telefone!"
  })
    .min(3, { message: "Digite um numero válido!" })
    .refine(noSpaces, { message: "O número de telefone não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  password: z.string({
    required_error: "Introduza a sua senha!"
  })
    .min(8, { message: "A senha deve ter no mínimo 8 caracteres!" })
    .refine(noSpaces, { message: "A senha não pode ser vazia ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  funcao_id: z.string({
    required_error: "Selecione um tipo de conta!",
    message: "Selecione um tipo de conta!"
  })
    .refine(noSpaces, { message: "O tipo de conta não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),
  born: z.coerce.date({
    required_error: "Introduza a sua data de nascimento!",
    message: "Introduza a sua data de nascimento!",
    invalid_type_error:"Tipo Inválido!"
  }).refine(date => {
    const today = new Date();
    const age = today.getFullYear() - date.getFullYear();
    const monthDiff = today.getMonth() - date.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
      return age > 18;
    }
    return age >= 18;
  }, { message: "Você deve ter mais de 18 anos!" })
});

export type SignUpSchema = z.infer<typeof formSignInSchema>;