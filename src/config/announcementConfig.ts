import type { AnnouncementConfig } from "../types/config";

export const announcementConfig: AnnouncementConfig = {
	// 公告标题
	title: "公告",

	// 公告列表（sort 越大越靠前）
	items: [
		{
			tag: "欢迎",
			title: "玉米蛋蛋の日常",
			content: "春风若有怜花意，可否许我再少年。欢迎来到 yoomidd 的小站！",
			time: "2026-12-18",
			link: "/about/",
			sort: 1,
		},
	],
};
