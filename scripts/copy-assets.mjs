// tsc does not copy JSON that nothing imports: the playground fetches api-docs.json next to itself.
import { copyFileSync } from "node:fs";
copyFileSync("src/browser/api-docs.json", "dist/browser/api-docs.json");
