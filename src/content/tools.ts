/** The four tools in the main bar. Each has its own background colour, taken from its sample photo. */
export type ToolId = 'video' | 'resizer' | 'captions' | 'palette';

export interface ToolInfo {
  id: ToolId;
  path: string;
  /** Short name for the main bar. */
  label: string;
  name: string;
  what: string;
  /** Page background behind the title. Dark text stays readable on all of them. */
  tint: string;
}

export const TOOLS: ToolInfo[] = [
  { id: 'video', path: '/create', label: 'Video maker', name: 'Video ad maker', what: 'Turn a product photo into an MP4 ad with text, music and your logo.', tint: '#d3dfec' },
  { id: 'resizer', path: '/tools/image-resizer', label: 'Image resizer', name: 'Image resizer', what: 'Get one photo in four social media sizes, without cropping it.', tint: '#d5e3c6' },
  { id: 'captions', path: '/tools/caption-generator', label: 'Captions', name: 'Caption and hashtag generator', what: 'Turn your product details into captions, hashtags and headlines.', tint: '#f6d3c4' },
  { id: 'palette', path: '/tools/color-palette', label: 'Colour palette', name: 'Colour palette from image', what: 'Pick any colour in a photo and copy its code.', tint: '#f4dfa6' },
];

export const getTool = (id: ToolId) => TOOLS.find((t) => t.id === id)!;
