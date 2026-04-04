import express from "express";
import fs from "fs";

const app = express();

app.get("/topics", (req, res) => {
  const latest = fs.readdirSync("data/snapshots").pop();

  const data = JSON.parse(
    fs.readFileSync(`data/snapshots/${latest}`)
  );

  res.json(data);
});

app.listen(3000, () => {
  console.log("API rodando");
});
