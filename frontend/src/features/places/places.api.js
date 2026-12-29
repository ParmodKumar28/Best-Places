import { http } from "#/lib/http.js";

export const loadPlace = (id) => http.get(`/places/${id}`);
export const loadPlaces = async (ids) => (await http.get(`/places?ids=${ids}`)).places;
export const loadMyPlaces = async () => (await http.get("/places/mine")).places;

export const savePlace = async (id, form) =>
  (await (id ? http.put(`/places/${id}`, form) : http.post("/places", form))).place;
export const deletePlace = (id) => http.delete(`/places/${id}`);

export const addPhotos = (id, files) => {
  const form = new FormData();
  files.forEach((file) => form.append("images", file));
  return http.post(`/places/${id}/photos`, form);
};
export const deletePhoto = (id, photoId) => http.delete(`/places/${id}/photos/${photoId}`);
