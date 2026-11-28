// Zero-setup demo launcher: starts an embedded MongoDB, seeds sample data
// (only on first run), then boots the real app. No Atlas account needed.
//   npm run demo
const path = require("path");
const fs = require("fs");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const DB_DIR = path.join(__dirname, "..", ".demo-db");
const CATEGORIES = ["Trending", "Rooms", "Vibrant Hubs", "Castles", "Beaches", "Park", "Family-Friendly", "Great views"];
const DEMO_USER = { username: "demo", email: "demo@example.com", password: "demo1234" };

async function seed() {
  const User = require("../models/user.js");
  const Listing = require("../models/listing.js");
  if ((await Listing.countDocuments()) > 0) return;

  const owner = await User.register(new User({ username: DEMO_USER.username, email: DEMO_USER.email }), DEMO_USER.password);
  const { data } = require("../models/init/data.js");
  await Listing.insertMany(
    data.map((l, i) => ({ ...l, category: CATEGORIES[i % CATEGORIES.length], owner: owner._id }))
  );
  console.log(`Seeded ${data.length} listings. Demo login -> ${DEMO_USER.username} / ${DEMO_USER.password}`);
}

(async () => {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const mongod = await MongoMemoryServer.create({ instance: { dbPath: DB_DIR, storageEngine: "wiredTiger" } });
  const uri = mongod.getUri("wanderlust");

  // Set before app.js loads (dotenv never overrides existing vars).
  process.env.ATLASDB_URL = uri;
  process.env.SECRET = process.env.SECRET || "demo-secret";

  await mongoose.connect(uri);
  await seed();
  await mongoose.disconnect();

  require("../app.js");

  const stop = async () => { await mongod.stop(); process.exit(0); };
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
})().catch((e) => { console.error(e); process.exit(1); });
