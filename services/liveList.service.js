import axios from "axios";

export const fetchLiveMatchList = async () => {
  const url = `${process.env.API_URL}${process.env.API_PLAN}/liveMatchList/${process.env.API_TOKEN}`;
  const res = await axios.get(url);
  return res.data?.data || [];
};
