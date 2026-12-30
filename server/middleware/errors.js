// Express recognizes error middleware by these four arguments.
export function handleError(error, req, res, next) {
  if (error.code === 11000) {
    return res
      .status(409)
      .json({ message: "A record with these details already exists" });
  }
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Check the fields in your form" });
  }
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Request failed" });
}
