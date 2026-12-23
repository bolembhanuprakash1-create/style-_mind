const handler = require("../backend/server");

module.exports = (req, res) => {
  const parsed = new URL(req.url || "/", "http://localhost");
  const targetPath = parsed.searchParams.get("__path");
  if (targetPath !== null) {
    parsed.searchParams.delete("__path");
    const qs = parsed.searchParams.toString();
    req.url = targetPath + (qs ? "?" + qs : "");
  }
  return handler(req, res);
};
