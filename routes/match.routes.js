import express from "express";
import { getMatchById, getMatches } from "../controllers/match.controller.js";

const router = express.Router();

router.get("/:match_id", getMatchById);
router.get("/", getMatches);

export default router;
