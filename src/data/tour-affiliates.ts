export const affiliateDisclosure = "Some links are affiliate links — we may earn a commission at no extra cost to you.";

export const featuredTourPath = "melbourne-l202/from-melbourne-great-ocean-road-boutique-tour-in-reverse-t436239/";

export function tourCampaign(pathname: string, slot: "primary" | "avail" | "also" | "scraper") {
  const page = pathname.replace(/^\/+|\/+$/g, "").replace(/\//g, "_") || "home";
  return `gor_${page}_${slot}`;
}

export function tourAffiliateUrl(tourPath: string, campaign: string) {
  return `https://www.getyourguide.com/${tourPath}?partner_id=22VGUPO&utm_medium=online_publisher&cmp=${campaign}`;
}
