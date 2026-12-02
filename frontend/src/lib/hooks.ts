import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { AdminOut, Profile, Stats } from "@/lib/types";

export type Resource = "pengurus" | "jadwal" | "warta" | "berita";

export interface ListParams {
  upcoming?: boolean;
  kategori?: string;
  limit?: number;
}

function qs(params: ListParams): string {
  const sp = new URLSearchParams();
  if (params.upcoming) sp.set("upcoming", "true");
  if (params.kategori) sp.set("kategori", params.kategori);
  if (params.limit) sp.set("limit", String(params.limit));
  const s = sp.toString();
  return s ? `?${s}` : "";
}

export function useList<T>(resource: Resource, params: ListParams = {}) {
  return useQuery({
    queryKey: [resource, "list", params],
    queryFn: () => apiGet<T[]>(`/${resource}${qs(params)}`),
  });
}

export function useItem<T>(resource: Resource, id: string | undefined) {
  return useQuery({
    queryKey: [resource, "item", id],
    queryFn: () => apiGet<T>(`/${resource}/${id}`),
    enabled: !!id,
  });
}

export const useProfile = () =>
  useQuery({ queryKey: ["profile"], queryFn: () => apiGet<Profile>("/profile") });

export const useStats = () => useQuery({ queryKey: ["stats"], queryFn: () => apiGet<Stats>("/stats") });

export const useMe = () =>
  useQuery({ queryKey: ["me"], queryFn: () => apiGet<AdminOut>("/auth/me"), retry: false });
