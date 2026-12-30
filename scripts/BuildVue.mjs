import { copyFileSync, mkdirSync } from "node:fs";
import { build } from "vite";

await build({
	configFile: false,
	publicDir: false,
	build: {
		outDir: "vue/dist",
		lib: {
			entry: "vue/Entry.ts",
			formats: ["es"],
			fileName: () => "index.js",
			cssFileName: "styles",
		},
		rollupOptions: { external: ["vue"] },
	},
});

mkdirSync("vue/dist/fonts", { recursive: true });
const font = "PretendardGOVVariable.woff2";
copyFileSync(`src/assets/font/${font}`, `vue/dist/fonts/${font}`);
copyFileSync("LICENSE", "vue/dist/LICENSE");
