import { access, readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const root = new URL("../", import.meta.url);
const characterIds = ["character_main", ...Array.from({ length: 7 }, (_, index) => `character_${String(index + 1).padStart(2, "0")}`)];
const uiSource = new URL("../art-source/ui/generated/assets/", import.meta.url);
const uiFiles = (await readdir(uiSource)).filter((file) => file.endsWith(".png")).sort();
const requiredAssets = [
  "public/assets/backgrounds/officehub/officehub_background.png",
  "public/assets/ui/start/screen_start_background_01.png",
  "public/assets/ui/start/screen_start_background_02.png",
  ...characterIds.map((id) => `public/assets/characters/original/${id}.png`),
  ...uiFiles.map((file) => `public/assets/ui/game/${file}`),
  ...Array.from({ length: 13 }, (_, index) => `public/assets/cutscenes/prologue/${index + 1}.png`),
];

await Promise.all(requiredAssets.map((path) => access(new URL(path, root))));

const hash = async (url: URL) => createHash("sha256").update(await readFile(url)).digest("hex");
for (const id of characterIds) {
  const source = new URL(`art-source/characters/references/${id}.png`, root);
  const runtime = new URL(`public/assets/characters/original/${id}.png`, root);
  if (await hash(source) !== await hash(runtime)) throw new Error(`${id} 런타임 파일이 공식 원본과 다릅니다.`);
}
for (const file of uiFiles) {
  const source = new URL(`art-source/ui/generated/assets/${file}`, root);
  const runtime = new URL(`public/assets/ui/game/${file}`, root);
  if (await hash(source) !== await hash(runtime)) throw new Error(`${file} 런타임 파일이 승인 UI 원본과 다릅니다.`);
}

console.log(`필수 런타임 에셋 ${requiredAssets.length}개 확인 완료 (공식 캐릭터·UI 원본 해시 일치).`);
