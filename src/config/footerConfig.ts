import type { FooterConfig } from "../types/config";

export const footerConfig: FooterConfig = {
	// 社交链接（按要求暂留空，后续随时补充）
	socialLinks: [],

	// 备案信息（留空不显示）
	beian: {
		icp: "",
		police: "",
		policeIcon: "",
		icpUrl: "",
		policeUrl: "",
	},

	// Powered by 信息
	poweredBy: [
		{ label: "框架", name: "Astro", href: "https://astro.build" },
		{
			label: "主题",
			name: "Firefly",
			href: "https://github.com/CuteLeaf/Firefly",
		},
	],
};
