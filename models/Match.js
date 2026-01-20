import mongoose from "mongoose";

const MatchDataSchema = new mongoose.Schema(
  {
    hash: String,
    data: Object,
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const MatchSchema = new mongoose.Schema(
  {
    match_id: { type: Number, unique: true },

    series_id: Number,
    is_hundred: Number,
    match_status: String,
    series: String,
    match_date: String,
    match_time: String,
    matchs: String,

    venue_id: Number,
    venue: String,
    toss: String,

    series_type: String,
    match_type: String,
    match_status: String,
    is_scorecard: Number,

    fav_team: String,
    min_rate: Number,
    max_rate: Number,
    min_rate_1: String,
    max_rate_1: String,
    min_rate_2: String,
    max_rate_2: String,

    s_ovr: String,
    s_min: String,
    s_max: String,
    session: Object,

    team_a_id: Number,
    team_a: String,
    team_a_short: String,
    team_a_img: String,

    team_b_id: Number,
    team_b: String,
    team_b_short: String,
    team_b_img: String,

    team_a_scores: String,
    team_a_over: String,
    team_a_scores_over: Array,

    team_b_scores: String,
    team_b_over: String,
    team_b_scores_over: Array,

    matchData: [MatchDataSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Match", MatchSchema);
