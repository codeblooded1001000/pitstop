import type {
  Vehicle,
  PlaceAutocompleteResult,
  GeocodedPlace,
  TripEstimateRequest,
  TripEstimateResponse,
  TripPlanRequest,
  TripPlanResponse,
  NearbyCheckpoint,
  FeedbackRequest,
  CheckpointType,
} from "@/lib/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function buildUrl(path: string) {
  if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");
  return `${API_URL}${path}`;
}

class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store" });
  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  const responseBody = isJson
    ? await res.json().catch(() => null)
    : await res.text().catch(() => "");

  if (!res.ok) {
    const message =
      (typeof responseBody === "object" &&
      responseBody &&
      "message" in responseBody &&
      typeof (responseBody as { message?: unknown }).message === "string"
        ? (responseBody as { message: string }).message
        : typeof responseBody === "string"
          ? responseBody
          : "") || `Request failed: ${res.status}`;
    throw new ApiError(message, res.status, responseBody);
  }
  return responseBody as T;
}

function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(buildUrl(path), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function getVehicles(): Promise<Vehicle[]> {
  return request<Vehicle[]>(buildUrl("/api/vehicles"));
}

export function autocompletePlace(
  input: string,
  sessionToken: string
): Promise<PlaceAutocompleteResult[]> {
  return post<
    | PlaceAutocompleteResult[]
    | { predictions: Array<{ placeId: string; description: string }> }
  >("/api/places/autocomplete", {
    input,
    sessionToken,
  }).then((res) => {
    if (Array.isArray(res)) return res;

    return (res.predictions ?? []).map((item) => {
      const parts = item.description.split(",").map((part) => part.trim());
      return {
        placeId: item.placeId,
        description: item.description,
        mainText: parts[0] || item.description,
        secondaryText: parts.slice(1).join(", "),
      };
    });
  });
}

export function geocodePlace(placeId: string): Promise<GeocodedPlace> {
  return post<GeocodedPlace>("/api/places/geocode", { placeId });
}

export function reverseGeocode(
  lat: number,
  lng: number
): Promise<GeocodedPlace> {
  return post<{ place: { lat: number; lng: number; shortName?: string; displayName?: string; providerPlaceId?: string } }>(
    "/api/places/reverse-geocode",
    { lat, lng }
  ).then((res) => {
    const place = res.place;
    return {
      placeId: place.providerPlaceId || `${place.lat},${place.lng}`,
      name: place.shortName || place.displayName || "Current location",
      lat: place.lat,
      lng: place.lng,
      formattedAddress: place.displayName || place.shortName || "",
    };
  });
}

export function estimateTrip(
  payload: TripEstimateRequest
): Promise<TripEstimateResponse> {
  return post<TripEstimateResponse>("/api/trip/estimate", payload).catch((error: unknown) => {
    if (error instanceof ApiError && error.status === 422) {
      const data = error.data as
        | { error?: string; message?: string; totalDistanceKm?: number; googleMapsUrl?: string }
        | null;

      return {
        errorCode:
          data?.error === "TRIP_TOO_SHORT" || data?.error === "NO_ROUTE"
            ? data.error
            : "NO_ROUTE",
        error: data?.message || error.message,
        totalDistanceKm: data?.totalDistanceKm,
        googleMapsUrl: data?.googleMapsUrl,
      };
    }
    throw error;
  });
}

export function planTrip(
  payload: TripPlanRequest
): Promise<TripPlanResponse> {
  return post<TripPlanResponse>("/api/trip/plan", payload);
}

export function getTripPlan(id: string): Promise<TripPlanResponse> {
  return request<TripPlanResponse>(buildUrl(`/api/trip/${id}`));
}

export function addCheckpoint(
  tripId: string,
  checkpoint: { type: CheckpointType; afterCheckpointId: string; lat: number; lng: number; name: string }
): Promise<TripPlanResponse> {
  return post<TripPlanResponse>(`/api/trip/${tripId}/add-checkpoint`, checkpoint);
}

export function removeCheckpoint(
  tripId: string,
  checkpointId: string
): Promise<TripPlanResponse> {
  return post<TripPlanResponse>(`/api/trip/${tripId}/remove-checkpoint`, {
    checkpointId,
  });
}

export function getNearbyCheckpoints(
  tripId: string
): Promise<NearbyCheckpoint[]> {
  return request<NearbyCheckpoint[] | { available: NearbyCheckpoint[] }>(
    buildUrl(`/api/trip/${tripId}/nearby-checkpoints`)
  ).then((res) => (Array.isArray(res) ? res : res.available ?? []));
}

export function submitCheckpointFeedback(
  payload: FeedbackRequest
): Promise<void> {
  return post<void>("/api/feedback/checkpoint", payload);
}
