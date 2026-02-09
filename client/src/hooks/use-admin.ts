import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function usePendingProjects() {
  return useQuery({
    queryKey: [api.admin.pendingProjects.path],
    queryFn: async () => {
      const res = await fetch(api.admin.pendingProjects.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pending projects");
      return api.admin.pendingProjects.responses[200].parse(await res.json());
    },
  });
}
