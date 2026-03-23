import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Credit,
  Deposit,
  UserProfile,
  UtilityPayment,
  UtilityService,
} from "../backend.d";
import { useActor } from "./useActor";

export function useGetUserDeposits() {
  const { actor, isFetching } = useActor();
  return useQuery<Deposit[]>({
    queryKey: ["deposits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserDeposits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserCredits() {
  const { actor, isFetching } = useActor();
  return useQuery<Credit[]>({
    queryKey: ["credits"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserCredits();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserUtilityServices() {
  const { actor, isFetching } = useActor();
  return useQuery<UtilityService[]>({
    queryKey: ["utilityServices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserUtilityServices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUserUtilityPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<UtilityPayment[]>({
    queryKey: ["utilityPayments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserUtilityPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetUpcomingPayments() {
  const { actor, isFetching } = useActor();
  return useQuery<string[]>({
    queryKey: ["upcomingPayments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingPayments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();
  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });
  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useCreateDeposit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (deposit: Deposit) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createDeposit(deposit);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["deposits"] }),
  });
}

export function useCreateCredit() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (credit: Credit) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createCredit(credit);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["credits"] }),
  });
}

export function useCreateUtilityService() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (service: UtilityService) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.createUtilityService(service);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["utilityServices"] }),
  });
}

export function useRecordUtilityPayment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payment: UtilityPayment) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.recordUtilityPayment(payment);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["utilityPayments"] }),
  });
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Not authenticated");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["currentUserProfile"] }),
  });
}
