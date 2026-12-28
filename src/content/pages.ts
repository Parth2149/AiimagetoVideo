/** Every public page. The sitemap, llms.txt, header and footer all read from here. */
export interface SitePage {
  path: string;
  name: string;
  summary: string;
  group: 'main' | 'use' | 'template' | 'tool' | 'guide' | 'company';
  /** Date the content last changed. Update it when you edit the page. */
  updated: string;
  priority: number;
}

export const PAGES: SitePage[] = [
  { path: '/', name: 'Home', group: 'main', updated: '2026-12-29', priority: 1, summary: 'What Videlto does, example ads, how it works and common questions.' },
  { path: '/create', name: 'Video ad maker', group: 'main', updated: '2026-12-29', priority: 0.9, summary: 'The app itself: add photos, pick a style, download an MP4.' },
  { path: '/image-to-video', name: 'Image to video', group: 'use', updated: '2026-12-27', priority: 0.8, summary: 'Turn a still image into a video with motion, text and music.' },
  { path: '/photo-to-video', name: 'Photo to video', group: 'use', updated: '2026-12-27', priority: 0.8, summary: 'Turn one to five photos from your phone into one video.' },
  { path: '/ai-product-video', name: 'Product video maker', group: 'use', updated: '2026-12-27', priority: 0.8, summary: 'Make a product video that shows the real product, with optional AI wording.' },
  { path: '/ecommerce-video-ads', name: 'Ecommerce video ads', group: 'use', updated: '2026-12-27', priority: 0.8, summary: 'Make video ads for an online shop in every size.' },
  { path: '/restaurant-video-ads', name: 'Restaurant video ads', group: 'use', updated: '2026-12-27', priority: 0.8, summary: 'Turn a photo of a dish into a menu or offer video.' },
  { path: '/templates', name: 'Ad templates', group: 'template', updated: '2026-12-29', priority: 0.8, summary: 'Six ready-made starting points for common kinds of video ad.' },
  { path: '/templates/sale', name: 'Sale video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Put your discount on a large badge over the product.' },
  { path: '/templates/new-arrival', name: 'New arrival video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Give a new product a full-screen first look.' },
  { path: '/templates/festival', name: 'Festival offer video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Make an offer video for Diwali, Eid, Christmas or any occasion.' },
  { path: '/templates/menu-special', name: 'Menu special video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Point at what is on the plate and show the price.' },
  { path: '/templates/now-open', name: 'Now open video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Announce a new shop with its hours and address.' },
  { path: '/templates/product-tour', name: 'Product tour video template', group: 'template', updated: '2026-12-29', priority: 0.7, summary: 'Label up to four features on a product photo.' },
  { path: '/tools', name: 'Free tools', group: 'tool', updated: '2026-12-27', priority: 0.7, summary: 'All free image and caption tools in one place.' },
  { path: '/tools/image-resizer', name: 'Image resizer for social media', group: 'tool', updated: '2026-12-27', priority: 0.7, summary: 'Resize one photo to 9:16, 4:5, 1:1 and 16:9 without cropping it.' },
  { path: '/tools/caption-generator', name: 'Caption and hashtag generator', group: 'tool', updated: '2026-12-27', priority: 0.7, summary: 'Get three captions, hashtags and headline ideas from your product details.' },
  { path: '/tools/color-palette', name: 'Colour palette from image', group: 'tool', updated: '2026-12-27', priority: 0.7, summary: 'Pull the main colours out of a photo as hex codes.' },
  { path: '/guides/video-ad-sizes', name: 'Video ad sizes and safe zones', group: 'guide', updated: '2026-12-27', priority: 0.7, summary: 'Which video size to use for Reels, TikTok, Shorts, feeds and YouTube, and where text gets covered.' },
  { path: '/guides/product-photo-to-video-ad', name: 'How to turn a product photo into a video ad', group: 'guide', updated: '2026-12-27', priority: 0.7, summary: 'Step by step: choose the photo, write the words, pick a size and check the result.' },
  { path: '/about', name: 'About', group: 'company', updated: '2026-12-27', priority: 0.5, summary: 'What Videlto is, how it works and what it does not do.' },
  { path: '/privacy', name: 'Privacy', group: 'company', updated: '2026-12-27', priority: 0.3, summary: 'What stays on your device and the two optional features that use the network.' },
];

export const inGroup = (group: SitePage['group']) => PAGES.filter((p) => p.group === group);
