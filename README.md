# Best Places

Land in a new city, pick it, and walk its streets. Best Places shows the shops, cafés, sweet counters and markets of any city in the world as rows of drawn shopfronts. If the lights are on, the place is open.

![Home page](docs/screenshots/site-home.png)

## What it does

- **Any city, straight away.** Places come from OpenStreetMap the first time someone opens a city, then stay saved for 30 days.
- **Open or shut at a glance.** Windows light up and shutters come down using the city's own local time. The sky changes too, and it rains there when it's raining.
- **Any time of day.** Slide the clock to see what will be open this evening.
- **Find the right one.** Pick a mood such as "Breakfast" or "Up late", filter by kind, skip the chains, or sort by what's nearest to you. Switch between the street and a map.
- **Surprise me.** The street rolls past and stops at a place for you.
- **My walk.** Save places and get a plan with arrival times, in an order that avoids shut doors. Change the order, open it in Google Maps, or send it to a friend as a link.
- **Add your own.** Drop a pin, set the hours, upload up to 5 photos, and watch the shopfront appear as you type.
- **Photos and reviews.** Visitors can add both. Nobody can review a place they added.

| A city                                                         | A place                                                                  |
| -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| ![Lisbon as the sun goes down](docs/screenshots/site-city.png) | ![A restaurant in Istanbul in the rain](docs/screenshots/site-place.png) |
| **My walk**                                                    | **Add a place**                                                          |
| ![A walk with five stops](docs/screenshots/site-walk.png)      | ![The form with its live shopfront](docs/screenshots/site-add.png)       |

## Run it

You need [Node.js](https://nodejs.org/) 22 or newer, and two terminals.

**1. Start the API.** This uses a database on your own computer, with nothing to set up (it downloads MongoDB the first time):

```bash
cd backend
npm install
npm run dev:local
```

To use your own MongoDB or Atlas database instead, copy `.env.example` to `.env`, fill it in, and run `npm run dev`.

**2. Start the website:**

```bash
cd frontend
npm install
npm run dev
```

Open the address it prints, usually **http://localhost:5173**.

**Before you commit,** run `npm run lint` and `npm test` in the folder you changed. The tests never touch your real database.

**Putting it online:** run `npm run build` in `frontend`, then `npm start` in `backend`. That one server hosts both the website and the API. Set `APP_CONTACT` in `.env` to your site's address first, and keep the `backend/uploads` folder on a disk that is not wiped between deploys.

## Built with

| Part      | Tools                                                                                          |
| --------- | ---------------------------------------------------------------------------------------------- |
| Website   | React, React Router, Vite, MapLibre, plain CSS and SVG                                         |
| API       | Node.js, Express, MongoDB, Mongoose                                                            |
| Sign in   | JSON Web Tokens, bcrypt                                                                        |
| Free data | OpenStreetMap (places), Open-Meteo (city search, weather), Photon (near me), OpenFreeMap (map) |

## API

🔒 needs a token in the `auth-token` header.

| Method       | Route                                     | What it does                              |
| ------------ | ----------------------------------------- | ----------------------------------------- |
| GET          | `/api/cities/search?q=`                   | Find a city by name                       |
| GET          | `/api/cities/near?lat=&lng=`              | Find the city around a position           |
| GET          | `/api/cities/:id/places`                  | A city and its places                     |
| GET          | `/api/cities/:id/weather`                 | The weather there now                     |
| GET          | `/api/places/:id`                         | One place with its reviews                |
| GET          | `/api/places?ids=`                        | Several places at once, for a shared walk |
| GET          | `/api/places/mine` 🔒                     | Places you added                          |
| POST         | `/api/places` 🔒                          | Add a place                               |
| PUT, DELETE  | `/api/places/:id` 🔒                      | Change or remove a place you added        |
| POST         | `/api/places/:id/photos` 🔒               | Add photos as a visitor                   |
| DELETE       | `/api/places/:id/photos/:photoId` 🔒      | Remove a photo                            |
| POST, DELETE | `/api/places/:id/reviews` 🔒              | Write or remove your review               |
| POST         | `/api/users/register`, `/api/users/login` | Create an account, sign in                |
| GET, PUT     | `/api/users/profile` 🔒                   | View or change your account               |

## Folders

```text
Best-Places/
├── frontend/src/
│   ├── app/          # Routes, navigation, footer, error pages
│   ├── pages/        # One folder per page. Pages join features together
│   ├── features/     # cities, places, reviews, walk
│   ├── components/   # Shared pieces: shopfront drawings, sky, map, modal
│   ├── hooks/        # Shared React hooks
│   ├── lib/          # Plain functions: opening hours, distances, requests
│   └── styles/       # Colours, type and controls used everywhere
└── backend/src/
    ├── features/     # cities, places, reviews, users
    ├── integrations/ # OpenStreetMap, city search, weather
    ├── middleware/   # Sign-in check, uploads, limits, errors
    ├── config/       # Settings and database connection
    └── utils/
```

**On the website,** a folder may only import from the ones below it in that list, and features never import each other. `npm run lint` in `frontend` checks this.

**In the API,** each feature has the same files: `routes` → `controller` → `service` → `model`. To add a feature, copy that shape into a new folder and mount its routes in `backend/src/app.js`.

## Credits

Place data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License. City data from [GeoNames](https://www.geonames.org/). [Weather data by Open-Meteo.com](https://open-meteo.com/).

## Author

**Parmod Kumar** – [@ParmodKumar28](https://github.com/ParmodKumar28)
