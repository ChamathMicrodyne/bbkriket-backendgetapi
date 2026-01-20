// server.js

// ADD THIS AS THE VERY FIRST LINE — enables global logging to app.log
import "./logger.js";

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./config/db.js";

// Import the new separate logs route
import liveConsoleRoute from "./routes/logs.route.js";

import matchRoutes from "./routes/match.routes.js";
import { fetchLiveMatchList } from "./services/liveList.service.js";
import { fetchLiveMatch } from "./services/liveMatch.service.js";
import { saveLiveMatch } from "./services/saveMatch.service.js";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

// Your API routes
app.use("/api/match", matchRoutes);

// Beautiful live logs page — now from separate file
app.use("/logs", liveConsoleRoute);

// Polling function for live matches
const poll = async () => {
  try {
    const matches = await fetchLiveMatchList();
    console.log("------------------------------------------");
    console.log("Live matches:", matches.length);

    for (const m of matches) {
      try {
        const liveData = await fetchLiveMatch(m.match_id);
        await saveLiveMatch(liveData);
      } catch {
        console.log("Match fetch error:", m.match_id);
      }
    }
  } catch (err) {
    console.error("Polling error:", err.message);
  }
};

// Run poll every X seconds (set in .env)
setInterval(poll, Number(process.env.POLL_INTERVAL));

// Start server
app.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);