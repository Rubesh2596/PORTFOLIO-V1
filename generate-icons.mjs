import fs from "node:fs";
const sets = ["devicon", "lucide", "simple-icons"].map((k) =>
  JSON.parse(
    fs.readFileSync("node_modules/@iconify-json/" + k + "/icons.json"),
  ),
);
let category,
  skills = [];
for (let line of fs.readFileSync("skills.txt", "utf8").trim().split(/\r?\n/)) {
  let [key, name, note] = line.split("|");
  if (!name) {
    category = key;
    continue;
  }
  let pack = sets[key.startsWith(":") ? 1 : key.startsWith("+") ? 2 : 0],
    id = key.replace(/^[:+]/, ""),
    icon = pack.icons[id];
  if (!icon) throw Error(id);
  let color =
    { minio: "#fc4166", "file-spreadsheet": "#43cc87" }[id] ||
    ["#ff865a", "#83b6ff", "#56d3bb", "#be9cf9"][skills.length % 4];
  let svg =
    '<svg aria-hidden="true" viewBox="0 0 ' +
    (icon.width || pack.width || 16) +
    " " +
    (icon.height || pack.height || 16) +
    '" style="color:' +
    color +
    '" fill="currentColor">' +
    icon.body
      .replaceAll("#181616", "#fafafa")
      .replaceAll("#850000", "#ef5350") +
    "</svg>";
  skills.push({ id, name, note, category, svg });
}
fs.writeFileSync("icons.json", JSON.stringify(skills));
console.log(skills.length + " skill icons");
