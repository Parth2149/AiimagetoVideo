import type { TemplateId } from '@/lib/studio/templates';
import type { Landing } from './landings';

/** One page per ad template. Example brands and prices in the videos are made up, and the pages say so. */
type TemplatePage = Omit<Landing, 'path' | 'createHref' | 'video' | 'poster' | 'related'> & { related: string[] };

const PAGES: Record<TemplateId, TemplatePage> = {
  sale: {
    crumb: 'Sale',
    title: 'Sale Video Maker: Free Sale Ad Template | Videlto',
    description: 'Make a sale video from one product photo. Type your discount and it goes on a large badge from the first second. Free, no account and no watermark.',
    h1: 'Sale video template',
    answer:
      'To make a sale video, open the Sale template, add a product photo and type your discount, such as “20% off”. Videlto puts it on a large badge from the first second, shows your features one at a time and ends on your button. You download an MP4, free and without a watermark.',
    cta: 'Use the Sale template',
    videoLabel: 'Example sale ad: a burger with a 20% off badge',
    steps: [
      { name: 'Add the product photo', text: 'Use the item people already ask about. One clear photo is enough.' },
      { name: 'Type the real offer', text: 'Put the discount in Offer and the sale price in Price. Both appear on the badge.' },
      { name: 'Say when it ends', text: 'Add the end date as a feature, for example “Ends Sunday”. Then download the video.' },
    ],
    sections: [
      {
        h2: 'What to type',
        list: [
          { term: 'Offer', text: '“20% off”, “Buy 2 get 1” or “Half price”. Two to four words stay readable on the badge.' },
          { term: 'Price', text: 'The price people will pay now, not the old one.' },
          { term: 'Features', text: 'Two reasons to want the item, then the end date.' },
          { term: 'Button', text: 'Say where the sale is: “Shop the sale”, “Visit the store” or “Order on WhatsApp”.' },
        ],
      },
      {
        h2: 'Before you post it',
        body: [
          'Check that the price in the video matches the price at the till or on your website. A video keeps being shared after a sale ends, so an end date saves you awkward messages later.',
          'If you run it as a paid ad, tick “This is a paid ad”. It keeps the text clear of the button that apps add at the bottom.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I show the old price and the new price?', a: 'The badge has room for one offer and one price. To show both, put the new price in Price and write the old one as a feature, such as “Was $40”.' },
      { q: 'Does Videlto add a countdown?', a: 'No. Type the end date as a feature instead. It stays correct however late somebody sees the video.' },
      { q: 'What if I leave the offer empty?', a: 'The video has no badge. Videlto reminds you to add your offer and never makes one up.' },
    ],
    related: ['/templates/festival', '/ecommerce-video-ads', '/guides/video-ad-sizes'],
  },

  'new-arrival': {
    crumb: 'New arrival',
    title: 'New Arrival Video Template: Free Maker | Videlto',
    description: 'Show a new product with a full-screen video made from your photos. The camera moves across the details while short lines appear. Free and without a watermark.',
    h1: 'New arrival video template',
    answer:
      'The New arrival template turns one to five photos of a new product into a full-screen video. The camera moves across each photo while your headline and features appear one at a time. Add the photos, type the name, and download an MP4 for free.',
    cta: 'Use the New arrival template',
    videoLabel: 'Example new arrival ad: a truck shown full screen under the words Just in',
    steps: [
      { name: 'Add up to five photos', text: 'Start with the whole product, then add close-ups. Each photo gets its own moment.' },
      { name: 'Name it', text: 'Type the product name. The headline becomes “Just in:” followed by that name, and you can change it.' },
      { name: 'Add what is new', text: 'Type up to four short facts, such as colours, sizes or materials. Then download.' },
    ],
    sections: [
      {
        h2: 'Photos that suit this template',
        list: [
          { term: 'Tall photos', text: 'They fill a vertical video completely. Phone photos taken upright are ideal.' },
          { term: 'Close-ups', text: 'Stitching, texture, a label or a clasp. These are what people zoom in on.' },
          { term: 'In use', text: 'One photo of the item being worn, held or placed gives a sense of size.' },
        ],
      },
      {
        h2: 'Launching several products',
        body: [
          'Make one video for each product instead of one for the whole range. Each is easier to follow, and you get several posts instead of one.',
          'After the first, press “New ad, same brand”. Your logo, colours and link stay, and only the photos and words are cleared.',
        ],
      },
    ],
    faqs: [
      { q: 'How long is the video?', a: 'About 10 seconds with one photo, and roughly 2 seconds more for each extra photo. You can set any length from 6 to 20 seconds.' },
      { q: 'Can I use it before the product is on sale?', a: 'Yes. Change the headline to “Coming soon” and put the date in the features.' },
      { q: 'Do I need a professional photo?', a: 'No. A sharp phone photo in daylight works. Avoid small or blurry images, because they fill the whole screen here.' },
    ],
    related: ['/templates/product-tour', '/photo-to-video', '/tools/image-resizer'],
  },

  festival: {
    crumb: 'Festival offer',
    title: 'Festival Offer Video Maker: Diwali, Eid & More | Videlto',
    description: 'Make a festival offer video for Diwali, Eid, Christmas or any occasion. Type the festival, add a product photo and download an MP4. Free, no watermark.',
    h1: 'Festival offer video template',
    answer:
      'To make a festival offer video, open the Festival offer template, type the occasion, such as Diwali, Eid or Christmas, and add a product photo. The headline becomes “Diwali special:” with your product name, and your offer goes on a badge. The MP4 is free and has no watermark.',
    cta: 'Use the Festival template',
    videoLabel: 'Example festival ad: a masala dosa under the words Diwali special',
    steps: [
      { name: 'Type the occasion', text: 'Choose from the list or type your own, including a local festival or your shop’s birthday.' },
      { name: 'Add product and offer', text: 'Add the photo, the product name and the festive price or offer.' },
      { name: 'Say how to order in time', text: 'Add the last order date as a feature, then download the video.' },
    ],
    sections: [
      {
        h2: 'Facts people look for before a festival',
        list: [
          { term: 'Last order date', text: '“Order by Friday” is more useful than “Hurry”.' },
          { term: 'Delivery or pickup', text: 'Say which you offer, and where.' },
          { term: 'Gift wrapping', text: 'Mention it if you do it. It saves the buyer a job.' },
          { term: 'Box size', text: 'For sweets and hampers, say the number of pieces or the weight.' },
        ],
      },
      {
        h2: 'One photo, several festivals',
        body: [
          'Change the occasion and the headline updates by itself, so the same product photo can be used again through the year. Change the colour under Brand to suit each day.',
          'Press “New idea” to switch between wordings, such as “Diwali special:” and “Happy Diwali”. You can also type your own greeting in any language the font supports.',
        ],
      },
    ],
    faqs: [
      { q: 'Which festivals can I use?', a: 'Any of them. The list suggests common ones such as Diwali, Eid, Christmas, Holi and New Year, but you can type whatever you like.' },
      { q: 'Does it add lamps, lights or other festival pictures?', a: 'No. The video uses your own photo, your colour and text. If you want decorations, include them when you take the photo.' },
      { q: 'Can I send the video on WhatsApp?', a: 'Yes. Download the 9:16 size for Status, or 1:1 to send in a chat.' },
    ],
    related: ['/templates/sale', '/restaurant-video-ads', '/tools/caption-generator'],
  },

  'menu-special': {
    crumb: 'Menu special',
    title: 'Daily Special Video Template for Restaurants | Videlto',
    description: 'Turn a photo of today’s dish into a video that points at what is on the plate, with the price and how to order. Free, no account and no watermark.',
    h1: 'Menu special video template',
    answer:
      'The Menu special template turns one photo of a dish into a “Today’s special” video. Labels point at up to four things on the plate, a badge shows the price, and the last scene says how to order. It is free, and you can make it on a phone.',
    cta: 'Use the Menu special template',
    videoLabel: 'Example menu special ad: a salad bowl with labels pointing at each ingredient',
    steps: [
      { name: 'Photograph the dish', text: 'Shoot from above or at a slight angle, close to a window, with the whole plate in view.' },
      { name: 'Name what is on it', text: 'Type up to four ingredients or sides, then drag each number onto the right spot.' },
      { name: 'Add price and order details', text: 'Type the price and your handle, phone number or address. Then download.' },
    ],
    sections: [
      {
        h2: 'A routine for posting every day',
        body: [
          'Your restaurant name, logo and colours are remembered on your device. Tomorrow, press “New ad, same brand”, choose Menu special again, add the new photo and change the name and price.',
          'Post the 9:16 size to Stories or Status before the lunch or dinner rush, when people are deciding what to eat.',
        ],
      },
      {
        h2: 'What to write on the labels',
        list: [
          { term: 'Name the food', text: '“Mint chutney” tells people more than “Tasty sides”.' },
          { term: 'Mention spice and diet', text: 'If the dish is hot, vegetarian or contains nuts, use a label to say so. Check it is correct first.' },
          { term: 'Keep it short', text: 'Two or three words fit best. Add a short note after a colon if you need it.' },
        ],
      },
    ],
    faqs: [
      { q: 'Can I show more than one dish?', a: 'Yes. Add up to five photos. The labels point at the first photo, and each other photo gets its own scene.' },
      { q: 'Can I use it for a full menu?', a: 'It suits one dish at a time. For several dishes, make a short video for each and post them through the week.' },
      { q: 'Can I add a phone number for orders?', a: 'Yes. Type it in “Website or @handle” and it appears under the button.' },
    ],
    related: ['/restaurant-video-ads', '/templates/now-open', '/tools/caption-generator'],
  },

  'now-open': {
    crumb: 'Now open',
    title: 'Now Open Video Template: Shop Opening Ad | Videlto',
    description: 'Announce a new shop, café or branch with a video made from your own photos. Shows your name, opening hours and address. Free and without a watermark.',
    h1: 'Now open video template',
    answer:
      'The Now open template announces a new shop, café, salon or branch. Add a photo of the place or of what you sell, type your name, opening hours and address, and Videlto makes a full-screen video that says “We are now open”. It is free, with no account.',
    cta: 'Use the Now open template',
    videoLabel: 'Example opening ad: a pizza kitchen with the words We are now open',
    steps: [
      { name: 'Add photos of the place', text: 'The front door, the inside and one thing you sell work well together.' },
      { name: 'Type name, hours and address', text: 'Put your name under Brand. Type the hours and street as features, one on each line.' },
      { name: 'Download and post', text: 'Use 9:16 for Stories and Status, and 1:1 or 4:5 for feeds and local groups.' },
    ],
    sections: [
      {
        h2: 'What new customers need to know',
        list: [
          { term: 'Where', text: 'Street and a landmark. “Next to the post office” helps more than a postcode.' },
          { term: 'When', text: 'Opening days and hours. Type “Open daily: 8 am to 9 pm” to show it on two lines.' },
          { term: 'What', text: 'Say what you are in a few words, such as “Bakery and coffee bar”.' },
          { term: 'Why now', text: 'If you have an opening offer, put it in Offer. If not, leave it empty.' },
        ],
      },
      {
        h2: 'Other uses',
        body: [
          'The same setup works when you move, reopen after repairs or start opening on Sundays. Change the headline to “We have moved” or “Now open Sundays” and update the address or hours.',
          'Take the outside photo from across the street, so people recognise the building when they arrive.',
        ],
      },
    ],
    faqs: [
      { q: 'Can I add a map?', a: 'Not as a feature. You can take a screenshot of your own simple map and add it as one of the five photos.' },
      { q: 'Can I make it before opening day?', a: 'Yes. Change the headline to “Opening Friday” or your date, then make a second version once you are open.' },
      { q: 'I have no photo of the shop. What can I use?', a: 'Use a product photo. The template works with anything you sell, as in the example video.' },
    ],
    related: ['/templates/menu-special', '/image-to-video', '/tools/color-palette'],
  },

  'product-tour': {
    crumb: 'Product tour',
    title: 'Product Demo Video Template From a Photo | Videlto',
    description: 'Make a product tour video from a photo. Labels point at up to four features, and extra photos get their own scene. Free, no account and no watermark.',
    h1: 'Product tour video template',
    answer:
      'The Product tour template makes a short product demo video from a photo. Labels appear one by one and point at up to four features, and you drag each pointer to the right spot. Extra photos get their own scene. It is free and needs no filming.',
    cta: 'Use the Product tour template',
    videoLabel: 'Example product tour: a truck with four labels pointing at its parts',
    steps: [
      { name: 'Choose a clear photo', text: 'Pick an angle where the parts you want to talk about can be seen.' },
      { name: 'List the features', text: 'Type up to four, one on each line. Add a short note after a colon if it needs explaining.' },
      { name: 'Place the pointers', text: 'Drag each number onto the part it describes, check the preview and download.' },
    ],
    sections: [
      {
        h2: 'Choosing four features',
        body: [
          'Pick things a buyer cannot tell at a glance: what it is made of, how much it holds, what comes in the box. Skip words such as “premium” that could describe anything.',
          'Put the feature people ask about most first, because some viewers will not watch to the end.',
        ],
      },
      {
        h2: 'Where to use it',
        list: [
          { term: 'Product page', text: 'Make the 1:1 or 16:9 size and add it next to your photos.' },
          { term: 'Marketplace listing', text: 'Check the site’s rules first. Some do not allow prices or links inside a video.' },
          { term: 'Customer questions', text: 'Send it in a chat when someone asks what the product includes.' },
        ],
      },
    ],
    faqs: [
      { q: 'Is this a real demo of the product working?', a: 'No. It points at features on a still photo. To show something in motion, such as a zip or a hinge, film a short clip with your phone.' },
      { q: 'Can the labels point at different photos?', a: 'The pointers are on the first photo. Other photos appear in later scenes with a feature listed underneath.' },
      { q: 'What if I only have two features?', a: 'That is fine. The layout adjusts to between one and four labels.' },
    ],
    related: ['/ai-product-video', '/templates/new-arrival', '/guides/product-photo-to-video-ad'],
  },
};

export function templatePage(id: TemplateId): Landing {
  return {
    ...PAGES[id],
    path: `/templates/${id}`,
    parent: { name: 'Ad templates', path: '/templates' },
    createHref: `/create?template=${id}`,
    video: `/showcase/template-${id}.mp4`,
    poster: `/showcase/template-${id}.jpg`,
    note: 'Example made with this template. The brand and price are made up.',
  };
}
