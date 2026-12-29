import { useParams, useSearchParams } from "react-router-dom";
import { Message } from "#/components/Message.jsx";
import { loadCity } from "#/features/cities/cities.api.js";
import { loadPlace } from "#/features/places/places.api.js";
import { useLoad } from "#/hooks/useLoad.js";
import { useTitle } from "#/hooks/useTitle.js";
import { PlaceForm } from "./PlaceForm.jsx";
import "./PlaceForm.css";

const Preparing = () => <Message text="Getting the form ready" />;

export const AddPlacePage = () => {
  useTitle("Add a place");
  const [params] = useSearchParams();
  const cityId = params.get("city");
  const { data, error } = useLoad(loadCity, cityId);
  if (cityId && !data && !error) return <Preparing />;
  return <PlaceForm city={data?.city || null} />;
};

export const EditPlacePage = () => {
  useTitle("Edit a place");
  const { id } = useParams();
  const { data, error } = useLoad(loadPlace, id);
  if (error) return <Message title="We couldn’t open this place" text={error} />;
  if (!data) return <Preparing />;
  return <PlaceForm place={data.place} city={data.city} />;
};
