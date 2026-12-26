// Bundle the production build as a single file for visitors without Node.
import { readFileSync, writeFileSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
const template = read("dist/index.html");
const asset = (type) => {
  const path = template
    .match(new RegExp('/assets/[^"]+\\.' + type + '"'))[0]
    .slice(0, -1);
  return read("dist" + path);
};
const licenses = [
  ...["react", "react-dom", "scheduler", "lucide-react"].map(
    (name) => name + "\n" + read("node_modules/" + name + "/LICENSE"),
  ),
  ...["hand", "manrope", "serif"].map((font) =>
    read("public/" + font + "-license.txt"),
  ),
]
  .join("\n\n")
  .replaceAll("-->", "-- >");
const html = template
  .replace(/<script[^>]+src="\/assets\/[^"]+"[^>]*><\/script>/, "")
  .replace(
    /<link [^>]*href="\/assets\/[^"]+"[^>]*>/,
    () => "<style>" + asset("css") + "</style>",
  )
  .replace(
    "/favicon.svg",
    "data:image/svg+xml;base64," +
      readFileSync("public/favicon.svg").toString("base64"),
  )
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      asset("js").replace(/<\/script/gi, "<\\/script") +
      "</script>\n</body>",
  );
if (
  !html.includes("<style>") ||
  !html.includes("data:image/webp") ||
  html.includes("/assets/")
)
  throw Error("Unexpected asset format");
writeFileSync(
  "dist/catalogue.html",
  html + "\n<!-- Third-party notices\n" + licenses + "\n-->\n",
);
