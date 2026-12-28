import type { Faq } from '@/lib/site';

export interface Landing {
  path: string;
  crumb: string;
  /** Page between Home and this one in the breadcrumb. */
  parent?: { name: string; path: string };
  title: string;
  description: string;
  h1: string;
  /** Direct answer to the question the page is about. Kept short so it can be quoted on its own. */
  answer: string;
  cta: string;
  createHref: string;
  video: string;
  poster: string;
  videoLabel: string;
  /** Small line under the video. */
  note?: string;
  square?: boolean;
  steps: { name: string; text: string }[];
  sections: { h2: string; body?: string[]; list?: { term: string; text: string }[] }[];
  faqs: Faq[];
  related: string[];
}

export const LANDINGS: Record<string, Landing> = {
  'image-to-video': {
    path: '/image-to-video',
    crumb: 'Image to video',
    title: 'Image to Video Converter: Free, No Watermark | Videlto',
    description: 'Turn an image into a video with camera movement, text and music. Free, no account and no watermark. The MP4 is made in your browser, so the image is not uploaded.',
    h1: 'Turn an image into a video',
    answer:
      'To turn an image into a video, open Videlto, add the image, type a short headline and press “Make my video”. Videlto adds camera movement, text and music, then saves an MP4 of 6 to 20 seconds. It is free, needs no account and adds no watermark.',
    cta: 'Convert an image',
    createHref: '/create',
    video: '/showcase/story.mp4',
    poster: '/showcase/story.jpg',
    videoLabel: 'A still photo of a truck turned into a moving vertical video',
    steps: [
      { name: 'Add your image', text: 'Upload it, drag it in, paste it, or paste a link to it. JPG, PNG and WebP all work.' },
      { name: 'Choose how it moves', text: 'Story glides across the image. Spotlight zooms slowly under a headline. Explainer points at details.' },
      { name: 'Save the video', text: 'Choose a size and download. The image itself is never redrawn, only moved and framed.' },
    ],
    sections: [
      {
        h2: 'Two kinds of image to video tool',
        body: [
          'Generative AI tools invent new frames, so a person can turn their head or water can start to flow. They can also change details you wanted to keep, such as the text on a label.',
          'Motion graphics tools, like Videlto, keep your image exactly as it is and add camera movement, text and sound around it. Choose this kind when the picture has to stay accurate, for example a product, a dish, a car or a property.',
        ],
      },
      {
        h2: 'Which images work best',
        list: [
          { term: 'Sharp and large', text: 'Aim for at least 1080 pixels on the short side. Small images look soft at full screen.' },
          { term: 'One clear subject', text: 'Leave some space around it so the camera has room to move.' },
          { term: 'Matching shape', text: 'A tall photo fills a vertical video. A wide photo works better in 1:1 or 16:9, or in the Story style, which pans across it.' },
        ],
      },
    ],
    faqs: [
      { q: 'Can I turn a JPG into an MP4?', a: 'Yes. Add the JPG, choose a style and download. In current Chrome, Edge and Safari the file is an MP4 with H.264 video, which social apps accept.' },
      { q: 'Can I use more than one image?', a: 'Yes, up to five. The first is the main shot and the others appear in later scenes.' },
      { q: 'Can it make a person in my photo move or talk?', a: 'No. Videlto moves the camera and adds text and sound. It does not generate new movement inside the photo.' },
    ],
    related: ['/photo-to-video', '/guides/video-ad-sizes', '/tools/image-resizer'],
  },

  'photo-to-video': {
    path: '/photo-to-video',
    crumb: 'Photo to video',
    title: 'Photo to Video Maker With Music: Free Online | Videlto',
    description: 'Make a video from one to five photos with music, text and your logo. Works in the browser on phone or computer. Free, with no watermark and no sign-up.',
    h1: 'Make a video from your photos',
    answer:
      'Videlto makes one short video from one to five photos. Add the photos, choose a music track and type the words you want on screen. The video is put together in your browser and saved to your device, free and without a watermark.',
    cta: 'Add your photos',
    createHref: '/create',
    video: '/showcase/spotlight.mp4',
    poster: '/showcase/spotlight.jpg',
    videoLabel: 'A photo of a burger and fries turned into a video with a price badge',
    steps: [
      { name: 'Pick one to five photos', text: 'Put the strongest one first. It is the main shot and sets the colours.' },
      { name: 'Add music and words', text: 'Use a built-in track, your own audio file, or a voiceover you record in the browser.' },
      { name: 'Download and post', text: 'Save the video and a cover image, then copy a ready-made caption with hashtags.' },
    ],
    sections: [
      {
        h2: 'Take a better photo in one minute',
        list: [
          { term: 'Use window light', text: 'Stand the product beside a window and switch off the ceiling light. Mixed light makes colours look wrong.' },
          { term: 'Clean the lens', text: 'A smudged phone lens is the most common reason a photo looks hazy.' },
          { term: 'Step back and zoom a little', text: 'Holding the phone very close bends straight edges. Two steps back with a slight zoom keeps the shape true.' },
          { term: 'Try a plain background', text: 'A single-colour wall or sheet of paper lets you remove the background with one tick.' },
        ],
      },
      {
        h2: 'What the music costs',
        body: [
          'Nothing. The built-in tracks are generated on your device each time, so they are not recordings that somebody else owns. If you add your own song, check that you have the right to use it, because apps can mute a post that uses music without a licence.',
        ],
      },
    ],
    faqs: [
      { q: 'Do I need to install an app?', a: 'No. It runs in an up-to-date browser on a phone or computer.' },
      { q: 'Are my photos stored anywhere?', a: 'Photos added from your device stay in the browser tab and are gone when you close it. Your brand name, logo and settings are remembered on that device so the next video is quicker.' },
      { q: 'How long can the video be?', a: 'Between 6 and 20 seconds. The slider is in the Style section.' },
    ],
    related: ['/image-to-video', '/guides/product-photo-to-video-ad', '/tools/caption-generator'],
  },

  'ai-product-video': {
    path: '/ai-product-video',
    crumb: 'Product video maker',
    title: 'Product Video Maker With Optional AI Copy: Free | Videlto',
    description: 'Make a product video that shows your real product, not an AI redraw. Label its features, add a price and export every size. AI wording is optional.',
    h1: 'Product videos that show the real product',
    answer:
      'Videlto makes product videos from the photos you already have. It animates your real photo instead of asking AI to redraw it, so labels, colours and proportions stay correct. AI is optional and only suggests wording. You check and edit every line before you download.',
    cta: 'Make a product video',
    createHref: '/create?style=explainer',
    video: '/showcase/explainer.mp4',
    poster: '/showcase/explainer.jpg',
    videoLabel: 'A product video with pointers naming the ingredients of a pizza',
    steps: [
      { name: 'Add the product photo', text: 'A plain background can be removed so the product stands on a clean colour.' },
      { name: 'List up to four features', text: 'Write them as you would say them: “Holds 8 cards”, “Full-grain leather”.' },
      { name: 'Place the pointers', text: 'Drag each number onto the part of the photo it describes, then download.' },
    ],
    sections: [
      {
        h2: 'Where AI helps, and where it gets in the way',
        body: [
          'AI is useful for a first draft of a headline. It is risky for the product itself: a generated video can bend a logo, change a stitch pattern or add a button that is not there, and a buyer may then receive something that does not match the ad.',
          'So Videlto keeps the two apart. The picture is always your photo. The words come from what you type, with an AI headline as an option. If you never press the AI button, no AI is involved.',
        ],
      },
      {
        h2: 'Which style suits which product',
        list: [
          { term: 'Explainer', text: 'Products with parts worth naming: gadgets, bags, skincare sets, food.' },
          { term: 'Spotlight', text: 'Products people already understand, where the price or offer is the news.' },
          { term: 'Story', text: 'Large or detailed things that reward a slow look: furniture, vehicles, clothing.' },
        ],
      },
    ],
    faqs: [
      { q: 'Will the product look different in the video?', a: 'No. The photo is moved, framed and, if you choose, cut out from a plain background. The product is not regenerated.' },
      { q: 'What does the AI button send, and where?', a: 'A small copy of your main photo and the text you typed go to Google Gemini, which returns suggested headlines. Nothing is sent unless you press the button.' },
      { q: 'Does Videlto make up claims about my product?', a: 'No. The built-in writer only uses the facts you type. The AI option suggests a headline and never changes your features. A suggested headline with describing words you did not type is thrown away before you see it. Still read every headline before you publish.' },
    ],
    related: ['/ecommerce-video-ads', '/guides/product-photo-to-video-ad', '/tools/color-palette'],
  },

  'ecommerce-video-ads': {
    path: '/ecommerce-video-ads',
    crumb: 'Ecommerce video ads',
    title: 'Ecommerce Video Ad Maker: All 4 Sizes, Free | Videlto',
    description: 'Make video ads for your online shop from product photos. Export 9:16, 4:5, 1:1 and 16:9 together, with your logo, price and button. Free, no watermark.',
    h1: 'Video ads for your online shop',
    answer:
      'Videlto turns a product photo into a video ad with your logo, price and call to action, and exports it in four sizes at once: 9:16, 4:5, 1:1 and 16:9. That covers Reels, TikTok, Shorts, feeds and YouTube. It is free, so you can test several headlines without paying for each one.',
    cta: 'Make a shop ad',
    createHref: '/create?style=spotlight',
    video: '/showcase/dosa.mp4',
    poster: '/showcase/dosa.jpg',
    videoLabel: 'A square video ad with an offer badge and order button',
    square: true,
    steps: [
      { name: 'Set your brand once', text: 'Add your logo, colour and shop name. They are remembered on your device for the next product.' },
      { name: 'Add the product and offer', text: 'Name, features, price and button text. Leave out anything that does not apply.' },
      { name: 'Export every size', text: 'Make all four videos in one go, plus a cover image and captions.' },
    ],
    sections: [
      {
        h2: 'A simple way to test ads',
        body: [
          'Change one thing at a time. Make three versions of the same ad with different headlines and keep the photo, price and length the same. Run them to the same audience for the same number of days, then keep the winner and test the photo next. If two things change at once, you cannot tell which one made the difference.',
        ],
      },
      {
        h2: 'Before you publish a shop ad',
        list: [
          { term: 'The first second', text: 'The product should be visible straight away, not after an intro.' },
          { term: 'Sound off', text: 'Watch it muted. If the message is lost, put it on screen.' },
          { term: 'Same price everywhere', text: 'The price in the ad must match the product page, including currency.' },
          { term: 'Paid placement', text: 'For 9:16, tick “This is a paid ad” so your text stays above the buttons that apps add.' },
        ],
      },
    ],
    faqs: [
      { q: 'Does it work with Shopify, Etsy, Amazon or WooCommerce?', a: 'It is not a plug-in, so it works with any shop. Upload your product photo or paste its image link, then use the finished video wherever that shop or ad platform accepts video.' },
      { q: 'Can I make many ads at once?', a: 'You can export all four sizes of one ad together. For several products, make them one after another. Your brand settings stay in place.' },
      { q: 'Does a video ad guarantee more sales?', a: 'No, and be careful with any tool that promises it. Results depend on the product, price, audience and budget. What Videlto does is make it cheap to try more versions.' },
    ],
    related: ['/ai-product-video', '/guides/video-ad-sizes', '/tools/image-resizer'],
  },

  'restaurant-video-ads': {
    path: '/restaurant-video-ads',
    crumb: 'Restaurant video ads',
    title: 'Restaurant Video Ad Maker: Dish Photo to Reel | Videlto',
    description: 'Make a video for today’s special from one photo of the dish. Add ingredients, price and your handle, then post it to Reels, Status or a menu screen. Free.',
    h1: 'Turn a photo of a dish into a video ad',
    answer:
      'Restaurants, cafés and home kitchens can use Videlto to turn one photo of a dish into a short video with the ingredients, the price and how to order. Make it on a phone before service, then post it to Reels, WhatsApp Status or a screen in the shop. It is free and has no watermark.',
    cta: 'Make a dish video',
    createHref: '/create?style=explainer',
    video: '/showcase/salad.mp4',
    poster: '/showcase/salad.jpg',
    videoLabel: 'A square video of a salad bowl with its ingredients labelled',
    square: true,
    steps: [
      { name: 'Photograph the dish', text: 'Shoot near a window while it is fresh. From above for bowls and pizza, from table height for burgers and stacks.' },
      { name: 'Add the menu details', text: 'Dish name, up to four ingredients, the price, and a button such as “Order on WhatsApp”.' },
      { name: 'Post it today', text: 'Download the vertical video for Reels and Status, and the landscape one for a screen.' },
    ],
    sections: [
      {
        h2: 'Ideas you can make this week',
        list: [
          { term: 'Today’s special', text: 'Spotlight style, one dish, one price, “Until 3 pm” in the offer box.' },
          { term: 'What goes into it', text: 'Explainer style with four ingredients. Good for dishes people do not know yet.' },
          { term: 'The room', text: 'Story style across a wide photo of your dining room or terrace, with your opening hours.' },
          { term: 'Combo or festival offer', text: 'Put the combo price in the badge and the last day in the offer text.' },
        ],
      },
      {
        h2: 'Be careful with food claims',
        body: ['Only write what is true for every plate you serve. Words such as “vegan”, “gluten free” or “organic” matter to people with allergies and are regulated in many countries.'],
      },
    ],
    faqs: [
      { q: 'Can I write in Hindi or another language?', a: 'Yes. Type your words in your own language and they appear in the video as typed. The suggested headlines are in English, so replace them with your own.' },
      { q: 'Can I show prices in rupees or other currencies?', a: 'Yes. The price box takes any symbol, such as ₹, $, € or £.' },
      { q: 'Can I play the video on a TV in the shop?', a: 'Yes. Choose 16:9 and copy the file to a USB stick. Most TVs that play MP4 files will play it, and many can repeat it.' },
    ],
    related: ['/photo-to-video', '/tools/caption-generator', '/guides/product-photo-to-video-ad'],
  },
};
