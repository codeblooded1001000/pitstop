"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTripPlan,
  addCheckpoint,
  removeCheckpoint,
} from "@/lib/api";
import type { TripPlanResponse, CheckpointType } from "@/lib/types";

export function useTripPlan(tripId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["trip-plan", tripId];

  const query = useQuery({
    queryKey,
    queryFn: () => getTripPlan(tripId),
    enabled: !!tripId,
  });

  const addMutation = useMutation({
    mutationFn: (params: {
      type: CheckpointType;
      afterCheckpointId: string;
      lat: number;
      lng: number;
      name: string;
    }) => addCheckpoint(tripId, params),
    onMutate: async (params) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TripPlanResponse>(queryKey);
      if (previous) {
        const idx = previous.checkpoints.findIndex(
          (cp) => cp.id === params.afterCheckpointId
        );
        const newCheckpoints = [...previous.checkpoints];
        newCheckpoints.splice(idx + 1, 0, {
          id: `temp-${Date.now()}`,
          name: params.name,
          type: params.type,
          lat: params.lat,
          lng: params.lng,
          distanceFromOriginKm: 0,
          eta: "",
          note: "Adding...",
        });
        queryClient.setQueryData<TripPlanResponse>(queryKey, {
          ...previous,
          checkpoints: newCheckpoints,
        });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  const removeMutation = useMutation({
    mutationFn: (checkpointId: string) =>
      removeCheckpoint(tripId, checkpointId),
    onMutate: async (checkpointId) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<TripPlanResponse>(queryKey);
      if (previous) {
        queryClient.setQueryData<TripPlanResponse>(queryKey, {
          ...previous,
          checkpoints: previous.checkpoints.filter(
            (cp) => cp.id !== checkpointId
          ),
        });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return {
    trip: query.data,
    isLoading: query.isLoading,
    error: query.error,
    addCheckpoint: addMutation.mutateAsync,
    removeCheckpoint: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}
