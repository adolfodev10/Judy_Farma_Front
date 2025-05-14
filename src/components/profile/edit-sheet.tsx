import { userRoutes } from "@/modules/services/api/routes/user";
import { useAuthStore } from "@/modules/services/store/auth-store";
import { useSessionStore } from "@/modules/services/store/session";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../shadcn/ui/sheet";
import { CardContent } from "../shadcn/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/ui/avatar";
import { CameraIcon, Loader2 } from "lucide-react";
import { AlertDialogFormProfile } from "../alert-dialog";
import { Button } from "../shadcn/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../shadcn/ui/dialog";
import BoxReveal from "../shadcn/ui/box-reveal";

export default function ProfileEditSheet({ open }: { open: boolean }) {
  const queryClient = useQueryClient();

  const [photo, setPhoto] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const { user } = useAuthStore();
  const userId = user?.id_user ?? "";

  const setProfileSettingsOpen = useSessionStore(
    (state) => state.setProfileSettingsOpen
  );


  const getUserInfo = useQuery({
    queryKey: ["user"],
    queryFn: async () => await userRoutes.getUserById(userId),
    staleTime: 300000,
  });

  const changePhoto = useMutation({
    mutationKey: ["changePhotos"],
    mutationFn: async (data: UserToEdit) => {
      if (getUserInfo.data?.id_user) {
        await userRoutes.editUser(getUserInfo.data.id_user, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      setPhoto("");
      toast.success("Foto de perfil alterada com sucesso!");
    },
    onError: () => {
      toast.error(
        "Erro ao alterar foto de perfil. Verifique a conexão com a internet!"
      );
    },
  });

  const handleEditPhoto = async () => {
    if (photo) {
      // eslint-disable-next-line @typescript-eslint/ban-ts-comment
      //@ts-ignore
      await changePhoto.mutateAsync({ avatar: photo }).then(() => {
        setIsModalOpen(false);
      });
    }
  };

  const handleCancelPhoto = () => {
    setPhoto("");
    setIsModalOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setProfileSettingsOpen(false);
      setIsEditing(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent className="w-full max-w-lg custom_scroll p-6 bg-white">
        <SheetHeader className="sticky top-0">
          <SheetTitle className="text-2xl font-bold text-violet-900">
            Meu perfil
          </SheetTitle>
          <SheetDescription className="text-sm text-gray-600">
            {isEditing
              ? "Edite suas informações abaixo"
              : "Visualize suas informações"}
          </SheetDescription>

          <CardContent>
            {getUserInfo.isLoading ? (
              <div className="flex flex-col md:flex-col gap-6">
                <section className="flex flex-col justify-center md:justify-start">
                  <div className="w-32 h-32 flex m-auto bg-violet-300 rounded-full animate-pulse"></div>
                </section>

                <section className="flex sm:m-auto flex-col mb-5">
                  {[...Array(5)].map((_, index) => (
                    <div key={index} className="mb-4">
                      <div className="h-6 bg-violet-300 flex m-auto rounded-md w-64 animate-pulse mb-4"></div>
                      <div className="h-6 bg-violet-300 flex m-auto rounded-md w-64 animate-pulse"></div>
                    </div>
                  ))}
                </section>
              </div>
            ) : (
              getUserInfo.data && (
                <div className="flex flex-col m-auto justify-center mb-3 mt-5 md:flex-col gap-6">
                  <section className="ml-11 gap-2 items-center flex justify-center md:justify-start *:flex-col md:gap-0">
                    <Avatar className="w-32 flex m-auto h-32 bg-[#491f78] border-[#3a0d6c] border-[1px]">
                      <AvatarImage
                        src={
                          getUserInfo.data?.avatar
                            ? getUserInfo.data?.avatar
                            : photo
                        }
                        alt={`Foto de ${getUserInfo.data?.name}`}
                        className="object-cover bg-violet-500 w-full h-full flex m-auto"
                      />
                      <AvatarFallback className="font-semibold flex m-auto text-black">
                        {getUserInfo.data.name
                          .split(" ")
                          .map((name) => name[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>

                    <div className="relative cursor-pointer top-11 md:-left-16 -left-32 w-12 h-12 ">
                      <input
                        type="file"
                        className="absolute z-10 cursor-pointer w-full h-full opacity-0"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            const file = e.target.files[0];

                            if (
                              ![
                                "image/png",
                                "image/jpeg",
                                "image/jpg",
                                "image/webp",
                                "image/svg+xml",
                              ].includes(file.type)
                            ) {
                              return toast.error(
                                "Formato de arquivo inválido"
                              );
                            }

                            if (file.size > 5 * 1024 * 1024) {
                              return toast.error(
                                "O arquivo deve ter no máximo 5MB."
                              );
                            }

                            const reader = new FileReader();
                            reader.onload = (event) => {
                              setPhoto(event.target?.result as string);
                              setIsModalOpen(true);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <div className="bg-[#000000df] cursor-pointer rounded-full w-12 h-12 flex items-center justify-center">
                        <CameraIcon className="text-white  cursor-pointer" />
                      </div>
                    </div>
                  </section>
                  <section className="flex sm:m-auto flex-col mb-5">
                    <p className="font-semibold text-[#491f78]">
                      Nome Completo
                    </p>
                    <label>{getUserInfo.data?.name}</label>
                    <p className="font-semibold mt-3 text-[#491f78]">E-mail</p>
                    <label>{getUserInfo.data?.email}</label>
                    <p className="font-semibold mt-3 text-[#491f78]">
                      Número de Telefone
                    </p>
                    <label>{getUserInfo.data?.phone_number}</label>

                    <BoxReveal boxColor={"#100124ff"} duration={0.5}>
                      <AlertDialogFormProfile>
                        <Button
                          variant={"outline"}
                          className="mt-5 ml-20 flex-col justify-center flex bg-black text-white cursor-pointer dark:hover:text-white items-center"
                          disabled={changePhoto.isPending}
                        >
                          Editar Perfil
                        </Button>
                      </AlertDialogFormProfile>
                    </BoxReveal>
                  </section>
                </div>
              )
            )}
          </CardContent>

          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="bg-white">
              <DialogHeader>
                <DialogTitle>Visualização da Imagem</DialogTitle>
              </DialogHeader>
              <div className="flex justify-center">
                <img
                  src={photo}
                  alt="Preview da nova foto"
                  className="max-w-full w-full max-h-96 rounded-md object-contain"
                />
              </div>
              <DialogFooter>
                <Button
                  variant={"outline"}
                  className="bg-[#491f78] cursor-pointer text-white hover:bg-violet-800 transition-all"
                  onClick={handleEditPhoto}
                  disabled={changePhoto.isPending}
                >
                  {changePhoto.isPending ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    "Atualizar Foto"
                  )}
                </Button>
                <Button
                  variant="outline"
                  className="bg-red-700 hover:bg-red-800 cursor-pointer text-white"
                  onClick={handleCancelPhoto}
                >
                  Cancelar
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}
