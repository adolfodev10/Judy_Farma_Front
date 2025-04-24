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
  }).email({ message: "Introduza um email válido!" })
    .transform((val) => val.trim()),

  password: z.string({
    required_error: "Introduza a sua senha!"
  })
    .min(8, { message: "A senha deve ter no mínimo 8 caracteres!" })
    .refine(noSpaces, { message: "A senha não pode ser vazia ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  phone_number: z.string()
    .min(9, { message: "Introduza um número de telefone válido!" }),

  funcao_id: z.string({
    required_error: "Selecione um tipo de usuário!",
    message: "Selecione um tipo de usuário!"
  })
    .refine(noSpaces, { message: "O tipo de usuário não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  born: z.coerce.date({
    required_error: "Introduza a sua data de nascimento!",
  }),
});

export type SignUpSchema = z.infer<typeof formSignInSchema>;