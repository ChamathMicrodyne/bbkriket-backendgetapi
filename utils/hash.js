import crypto from "crypto";

export const createHash = (obj) =>
  crypto
    .createHash("sha1")
    .update(JSON.stringify(obj))
    .digest("hex");
