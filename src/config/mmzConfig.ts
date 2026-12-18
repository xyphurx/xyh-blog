export interface QuickNavLink {
	name: string;
	url: string;
	icon: string;
	desc?: string;
}

export interface ClotheslineCard {
	image: string;
	caption: string;
	tag: string;
	date: string;
	rotate: number;
	offsetY: number;
}

export interface MomentItem {
	id: string;
	content: string;
	date: string;
	tag: string;
	location?: string;
	pinned?: boolean;
}

export interface ProjectItem {
	name: string;
	description: string;
	category: string;
	status: string;
	tags: string[];
	url?: string;
}

export interface TimelineItem {
	date: string;
	title: string;
	description: string;
	category: string;
	tags: string[];
	featured?: boolean;
}

export interface SkillGroup {
	category: string;
	items: { name: string; level: string; note?: string }[];
}

export interface DeviceGroup {
	category: string;
	items: { name: string; spec: string; note?: string }[];
}

export interface CompassGroup {
	category: string;
	items: { name: string; url: string; desc: string }[];
}

export const HERO_IMAGE =
	"https://img.060205.xyz/file/背景/1780158176273_【哲风壁纸】原神-甘雨.png";

export const AVATAR_IMAGE =
	"https://img.060205.xyz/file/背景/1780241162131_头像.png";

export const mmzConfig = {
	brand: {
		name: "玉米蛋蛋",
		siteTitle: "玉米蛋蛋の日常",
		roleTag: "[记录生活 / 纯小菜菜]",
		motto: "春风若有怜花意",
		announcement: "可否许我再少年",
		footerWordmark: "UMILI",
		verticalLabel: "BLOG / 博客 · UMILI · CREATIVE",
		heroPill: "WELCOME TO UMILI'S BLOG · 向下滚动开启影像叙事",
		avatar: AVATAR_IMAGE,
		heroImage: HERO_IMAGE,
	},

	// 预留：左下角互动 Q 版角色（后续填入图片和台词并将 enable 改为 true 即可开启）
	mascot: {
		enable: false,
		image: "",
		lines: [] as string[],
	},

	// 预留：社交链接（后续填入 GitHub / B站 / QQ / Email 即可在名片与页脚自动显示）
	socials: [] as { name: string; url: string; icon: string }[],

	// 横向滚动晾衣绳照片墙（5 张，先用主图占位，后续可直接替换每张 image）
	clothesline: [
		{
			image: HERO_IMAGE,
			caption: "春风若有怜花意，可否许我再少年",
			tag: "日常碎片 · 01",
			date: "2026.12",
			rotate: -4,
			offsetY: -14,
		},
		{
			image: HERO_IMAGE,
			caption: "在数字世界里搭一间暖蓝色的小屋",
			tag: "建站纪念 · 02",
			date: "2026.12",
			rotate: 3.5,
			offsetY: 18,
		},
		{
			image: HERO_IMAGE,
			caption: "慢下来，把值得记住的瞬间挂在绳上",
			tag: "影像记录 · 03",
			date: "2026.12",
			rotate: -2.8,
			offsetY: -8,
		},
		{
			image: HERO_IMAGE,
			caption: "记录生活，偶尔折腾一点小技术",
			tag: "随手拍 · 04",
			date: "2026.12",
			rotate: 4.2,
			offsetY: 14,
		},
		{
			image: HERO_IMAGE,
			caption: "愿每一次打开，都能遇见好心情",
			tag: "尾声 · 05",
			date: "2026.12",
			rotate: -3.2,
			offsetY: -10,
		},
	] as ClotheslineCard[],

	// 首页底部扇形相册（7 张，先用主图占位）
	featuredAlbum: {
		title: "精选相册",
		subtitle: "定格喜欢的画面，点击卡片可展开查看大图",
		url: "/gallery/",
		photos: Array.from({ length: 7 }, (_, i) => ({
			image: HERO_IMAGE,
			title: `精选影像 #0${i + 1}`,
			date: "2026-12-18",
		})),
	},

	// 14 个子页面快捷导航（与参考站保持一致）
	quickLinks: [
		{ name: "归档", url: "/archive/", icon: "material-symbols:inventory-2-outline-rounded" },
		{ name: "分类", url: "/categories/", icon: "material-symbols:category-outline-rounded" },
		{ name: "标签", url: "/tags/", icon: "material-symbols:sell-outline" },
		{ name: "动态", url: "/moments/", icon: "material-symbols:chat-bubble-outline-rounded" },
		{ name: "项目", url: "/projects/", icon: "material-symbols:deployed-code-outline" },
		{ name: "相册", url: "/gallery/", icon: "material-symbols:photo-library-outline-rounded" },
		{ name: "番剧", url: "/bangumi/", icon: "material-symbols:live-tv-outline-rounded" },
		{ name: "时间线", url: "/timeline/", icon: "material-symbols:timeline" },
		{ name: "打赏", url: "/sponsor/", icon: "material-symbols:volunteer-activism-outline-rounded" },
		{ name: "友链", url: "/friends/", icon: "material-symbols:group-outline-rounded" },
		{ name: "关于", url: "/about/", icon: "material-symbols:person-outline-rounded" },
		{ name: "技能", url: "/skills/", icon: "material-symbols:bolt-outline-rounded" },
		{ name: "我的设备", url: "/devices/", icon: "material-symbols:devices-outline-rounded" },
		{ name: "网址导航", url: "/compass/", icon: "material-symbols:explore-outline-rounded" },
	] as QuickNavLink[],

	// 动态列表（按要求暂留空，后续直接往此数组添加对象即可）
	moments: [] as MomentItem[],

	// 项目展示（占位示例，可随时增改）
	projects: [
		{
			name: "玉米蛋蛋の日常",
			description: "基于 Astro 与 Cloudflare Pages 打造的暖蓝轻简约个人博客，支持横向滚动影像叙事与 14 个内容板块。",
			category: "博客",
			status: "持续更新",
			tags: ["Astro", "Tailwind", "Cloudflare Pages"],
			url: "https://www.umili.xyz",
		},
	] as ProjectItem[],

	// 时间线里程碑
	timeline: [
		{
			date: "2026-12-18",
			title: "「玉米蛋蛋の日常」正式上线",
			description: "完成博客迁移至 Cloudflare Pages，绑定 www.umili.xyz 与根域名 umili.xyz，上线暖蓝拼图底纹与横向影像叙事主页。",
			category: "建站里程碑",
			tags: ["建站", "Cloudflare"],
			featured: true,
		},
	] as TimelineItem[],

	// 技能栈
	skills: [
		{
			category: "日常折腾",
			items: [
				{ name: "Astro / 静态建站", level: "使用中", note: "搭建与定制个人博客" },
				{ name: "Markdown 写作", level: "常用", note: "记录日常思考与笔记" },
				{ name: "Cloudflare Pages", level: "使用中", note: "自动化部署与域名托管" },
			],
		},
		{
			category: "探索方向",
			items: [
				{ name: "AI 工具工作流", level: "探索中", note: "提升日常学习与创作效率" },
				{ name: "前端设计与排版", level: "学习中", note: "打磨干净耐看的个人网站" },
			],
		},
	] as SkillGroup[],

	// 我的设备
	devices: [
		{
			category: "主力设备",
			items: [
				{ name: "日常主机 / 电脑", spec: "Windows", note: "写博客、折腾工具与日常娱乐" },
			],
		},
		{
			category: "随身与外设",
			items: [
				{ name: "待补充", spec: "EDC / 键鼠 / 耳机", note: "后续在 src/config/mmzConfig.ts 中随时更新" },
			],
		},
	] as DeviceGroup[],

	// 网址导航
	compass: [
		{
			category: "常用工具",
			items: [
				{ name: "GitHub", url: "https://github.com", desc: "代码托管与开源项目宝库" },
				{ name: "Cloudflare", url: "https://dash.cloudflare.com", desc: "静态托管、DNS 与全球 CDN" },
				{ name: "Astro Docs", url: "https://docs.astro.build", desc: "现代内容驱动静态网站框架文档" },
			],
		},
		{
			category: "设计灵感",
			items: [
				{ name: "Icones", url: "https://icones.js.org", desc: "海量开源矢量图标检索" },
				{ name: "霞鹜文楷", url: "https://github.com/lxgw/LxgwWenKai", desc: "开源温润中文字体" },
			],
		},
	] as CompassGroup[],
};
