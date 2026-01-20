import Match from "../models/Match.js";

export const getMatchById = async (req, res) => {
  const match = await Match.findOne(
    { match_id: Number(req.params.match_id) },
    { "matchData.hash": 0 }
  ).lean();

  if (!match) {
    return res.status(404).json({ message: "Match not found" });
  }

  // Flatten matchData
  match.matchData = match.matchData.map(m => m.data);

  res.json(match);
};

export const getMatches = async (req, res) => {
  const match = await Match.find();

  if (!match) {
    return res.status(404).json({ message: "Match not found" });
  }

  res.json(match);
};