import { writeFileSync } from "node:fs";
const sha = [process.env.VERCEL_GIT_COMMIT_SHA, process.env.GITHUB_SHA].find(value => /^[a-f0-9]{40}$/i.test(value ?? "")) ?? null;
writeFileSync(new URL("../public/release.json", import.meta.url), JSON.stringify({ commit: sha, schema: 1 }) + "\n");
