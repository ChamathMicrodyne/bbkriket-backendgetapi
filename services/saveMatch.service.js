import { log } from "console";
import Match from "../models/Match.js";
import crypto from "crypto";

const hashObject = (obj) =>
  crypto.createHash("sha1").update(JSON.stringify(obj)).digest("hex");

export const saveLiveMatch = async (apiData) => {
  if (!apiData?.match_id) return;

  const { match_id, ...rest } = apiData;

  let match = await Match.findOne({ match_id });

  if (!match) {
    match = new Match({
      match_id,
      ...rest,
      matchData: [],
    });
    console.log("🆕 Match created:", match_id);
  } else {
    // Update all top-level fields except matchData
    Object.assign(match, rest);
  }

  // === DYNAMICALLY DETERMINE CURRENT BATTING TEAM'S SCORE OBJECT ===
  const battingTeamId = apiData.batting_team?.toString();
  const ballingTeamId = apiData.balling_team?.toString();

  if (!battingTeamId) {
    console.warn("⚠️ No batting_team in apiData (Match is not started), skipping snapshot", apiData.match_id);
    await match.save();
    return;
  }

  // Determine which root score object contains the current innings
  // team_a_score or team_b_score will have either '1' (1st innings) or '2' (2nd innings)
  let currentInningsScoreObj = null;
  let isTeamA_Batting = false;

  if (battingTeamId === apiData.team_a_id?.toString()) {
    // Team A is batting → look into team_a_score
    currentInningsScoreObj = apiData.team_a_score?.["2"] || apiData.team_a_score?.["1"];
    isTeamA_Batting = true;
  } else if (battingTeamId === apiData.team_b_id?.toString()) {
    // Team B is batting → look into team_b_score
    currentInningsScoreObj = apiData.team_b_score?.["2"] || apiData.team_b_score?.["1"];
    isTeamA_Batting = false;
  }

  // Fallback warning
  if (!currentInningsScoreObj) {
    console.warn("⚠️ Could not find score object for batting team:", battingTeamId);
  }

  // Build the snapshot in the exact format your frontend expects
  const snapshot = {
    result: apiData.result || "",
    batting_team: battingTeamId,
    balling_team: ballingTeamId,

    // Dynamically assign based on who is batting
    team_a_scores: isTeamA_Batting ? currentInningsScoreObj : null,
    team_b_scores: !isTeamA_Batting ? currentInningsScoreObj : null,

    first_circle: apiData.first_circle || "",
  };

  const snapshotHash = hashObject(snapshot);

  // Avoid duplicates
  const exists = match.matchData.some((m) => m.hash === snapshotHash);

  if (!exists) {
    match.matchData.push({
      hash: snapshotHash,
      data: snapshot,
    });
    console.log("➕ matchData updated: ", match_id);
  } else {
    console.log("⏭️ Duplicate: ", match_id);
  }

  await match.save();
};