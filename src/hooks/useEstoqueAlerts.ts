export const useEstoqueAlerts = (_enabled?: boolean) => {
  return {
    data: {
      total: 0,
      produtos: [],
      materiasPrimas: [],
    },
    isLoading: false,
    error: null,
  };
};