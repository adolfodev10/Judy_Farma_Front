import { useAuthStore } from "@/modules/services/store/auth-store";

export function useUserAvatar() {
  const user = useAuthStore((s) => s.user);
  const userId = user?.id_user ?? "";

  return {
    avatarUrl: user?.avatar ?? null,
    isLoading: false,
    userId,
  };
}