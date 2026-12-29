import { z } from "zod";

export const cityId = z.coerce
  .number("That city link is not valid")
  .int("That city link is not valid")
  .positive("That city link is not valid");

export const searchInput = z.object({ q: z.string().trim().max(60).catch("") });

const coordinate = (limit) =>
  z
    .string("A valid position is needed")
    .min(1, "A valid position is needed")
    .pipe(
      z.coerce
        .number("A valid position is needed")
        .min(-limit, "A valid position is needed")
        .max(limit, "A valid position is needed"),
    );

export const positionInput = z.object({ lat: coordinate(90), lng: coordinate(180) });
