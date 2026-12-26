// Doge head API for Render. No dependencies, just Node.
//
// Who gets a head comes from two places, merged together:
//   1. the DOGE_IDS environment variable on Render (comma separated)
//   2. users.json next to this file
//
// Render's free tier wipes the disk on every restart, so the environment
// variable is the reliable place to edit the list from the dashboard.

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

function idsFromEnv() {
  return (process.env.DOGE_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

// Only these players see the "Doge's Pull Mod User" tags. Set OWNER_IDS on Render.
function ownerIds() {
  return (process.env.OWNER_IDS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function idsFromFile() {
  try {
    const raw = fs.readFileSync(path.join(__dirname, "users.json"), "utf8");
    const list = JSON.parse(raw).users;
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function allIds() {
  return [...new Set([...idsFromEnv(), ...idsFromFile()])];
}

const server = http.createServer((req, res) => {
  const url = req.url.split("?")[0];

  if (req.method === "GET" && url === "/users") {
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": "*",
    });
    res.end(JSON.stringify({ users: allIds(), owners: ownerIds() }));
    return;
  }

  if (req.method === "GET" && url === "/") {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("doge api ok");
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

server.listen(PORT, () => console.log("Listening on " + PORT));
