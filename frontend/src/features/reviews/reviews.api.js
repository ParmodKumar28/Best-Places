import { http } from "#/lib/http.js";

export const saveReview = (placeId, review) => http.post(`/places/${placeId}/reviews`, review);
export const deleteReview = (placeId) => http.delete(`/places/${placeId}/reviews`);
