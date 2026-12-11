# Bookaway

## 1. Team

| Name | Student ID | Tutorial group | GitHub username |
|---|---|---|---|
| Salma Sameh | 22002531 | Tut 2 | salmasameh090p |
| Omar Ehab | 22002520 | Tut 2 | OmarEhab-26 |
| Adham Amer | 22002451 | Tut 2 | adhamamer7 |
| Ibrahim Hathout | 19002463 | Tut 2 | ibrahimhathout-05 |
| Karim Hazim | 22002489 |Tut 2 | karimhazimmo-oss |

## 2. The idea

Bookaway is a web platform for stays and experiences around the world. Hosts list guesthouses, tours and events (for example a stay in Siwa, a food tour in Rome or a concert in Berlin), and travelers browse, book and review them. It is for travelers who want to find and book stays and experiences in one place, and for hosts who want an easy way to reach travelers. It solves the problem of scattered listings, bookings made over chat, and reviews that are hard to trust.

## 3.1 The full product

Everything the complete product could do, including features we will not build in this course:

- Online payments and refunds
- Maps and location search
- Chat between host and traveler
- Photo uploads for listings
- Availability calendar for hosts
- Recommendations and AI trip suggestions
- Admin panel to moderate listings and reviews
- Notifications by email and in the app
- Multiple currencies and languages

## 3.2 Use cases

### Use case 1: Register and log in

- **What the user does:** Registers with name, email, password and a role (traveler or host). Later logs in with email and password.
- **What they see:** After registering or logging in, they go to the home page and see their name in the navigation bar. Wrong details show an error message. Pages that need a user redirect to the login page if there is no valid token.
- **What is stored:** A `User` document with name, email, role and the bcrypt hash of the password. The server returns a JWT that identifies the user.
- **Routes:** `POST /api/auth/register`, `POST /api/auth/login`

### Use case 2: Host creates, edits and deletes a listing

- **What the user does:** A logged-in host fills in a form to create a listing (type: stay, tour or event; title; description; city; price; date; capacity). From a "My listings" page, the host can edit or delete their own listings.
- **What they see:** A new or updated listing appears on the "My listings" page and on the public listings page. A deleted listing disappears from both.
- **What is stored:** A `Listing` document with the host's user id and all the listing fields. Edits update the document. Deleting removes it.
- **Routes:** `POST /api/listings`, `GET /api/listings`, `PUT /api/listings/:id`, `DELETE /api/listings/:id`

### Use case 3: Traveler books or cancels a listing

- **What the user does:** A logged-in traveler opens a listing, chooses a date and number of guests, and clicks "Book". On a "My bookings" page, the traveler can cancel a booking.
- **What they see:** A confirmation message, then the booking in "My bookings" with its status (confirmed or cancelled). If the listing is full, they see an error message.
- **What is stored:** A `Booking` document with the listing id, the traveler's user id, the date, the number of guests and the status. Cancelling changes the status to `cancelled`.
- **Routes:** `POST /api/bookings`, `GET /api/bookings/mine`, `PUT /api/bookings/:id/cancel`

### Use case 4: Traveler writes, edits and deletes a review

- **What the user does:** A traveler who booked a listing writes a review with a rating from 1 to 5 and a comment. The traveler can edit or delete their own review.
- **What they see:** The review appears on the listing page, and the listing's average rating updates. An edited review shows the new text, and a deleted review disappears.
- **What is stored:** A `Review` document with the listing id, the traveler's user id, the rating and the comment.
- **Routes:** `POST /api/reviews`, `GET /api/reviews/listing/:id`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id`

### Use case 5: Traveler saves and removes favorite listings

- **What the user does:** A logged-in traveler clicks a heart button on a listing to save it as a favorite, and clicks it again (or uses a remove button on a "My favorites" page) to remove it.
- **What they see:** The heart on the listing is filled when it is saved. The listing appears on the "My favorites" page, and disappears from it when removed.
- **What is stored:** A `Favorite` document with the traveler's user id and the listing id. Saving creates the document, and removing deletes it.
- **Routes:** `POST /api/favorites`, `GET /api/favorites/mine`, `DELETE /api/favorites/:id`

## 4. Who owns what

| Use case | Owner |
|---|---|
| 1. Register and log in | Salma Sameh |
| 2. Host creates, edits and deletes a listing | Omar Ehab |
| 3. Traveler books or cancels a listing | Adham Amer |
| 4. Traveler writes, edits and deletes a review | Ibrahim Hathout |
| 5. Traveler saves and removes favorite listings | Karim Hazim |

## 5. Data model

```js
const mongoose = require("mongoose");

// models/User.js
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // bcrypt hash, never plain text
    role: { type: String, enum: ["traveler", "host"], default: "traveler" },
  },
  { timestamps: true }
);

// models/Listing.js
const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["stay", "tour", "event"], required: true },
    title: { type: String, required: true },
    description: { type: String },
    city: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    date: { type: Date },
    capacity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// models/Booking.js
const bookingSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    traveler: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  },
  { timestamps: true }
);

// models/Review.js
const reviewSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    traveler: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String },
  },
  { timestamps: true }
);

// models/Favorite.js
const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
  },
  { timestamps: true }
);
```

## 6. Run it locally

You need Node.js and npm installed, and a MongoDB Atlas database.

### 1. Clone the repository

```bash
git clone https://github.com/salmasameh090p/EBD-project.git
cd EBD-project
```

### 2. Create `backend/.env`

Copy `backend/.env.example` to `backend/.env` and fill in a value for every variable:

```bash
cp backend/.env.example backend/.env
```

On Windows (Command Prompt), use `copy backend\.env.example backend\.env` instead.

| Variable | What it is for | Example |
|---|---|---|
| `MONGODB_URI` | The connection string of the MongoDB database the API reads and writes. The API stops if it cannot connect. | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bookaway` |
| `JWT_SECRET` | The secret key used to sign and check the JWT tokens that identify logged-in users. Any long random string. | `a-long-random-string` |

Never commit `backend/.env`. It is listed in `backend/.gitignore`.

### 3. Start the back end

In a terminal, from the repository folder:

```bash
cd backend
npm install
npm start
```

The API runs on http://localhost:3000. Check it with http://localhost:3000/api/health, which answers `{ "status": "ok" }`.

### 4. Start the front end

In a second terminal, from the repository folder:

```bash
cd frontend
npm install
npm run dev
```

Open the address Vite prints, http://localhost:5173 by default. Keep the back end running at the same time.
