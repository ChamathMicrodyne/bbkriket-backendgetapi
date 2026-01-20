import axios from "axios";
import FormData from "form-data";

export const fetchLiveMatch = async (match_id) => {
  const fd = new FormData();
  fd.append("match_id", match_id.toString());

  const url = `${process.env.API_URL}${process.env.API_PLAN}/liveMatch/${process.env.API_TOKEN}`;

  const res = await axios.post(url, fd, {
    headers: fd.getHeaders()
  });

  // 🔥 unwrap ONCE
  return res.data?.data || null;
};
