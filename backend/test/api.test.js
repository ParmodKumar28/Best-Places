import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

process.env.JWT_SECRET = "test-secret";
const { createApp } = await import("../src/app.js");
const { User } = await import("../src/features/users/user.model.js");
const { Place } = await import("../src/features/places/place.model.js");

const CITY = {
  id: 7,
  name: "Testpur",
  country: "India",
  timezone: "Asia/Kolkata",
  latitude: 26.9,
  longitude: 75.8,
  feature_code: "PPL",
};
const node = (id, tags) => ({ type: "node", id, lat: 26.9 + id / 1000, lon: 75.8, tags });
let mapCalls = 0;
let mapDown = false;
let weatherCalls = 0;

let mongod, server, base;
const realFetch = globalThis.fetch;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await Promise.all([User.init(), Place.init()]);
  server = createApp().listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  // Stand-ins for the outside services, so tests are quick and work offline
  globalThis.fetch = async (url, options) => {
    const u = String(url);
    if (u.startsWith(base)) return realFetch(url, options);
    if (u.includes("/forecast")) {
      weatherCalls++;
      return Response.json({
        current: { temperature_2m: 9.7, weather_code: 63 },
        daily: { sunrise: ["2026-12-29T07:14"], sunset: ["2026-12-29T17:42"] },
      });
    }
    if (u.includes("open-meteo"))
      return Response.json(
        u.includes("/get")
          ? u.endsWith("id=7") || u.endsWith("id=8")
            ? { ...CITY, id: Number(u.at(-1)) }
            : {}
          : { results: [CITY] },
      );
    mapCalls++;
    if (mapDown) return new Response("busy", { status: 504 });
    return Response.json({
      elements: [
        node(1, { name: "Old Books", shop: "books", opening_hours: "Mo-Su 10:00-20:00" }),
        node(1.1, { name: "Old Books", shop: "books" }),
        node(2, { name: "Big Chain", amenity: "cafe", brand: "Big Chain" }),
        node(3, { name: "Bad Link", shop: "clothes", website: "javascript:alert(1)" }),
      ],
    });
  };
});

after(async () => {
  globalThis.fetch = realFetch;
  server.close();
  await mongoose.disconnect();
  await mongod.stop();
});

const call = async (method, path, { token, body, form } = {}) => {
  const headers = token ? { "auth-token": token } : {};
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(base + path, { method, headers, body: form || (body && JSON.stringify(body)) });
  return { status: res.status, data: await res.json() };
};
const join = async (name, extra) =>
  (
    await call("POST", "/users/register", {
      body: { username: name, email: `${name}@example.com`, password: "long-enough", ...extra },
    })
  ).data;
const placeForm = (over = {}) => {
  const form = new FormData();
  const fields = {
    name: "My Shop",
    category: "clothes",
    cityId: "7",
    location: '{"lat":26.9,"lng":75.8}',
    ...over,
  };
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return form;
};

test("a city's places are imported once, without duplicates or unsafe links", async () => {
  const [a, b] = await Promise.all([call("GET", "/cities/7/places"), call("GET", "/cities/7/places")]);
  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(mapCalls, 1);
  assert.deepEqual(a.data.places.map((p) => p.name).sort(), ["Bad Link", "Big Chain", "Old Books"]);
  assert.equal(a.data.places.find((p) => p.name === "Big Chain").isChain, true);
  assert.equal((await Place.findOne({ name: "Bad Link" })).website, undefined);
  await call("GET", "/cities/7/places");
  assert.equal(mapCalls, 1);
});

test("a busy map service gives a clear message, and bad city links do too", async () => {
  mapDown = true;
  assert.equal((await call("GET", "/cities/8/places")).status, 503);
  mapDown = false;
  assert.equal((await call("GET", "/cities/8/places")).status, 200);
  assert.equal((await call("GET", "/cities/abc/places")).status, 400);
  assert.equal((await call("GET", "/cities/99/places")).status, 404);
});

test("shops from the 2024 version still show up in their city", async () => {
  await Place.collection.insertOne({
    name: "Old Shop",
    city: "testpur ",
    category: "Clothing",
    rating: 5,
    images: ["http://localhost:8000/uploads\\a.png"],
    location: { lat: 222, lng: 222 },
  });
  const { data } = await call("GET", "/cities/7/places");
  const old = data.places.find((p) => p.name === "Old Shop");
  assert.deepEqual([old.category, old.images, old.location], ["clothes", ["/uploads/a.png"], null]);
});

test("old city names lead to the right city", async () => {
  const { currentName, namesOf } = await import("../src/features/cities/city.names.js");
  assert.equal(currentName("Gurgaon"), "Gurugram");
  assert.deepEqual(namesOf("Gurugram"), ["Gurugram", "gurgaon"]);
  assert.deepEqual(namesOf("Gurgaon"), []);
  assert.deepEqual(namesOf("Lisbon"), ["Lisbon"]);
});

test("nobody can sign up as an admin, and passwords are never sent back", async () => {
  const user = await join("sneaky", { isAdmin: true });
  assert.equal(user.isAdmin, false);
  const { data } = await call("GET", "/users/profile", { token: user.token });
  assert.equal(data.user.password, undefined);
});

test("sign in works, still works after a password change, and rejects query objects", async () => {
  const user = await join("asha");
  const login = (email, password) => call("POST", "/users/login", { body: { email, password } });
  assert.equal((await login("Asha@example.com", "long-enough")).status, 200);
  assert.equal((await login({ $gt: "" }, "long-enough")).status, 400);
  await call("PUT", "/users/profile", { token: user.token, body: { password: "another-one" } });
  assert.equal((await login("asha@example.com", "another-one")).status, 200);
  assert.equal((await login("asha@example.com", "long-enough")).status, 400);
});

test("places: sign in to add, only the owner edits, ratings cannot be faked", async () => {
  const [owner, other] = await Promise.all([join("owner"), join("other")]);
  assert.equal((await call("POST", "/places", { form: placeForm() })).status, 401);
  assert.equal(
    (await call("POST", "/places", { token: owner.token, form: placeForm({ location: "{}" }) })).status,
    400,
  );

  const made = await call("POST", "/places", {
    token: owner.token,
    form: placeForm({ rating: "5", ratingCount: "900", source: "osm" }),
  });
  assert.equal(made.status, 201);
  const { place } = made.data;
  assert.deepEqual([place.rating, place.ratingCount, place.source], [0, 0, "community"]);

  const path = `/places/${place._id}`;
  assert.equal((await call("PUT", path, { token: other.token, form: placeForm() })).status, 403);
  assert.equal((await call("DELETE", path, { token: other.token })).status, 403);
  const edited = await call("PUT", path, { token: owner.token, form: placeForm({ name: "New Name" }) });
  assert.equal(edited.data.place.name, "New Name");

  assert.equal(
    (await call("POST", `${path}/reviews`, { token: owner.token, body: { rating: 5 } })).status,
    403,
  );
  assert.equal(
    (await call("POST", `${path}/reviews`, { token: other.token, body: { rating: 9 } })).status,
    400,
  );
  await call("POST", `${path}/reviews`, { token: other.token, body: { rating: 5, text: "Lovely" } });
  const again = await call("POST", `${path}/reviews`, { token: other.token, body: { rating: 4 } });
  assert.deepEqual([again.data.rating, again.data.ratingCount], [4, 1]);
  assert.equal((await call("DELETE", `${path}/reviews`, { token: other.token })).data.ratingCount, 0);

  assert.equal((await call("DELETE", path, { token: owner.token })).status, 200);
  assert.equal((await call("GET", path)).status, 404);
});

test("photos: only images, and removed ones cannot be swapped for outside links", async () => {
  const owner = await join("photographer");
  const bad = placeForm();
  bad.append("images", new Blob(["<script>"], { type: "text/html" }), "x.jpg");
  assert.equal((await call("POST", "/places", { token: owner.token, form: bad })).status, 400);

  const good = placeForm();
  good.append("images", new Blob(["png"], { type: "image/png" }), "x.png");
  const { place } = (await call("POST", "/places", { token: owner.token, form: good })).data;
  assert.match(place.images[0], /^\/uploads\/[\w-]+\.png$/);
  const form = placeForm({ keepImages: '["http://evil.example/x.png"]' });
  assert.deepEqual(
    (await call("PUT", `/places/${place._id}`, { token: owner.token, form })).data.place.images,
    [],
  );
});

test("photos from visitors: added by anyone signed in, removed only by whoever added them", async () => {
  const [owner, visitor, other] = await Promise.all([join("keeper"), join("visitor"), join("stranger")]);
  const { place } = (await call("POST", "/places", { token: owner.token, form: placeForm() })).data;
  const path = `/places/${place._id}/photos`;
  const photo = (count = 1) => {
    const form = new FormData();
    for (let i = 0; i < count; i++) form.append("images", new Blob(["png"], { type: "image/png" }), "x.png");
    return form;
  };
  assert.equal((await call("POST", path, { form: photo() })).status, 401);
  assert.equal((await call("POST", path, { token: visitor.token, form: photo(0) })).status, 400);

  const { data } = await call("POST", path, { token: visitor.token, form: photo() });
  const [saved] = data.place.visitorPhotos;
  assert.equal(saved.user.username, "visitor");
  assert.equal(saved.user.email, undefined);
  assert.equal((await call("DELETE", `${path}/${saved._id}`, { token: other.token })).status, 403);
  assert.deepEqual(
    (await call("DELETE", `${path}/${saved._id}`, { token: visitor.token })).data.place.visitorPhotos,
    [],
  );

  for (let i = 0; i < 4; i++)
    assert.equal((await call("POST", path, { token: visitor.token, form: photo(5) })).status, 201);
  assert.equal((await call("POST", path, { token: visitor.token, form: photo() })).status, 400);
  await call("DELETE", `/places/${place._id}`, { token: owner.token });
});

test("a shared walk keeps its order and skips places that are gone", async () => {
  const { places } = (await call("GET", "/cities/7/places")).data;
  const ids = [places[2]._id, "not-an-id", "64b000000000000000000000", places[0]._id];
  const { data } = await call("GET", `/places?ids=${ids}`);
  assert.deepEqual(
    data.places.map((p) => p._id),
    [places[2]._id, places[0]._id],
  );
  assert.equal((await call("GET", "/places")).status, 400);
});

test("weather is described simply and remembered for a while", async () => {
  const { data } = await call("GET", "/cities/7/weather");
  assert.deepEqual(data, { temperature: 10, sky: "rain", label: "Raining", sunrise: 434, sunset: 1062 });
  await call("GET", "/cities/7/weather");
  assert.equal(weatherCalls, 1);
});

test("limited jobs take turns, and one failing does not block the rest", async () => {
  const { createLimiter } = await import("../src/utils/limit.js");
  const limit = createLimiter(1);
  let active = 0;
  const job = (fails) => async () => {
    assert.equal(++active, 1);
    await new Promise((resolve) => setTimeout(resolve, 5));
    active--;
    if (fails) throw new Error("no");
    return "yes";
  };
  const results = await Promise.allSettled([limit(job()), limit(job(true)), limit(job())]);
  assert.deepEqual(
    results.map((r) => r.status),
    ["fulfilled", "rejected", "fulfilled"],
  );
});

test("a stuck or broken map server is passed over quickly", async () => {
  const { firstAnswer } = await import("../src/utils/firstAnswer.js");
  let cancelled = false;
  const stuck = (signal) =>
    new Promise((_, reject) => {
      signal.addEventListener("abort", () => {
        cancelled = true;
        reject(signal.reason);
      });
    });
  const broken = async () => {
    throw new Error("down");
  };
  let asked = 0;
  const works = async () => `answer ${++asked}`;

  assert.equal(await firstAnswer([stuck, works], 20), "answer 1");
  assert.equal(cancelled, true);
  assert.equal(await firstAnswer([broken, works], 60_000), "answer 2");
  assert.equal(await firstAnswer([works, works], 60_000), "answer 3"); // the second is never asked
  assert.equal(asked, 3);
  await assert.rejects(firstAnswer([broken, broken], 20), AggregateError);
});
