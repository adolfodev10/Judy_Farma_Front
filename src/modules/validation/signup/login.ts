import { z } from "zod";

const noSpaces = (val: string) => {
  return val.trim().length > 0;
};

export const formSchema = z.object({
  email: z.string({
    required_error: "Introduza o seu email!"
  })
    .email({
      message: "Digite um email válido!"
    })
    .refine(noSpaces, { message: "O email não pode ser vazio ou conter apenas espaços!" })
    .transform((val) => val.trim()),

  password: z.string({
    required_error: "Introduza a sua senha!"
  })
    .min(8, {
      message: "A senha deve ter no mínimo 8 caracteres! "
    })
    .refine(noSpaces, { message: "A senha não pode ser vazia ou conter apenas espaços!" })
    .transform((val) => val.trim()),
});

export type SignInSchema = z.infer<typeof formSchema>;
