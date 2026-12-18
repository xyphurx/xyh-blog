import {
	LinkPreset,
	type NavBarConfig,
	type NavBarLink,
	type NavBarSearchConfig,
	NavBarSearchMethod,
} from "../types/config";
import { siteConfig } from "./siteConfig";

// 根据页面开关动态生成导航栏配置
const getDynamicNavBarConfig = (): NavBarConfig => {
	// 基础导航栏链接
	const links: (NavBarLink | LinkPreset)[] = [
		// 主页
		LinkPreset.Home,

		// 归档
		LinkPreset.Archive,
	];

	// 根据配置决定是否添加友链，在siteConfig关闭pages.friends时导航栏不显示友链
	if (siteConfig.pages.friends) {
		links.push(LinkPreset.Friends);
	}

	// 根据配置决定是否添加留言板，在siteConfig关闭pages.guestbook时导航栏不显示留言板
	if (siteConfig.pages.guestbook) {
		links.push(LinkPreset.Guestbook);
	}

	// 仅在启用了相册或番组计划时显示「我的」下拉菜单
	const myChildren = [
		...(siteConfig.pages.gallery ? [LinkPreset.Gallery] : []),
		...(siteConfig.pages.bangumi ? [LinkPreset.Bangumi] : []),
	];
	if (myChildren.length > 0) {
		links.push({
			name: "我的",
			url: "/my/",
			icon: "material-symbols:person",
			children: myChildren,
		});
	}

	// 仅启用关于页时直接平铺显示，开启赞助页时折叠为子菜单
	if (siteConfig.pages.sponsor) {
		links.push({
			name: "关于",
			url: "/content/",
			icon: "material-symbols:info",
			children: [LinkPreset.Sponsor, LinkPreset.About],
		});
	} else {
		links.push(LinkPreset.About);
	}

	// 仅返回链接，其它导航搜索相关配置在模块顶层常量中独立导出
	return { links } as NavBarConfig;
};

// 导航搜索配置
export const navBarSearchConfig: NavBarSearchConfig = {
	method: NavBarSearchMethod.PageFind,
};

export const navBarConfig: NavBarConfig = getDynamicNavBarConfig();
