# Best Places

An admin panel for building a directory of the best shops in a city. Admins can add shops with photos, ratings and map locations, then update or remove them.

Built with the MERN stack: MongoDB, Express, React and Node.js.

![List of shops](docs/screenshots/shops.png)

## Features

- Register and log in as an admin
- Add shops with up to 5 photos, a star rating, category, address and map location
- View, update and delete the shops you added
- Open a shop's location in Google Maps
- Profile page with your picture and all your shops

## Screenshots

| Home | Add a shop |
| --- | --- |
| ![Home page](docs/screenshots/home.png) | ![Add a shop](docs/screenshots/add-shop.png) |
| **Shop details** | **Profile** |
| ![Shop details](docs/screenshots/details.png) | ![Profile page](docs/screenshots/profile.png) |

## Tech Stack

| Area | Tools |
| --- | --- |
| Admin panel | React, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Login | JSON Web Tokens, bcrypt |
| Image upload | Multer |

## Getting Started

You need [Node.js](https://nodejs.org/) and a MongoDB database (local or [Atlas](https://www.mongodb.com/atlas)).

**1. Clone the project**

```bash
git clone https://github.com/ParmodKumar28/Best-Places.git
cd Best-Places
```

**2. Set up the backend**

```bash
cd backend
npm install
mkdir uploads
```

The `uploads` folder stores shop photos. Next, create a `.env` file inside `backend`. Keep the port as 8000, because the admin panel uses it:

```env
PORT=8000
DB=mongodb://127.0.0.1:27017/best-places
JWT_SECRET=any-long-random-text
```

Start it with:

```bash
npm start
```

**3. Start the admin panel** (in a second terminal, from the project folder)

```bash
cd "admin panel"
npm install
npm run dev
```

Open **http://localhost:5173** and register an account to begin.

## API Endpoints

🔒 needs a login token in the `auth-token` header. 🛡️ also needs an admin account.

| Method | Route | What it does |
| --- | --- | --- |
| POST | `/api/users/register` | Create an account |
| POST | `/api/users/login` | Log in and get a token |
| GET | `/api/users/profile` 🔒 | View your profile |
| PUT | `/api/users/profile/picture` 🔒 | Change your profile picture |
| GET | `/api/shops` 🔒 | Get all shops |
| GET | `/api/shops/:id` 🔒 | Get one shop |
| GET | `/api/shops/admin/:adminId` 🛡️ | Get shops added by an admin |
| POST | `/api/shops` 🛡️ | Add a shop |
| PUT | `/api/shops/:id` 🛡️ | Update a shop |
| DELETE | `/api/shops/:id` 🛡️ | Delete a shop |

## Project Structure

```text
Best-Places/
├── admin panel/           # React app
│   └── src/
│       ├── components/    # Login, header and shop forms
│       ├── pages/         # Home, shops, profile and more
│       └── services/      # Backend address
└── backend/               # REST API
    ├── db/                # Database connection
    ├── src/
    │   ├── features/      # users and shop
    │   ├── middleware/    # Login check, image upload, errors
    │   └── utils/         # Error class
    └── index.js           # Starts the server
```

## Author

**Parmod Kumar** – [@ParmodKumar28](https://github.com/ParmodKumar28)
