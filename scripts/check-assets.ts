import { access } from "node:fs/promises";

await access(new URL("../public/assets", import.meta.url));
console.log("에셋 디렉터리 확인 완료 (첫 단계에서는 CSS 임시 도형을 사용합니다). ");
