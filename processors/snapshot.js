import fs from "fs";

export function saveSnapshot(data) {
  const date = new Date().toISOString().split("T")[0];

  fs.writeFileSync(
    `data/snapshots/${date}.json`,
    JSON.stringify(data, null, 2)
  );
}
