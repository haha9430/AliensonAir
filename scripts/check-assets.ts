import { access } from "node:fs/promises";

const requiredAssets = [
  "../public/assets/backgrounds/officehub/officehub_background.png",
];

await Promise.all(requiredAssets.map((path) => access(new URL(path, import.meta.url))));
console.log(`필수 런타임 에셋 ${requiredAssets.length}개 확인 완료.`);
