import type { CompressionSettings } from '../types/compressor';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FeatureStep {
  title: string;
  description: string;
}

export interface SeoPageConfig {
  path: string;
  navLabel: string;
  breadcrumbLabel: string;
  title: string;
  metaDescription: string;
  h1: string;
  heroDescription: string;
  dropzoneHint: string;
  acceptedFormatsLabel: string;
  presetSettings: Partial<CompressionSettings>;
  howItWorksTitle: string;
  howItWorksSteps: FeatureStep[];
  editorialTitle: string;
  editorialParagraphs: string[];
  highlights: Array<{ label: string; detail: string }>;
  faqs: FaqItem[];
  relatedPaths: string[];
}

export const DEFAULT_SETTINGS: CompressionSettings = {
  preset: 'medium',
  quality: 78,
  outputFormat: 'original',
  targetSizeKb: null,
  resizeMode: 'original',
  maxWidth: 1920,
  scalePercent: 100,
  exactWidth: 1200,
  exactHeight: 800,
  lockAspectRatio: true,
  backgroundFill: '#ffffff',
};

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'How do I compress an image online?',
    answer:
      'Drag and drop your JPG, JPEG, PNG, or WebP files into the upload area above, or click Select Images to browse from your device. Choose a compression preset (Low, Medium, or High), fine-tune the quality slider or target KB limit if needed, and download your optimized images individually or together as a ZIP archive.',
  },
  {
    question: 'How can I reduce image size without losing quality?',
    answer:
      'Select the Low (90% quality) or Medium (78% quality) preset, or convert heavy JPG and PNG files to modern WebP format. Perceptual encoding removes redundant color data that the human eye cannot easily distinguish while keeping edges, textures, and typography sharp.',
  },
  {
    question: 'Is this image compressor free?',
    answer:
      'Yes. ImageResizer is 100% free to use with no account registration, no watermarks, and no daily file-count paywalls. You can compress single photos or batches of up to 50 images per session.',
  },
  {
    question: 'Can I compress JPG images?',
    answer:
      'Yes. Upload any standard .jpg or .jpeg photograph or graphic. Our browser-based encoder re-compresses JPEG data using adjustable quality levels, optional dimension resizing, or exact file-size targets such as 50KB, 100KB, or 200KB.',
  },
  {
    question: 'Can I compress PNG images?',
    answer:
      'Yes. Unlike basic browser canvas tools that ignore PNG quality settings, our optimizer uses smart color palette quantization to shrink 24-bit and 32-bit PNG files by 50–80% while preserving alpha transparency.',
  },
  {
    question: 'How do I compress an image to 100KB?',
    answer:
      'Click the 100 KB target button in the compression settings panel (or visit our dedicated Compress Image to 100KB tool). The optimizer automatically runs a binary search across quality levels—and scales dimensions slightly if necessary—so your downloaded file stays at or under 100KB.',
  },
  {
    question: 'Does image compression reduce quality?',
    answer:
      'Lossless PNG optimization (100% quality) preserves every pixel identically. Lossy compression at 75–90% quality achieves dramatic file size reductions (often 50–75% smaller) with virtually imperceptible visual differences, which you can verify immediately with our Before/After comparison slider.',
  },
  {
    question: 'Are uploaded images stored on your server?',
    answer:
      'No. All image decoding, resizing, format conversion, and compression happen locally inside your web browser using HTML5 Canvas and WebAssembly-grade JavaScript codecs. Your photos never leave your device.',
  },
];

export const SEO_PAGES: Record<string, SeoPageConfig> = {
  '/': {
    path: '/',
    navLabel: 'Home',
    breadcrumbLabel: 'Home',
    title: 'ImageResizer – Free Online Image Compressor & Resizer',
    metaDescription:
      'Compress JPG, PNG, JPEG, and WebP images online for free. Reduce image file size without noticeable quality loss directly in your browser.',
    h1: 'Free Online Image Compressor – Compress Images Without Losing Quality',
    heroDescription:
      'Compress JPG, PNG, JPEG, and WebP images online for free. Reduce image file size without noticeable quality loss. Upload your images, choose compression settings, and download optimized images instantly.',
    dropzoneHint: 'Supports JPG, JPEG, PNG, and WebP up to 50 MB each · Bulk upload supported',
    acceptedFormatsLabel: 'JPG, JPEG, PNG, WebP',
    presetSettings: { ...DEFAULT_SETTINGS },
    howItWorksTitle: 'How browser-based image optimization works',
    howItWorksSteps: [
      {
        title: '01. Add one or multiple images',
        description:
          'Drop up to 50 JPG, PNG, or WebP files straight from your desktop or phone. Everything stays local in memory.',
      },
      {
        title: '02. Dial in quality, format, or target KB',
        description:
          'Pick Low, Medium, or High compression, slide quality from 10% to 100%, set an exact KB ceiling, or resize pixel dimensions.',
      },
      {
        title: '03. Inspect before & after and download',
        description:
          'Verify visual sharpness with the interactive split-view slider, then save single files or download the entire batch as a ZIP.',
      },
    ],
    editorialTitle: 'Built for Core Web Vitals, faster pages, and private workflows',
    editorialParagraphs: [
      'Unoptimized hero banners and product photos are the leading cause of slow Largest Contentful Paint (LCP) scores on modern websites. Compressing assets before publishing cuts page weight dramatically, reduces mobile bandwidth usage, and improves search engine rankings.',
      'Unlike server-side upload tools that queue your files on remote storage, this optimizer processes pixels directly on your device. Whether you are preparing e-commerce catalogs, resizing passport and portal documents to 100KB, or converting legacy JPEGs to WebP, results appear in milliseconds.',
    ],
    highlights: [
      { label: 'Zero server storage', detail: '100% client-side Canvas & UPNG processing' },
      { label: 'Exact KB targeting', detail: 'Hit 50KB, 100KB, or 200KB upload limits reliably' },
      { label: 'Format conversion', detail: 'Convert between JPG, PNG, and WebP in one pass' },
      { label: 'Bulk ZIP download', detail: 'Optimize and export dozens of photos together' },
    ],
    faqs: HOME_FAQS,
    relatedPaths: [
      '/compress-jpg',
      '/compress-png',
      '/compress-webp',
      '/compress-image-to-100kb',
      '/jpg-to-webp',
      '/bulk-image-compressor',
    ],
  },
  '/compress-jpg': {
    path: '/compress-jpg',
    navLabel: 'Compress JPG',
    breadcrumbLabel: 'Compress JPG',
    title: 'Compress JPG Online – Free JPG & JPEG Size Reducer',
    metaDescription:
      'Reduce JPG and JPEG file size online without losing visual clarity. Fast, free browser-based JPG compressor with quality slider and bulk download.',
    h1: 'Compress JPG Online – Reduce JPEG File Size Without Losing Quality',
    heroDescription:
      'Shrink large digital camera photos, product shots, and JPEG graphics by up to 75% in seconds. Adjust JPEG quality precisely, resize dimensions, and download crisp optimized JPGs directly in your browser.',
    dropzoneHint: 'Drop JPG or JPEG photos here (PNG & WebP also accepted) · Max 50 MB',
    acceptedFormatsLabel: 'JPG, JPEG',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 78, outputFormat: 'image/jpeg' },
    howItWorksTitle: 'How to compress JPG and JPEG files cleanly',
    howItWorksSteps: [
      {
        title: '01. Load your JPG photographs',
        description:
          'Drag single or multiple .jpg and .jpeg files into the dropzone. Original dimensions and file sizes appear immediately.',
      },
      {
        title: '02. Select perceptual JPEG quality',
        description:
          'Use Medium (78%) for web publishing, Low (90%) for archival prints, or set a custom KB target for email and form portals.',
      },
      {
        title: '03. Compare clarity and save',
        description:
          'Check sky gradients and fine textures in the split preview, then download optimized JPG files individually or as a ZIP.',
      },
    ],
    editorialTitle: 'Why smart JPEG re-encoding preserves photographic detail',
    editorialParagraphs: [
      'Digital cameras and smartphones routinely save JPEGs at 95–100% quality with embedded metadata that inflates file sizes to 4–10 MB per photo. For web pages, portfolios, and email attachments, encoding between 72% and 85% quality removes invisible high-frequency noise while retaining natural skin tones and sharp edges.',
      'Combining moderate quality reduction with sensible max-width resizing (such as 1920px for hero banners or 1200px for blog images) routinely reduces JPG weight by 70–85% with zero noticeable degradation.',
    ],
    highlights: [
      { label: 'Progressive web output', detail: 'Clean JPEG encoding ready for fast browser rendering' },
      { label: 'Dimension scaling', detail: 'Downscale 4K camera photos to web-ready widths' },
      { label: 'Live KB feedback', detail: 'See exact saved bytes and percentage instantly' },
      { label: 'No watermarks', detail: 'Unlimited free JPG optimizations in your browser' },
    ],
    faqs: [
      {
        question: 'What is the best quality setting for compressing JPG images?',
        answer:
          'For most websites and social media, 75% to 82% quality delivers the best balance between crisp detail and small file size. Use 85–90% for photography portfolios where subtle tonal gradients matter.',
      },
      {
        question: 'Is there any difference between JPG and JPEG here?',
        answer:
          'No. .jpg and .jpeg use the exact same JPEG image standard. Both extensions are supported seamlessly for upload and compression.',
      },
      {
        question: 'Can I resize a large camera JPG while compressing it?',
        answer:
          'Yes. Open the Resize options in the toolbar to cap Max Width (e.g. 1920px or 1280px), scale by percentage, or enter exact pixel dimensions.',
      },
      {
        question: 'Are my JPG photos uploaded to a cloud server?',
        answer:
          'Never. Compression runs completely inside your browser tab, keeping personal and client photography private.',
      },
    ],
    relatedPaths: [
      '/jpg-to-webp',
      '/compress-image-to-100kb',
      '/compress-image-to-200kb',
      '/bulk-image-compressor',
    ],
  },
  '/compress-png': {
    path: '/compress-png',
    navLabel: 'Compress PNG',
    breadcrumbLabel: 'Compress PNG',
    title: 'Compress PNG Online – Free Transparent PNG Optimizer',
    metaDescription:
      'Compress PNG images online while keeping transparent backgrounds crisp. Reduce PNG file size by up to 80% using smart palette quantization in your browser.',
    h1: 'Compress PNG Online – Smart PNG Optimizer With Transparency',
    heroDescription:
      'Reduce heavy UI screenshots, logos, and transparent PNG illustrations without losing sharp alpha edges. Powered by client-side palette quantization for dramatic file size savings.',
    dropzoneHint: 'Drop PNG files with or without transparency · Up to 50 MB each',
    acceptedFormatsLabel: 'PNG (Alpha preserved)',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 78, outputFormat: 'image/png' },
    howItWorksTitle: 'How smart PNG palette quantization shrinks files',
    howItWorksSteps: [
      {
        title: '01. Upload 24-bit or 32-bit PNGs',
        description:
          'Drop screenshots, product cutouts, icons, or design exports into the browser workspace.',
      },
      {
        title: '02. Optimize color palette depth',
        description:
          'Adjust the quality slider to tune color quantization (from lossless 100% down to compact indexed palettes) while keeping transparent backgrounds intact.',
      },
      {
        title: '03. Verify alpha edges and export',
        description:
          'Inspect transparent borders on our checkerboard preview and download compressed PNGs instantly.',
      },
    ],
    editorialTitle: 'Why standard browser tools fail on PNG—and how ours succeeds',
    editorialParagraphs: [
      'Most browser-based compressors simply call Canvas toBlob("image/png"), which ignores the quality slider completely and often outputs a PNG larger than the original file. Our PNG optimizer uses indexed palette quantization via UPNG to map millions of redundant RGBA shades into an optimized 8-bit palette.',
      'This approach preserves clean alpha transparency for logos, UI screenshots, and e-commerce cutouts while shrinking file sizes by 50% to 80%.',
    ],
    highlights: [
      { label: 'Alpha transparency kept', detail: 'Smooth transparent edges preserved automatically' },
      { label: 'True PNG quantization', detail: 'Real indexed color compression, not fake re-saves' },
      { label: 'Lossless option', detail: 'Slide quality to 100% for strict lossless encoding' },
      { label: 'Convert option', detail: 'Switch solid screenshots to JPG or WebP anytime' },
    ],
    faqs: [
      {
        question: 'Will compressing a PNG remove its transparent background?',
        answer:
          'No. When Output Format is set to Keep Original or PNG, full alpha transparency is preserved. Transparency is only replaced with a solid background if you convert PNG to JPG.',
      },
      {
        question: 'How much smaller can a PNG get?',
        answer:
          'Screenshots, UI graphics, and flat illustrations typically shrink by 55% to 80%. Complex photographic PNGs also benefit significantly, or can be converted to WebP or JPG for even smaller sizes.',
      },
      {
        question: 'Can I do lossless PNG compression?',
        answer:
          'Yes. Drag the Quality slider to 100% to run lossless PNG encoding without color quantization.',
      },
      {
        question: 'When should I convert PNG to JPG or WebP instead?',
        answer:
          'If your PNG is a photograph without transparency, switching Output Format to WebP or JPG usually cuts file size by an extra 60–80%.',
      },
    ],
    relatedPaths: ['/png-to-jpg', '/compress-webp', '/compress-image-to-100kb', '/bulk-image-compressor'],
  },
  '/compress-webp': {
    path: '/compress-webp',
    navLabel: 'Compress WebP',
    breadcrumbLabel: 'Compress WebP',
    title: 'Compress WebP Online – Fast WebP Image Size Reducer',
    metaDescription:
      'Optimize WebP images online for faster websites and Core Web Vitals. Reduce WebP file size with live quality preview and zero server uploads.',
    h1: 'Compress WebP Online – Next-Gen WebP Image Optimizer',
    heroDescription:
      'Fine-tune WebP image compression for modern web performance. Shrink oversized WebP exports, resize hero assets, and balance crisp detail against lightweight byte budgets.',
    dropzoneHint: 'Drop WebP images here (or JPG/PNG to convert to WebP) · Max 50 MB',
    acceptedFormatsLabel: 'WebP (and JPG/PNG)',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 78, outputFormat: 'image/webp' },
    howItWorksTitle: 'Optimize WebP assets in three quick steps',
    howItWorksSteps: [
      {
        title: '01. Drop your WebP files',
        description:
          'Add one or dozens of WebP assets directly from your design tool export folder.',
      },
      {
        title: '02. Tune WebP quality & dimensions',
        description:
          'Dial quality between 65% and 85% or target exact KB thresholds for strict CDN and CMS limits.',
      },
      {
        title: '03. Download production-ready WebP',
        description:
          'Compare rendered pixels side-by-side and download optimized WebP files ready for deployment.',
      },
    ],
    editorialTitle: 'Squeeze extra kilobytes out of oversized WebP exports',
    editorialParagraphs: [
      'Design software and CMS plugins often export WebP files at 95–100% quality, leaving substantial byte savings on the table. Re-encoding WebP at 75–82% quality typically shaves off another 35–60% in file weight without affecting perceived sharpness.',
      'Smaller WebP payloads accelerate Largest Contentful Paint, trim CDN egress costs, and keep mobile visitors on slow connections engaged.',
    ],
    highlights: [
      { label: 'Modern web codec', detail: 'High compression efficiency with alpha support' },
      { label: 'Transparency intact', detail: 'Preserves transparent WebP layers cleanly' },
      { label: 'Target KB mode', detail: 'Lock WebP assets under 50KB, 100KB, or 200KB' },
      { label: 'Instant preview', detail: 'Inspect sharpness before saving to disk' },
    ],
    faqs: [
      {
        question: 'Is WebP supported by all modern browsers?',
        answer:
          'Yes. Chrome, Safari, Firefox, Edge, and mobile browsers on iOS and Android all support WebP natively.',
      },
      {
        question: 'What quality level works best for WebP images?',
        answer:
          'Because WebP compression is more efficient than legacy JPEG, 72% to 80% quality usually looks virtually identical to the original while delivering dramatically smaller files.',
      },
      {
        question: 'Can I convert JPG or PNG images into compressed WebP here?',
        answer:
          'Yes. Output Format defaults to WebP on this page, so any JPG or PNG you drop will automatically be converted and compressed into WebP.',
      },
    ],
    relatedPaths: ['/jpg-to-webp', '/compress-jpg', '/compress-png', '/compress-image-to-50kb'],
  },
  '/compress-image-to-50kb': {
    path: '/compress-image-to-50kb',
    navLabel: 'To 50KB',
    breadcrumbLabel: 'Compress to 50KB',
    title: 'Compress Image to 50KB Online – Exact Size Reducer',
    metaDescription:
      'Compress JPG, PNG, or WebP images to 50KB or less online for free. Automatically optimizes quality and dimensions for forms, signatures, and web thumbnails.',
    h1: 'Compress Image to 50KB Online – Fast & Accurate Size Target',
    heroDescription:
      'Need an image under 50KB for an online application, exam portal, avatar upload, or signature field? Our solver automatically calibrates quality and scale to hit 50KB or less cleanly.',
    dropzoneHint: 'Preset active: Target ≤ 50 KB · Upload JPG, PNG, or WebP',
    acceptedFormatsLabel: 'JPG, PNG, WebP → ≤ 50 KB',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'custom', quality: 68, targetSizeKb: 50 },
    howItWorksTitle: 'How the 50KB target compressor works',
    howItWorksSteps: [
      {
        title: '01. Upload your photo or document scan',
        description:
          'Select any JPG, PNG, or WebP file—even multi-megabyte smartphone photos.',
      },
      {
        title: '02. Automatic 50KB binary search',
        description:
          'Our engine searches for the highest visual quality under 50 KB, gently stepping down pixel dimensions only if needed to meet the 50 KB cap.',
      },
      {
        title: '03. Confirm exact byte size and save',
        description:
          'Check the output readout (e.g. 47.4 KB) and preview clarity before downloading.',
      },
    ],
    editorialTitle: 'Meet strict 50KB portal and thumbnail limits on the first try',
    editorialParagraphs: [
      'Government portals, job applications, university admission forms, and scholarship uploads frequently enforce a strict 50KB maximum file limit on passport photos and scanned signatures. Guessing quality percentages manually wastes time.',
      'Our automated 50KB solver runs multiple rapid encoding passes in your browser to maximize legibility right up to the 50KB ceiling—never overshooting the portal limit.',
    ],
    highlights: [
      { label: 'Strict ≤ 50 KB cap', detail: 'Binary-search quality solver prevents rejection' },
      { label: 'Smart auto-scaling', detail: 'Resizes huge photos smoothly if 50 KB requires it' },
      { label: 'Legibility preview', detail: 'Zoom and inspect text or faces before submitting' },
      { label: 'Private & local', detail: 'Ideal for IDs, passport photos, and signatures' },
    ],
    faqs: [
      {
        question: 'How does the tool guarantee my image is under 50KB?',
        answer:
          'The compressor tests multiple quality thresholds using binary search to find the sharpest file under 50,000 bytes. If a high-resolution photo cannot fit under 50KB at full resolution, it gradually scales down dimensions until it fits.',
      },
      {
        question: 'Which format reaches 50KB with the best quality?',
        answer:
          'For photographs, JPG or WebP reaches 50KB with far better clarity than PNG. If your portal allows JPG, select JPG output for best results.',
      },
      {
        question: 'Is it safe to compress ID photos or signatures here?',
        answer:
          'Yes. Files never leave your browser or touch any external server.',
      },
    ],
    relatedPaths: ['/compress-image-to-100kb', '/compress-image-to-200kb', '/compress-jpg', '/png-to-jpg'],
  },
  '/compress-image-to-100kb': {
    path: '/compress-image-to-100kb',
    navLabel: 'To 100KB',
    breadcrumbLabel: 'Compress to 100KB',
    title: 'Compress Image to 100KB Online – Free Size Reducer',
    metaDescription:
      'Compress JPG, PNG, and WebP images to 100KB or under online for free. Ideal for web performance, email attachments, and online portal uploads.',
    h1: 'Compress Image to 100KB Online – Optimize Size Automatically',
    heroDescription:
      'Shrink any image to 100KB or less without guesswork. Our browser optimizer finds the highest possible visual quality that stays safely under the 100KB threshold.',
    dropzoneHint: 'Preset active: Target ≤ 100 KB · Upload JPG, PNG, or WebP',
    acceptedFormatsLabel: 'JPG, PNG, WebP → ≤ 100 KB',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'custom', quality: 75, targetSizeKb: 100 },
    howItWorksTitle: 'Reach 100KB in three effortless steps',
    howItWorksSteps: [
      {
        title: '01. Drop your image or batch',
        description:
          'Upload photos, product shots, or document scans straight from your computer or phone.',
      },
      {
        title: '02. Precision 100KB optimization',
        description:
          'The 100KB preset automatically calculates the optimal compression ratio and resolution so every output fits under 100 KB.',
      },
      {
        title: '03. Verify visual quality & download',
        description:
          'Review the compressed size and Before/After preview, then save immediately.',
      },
    ],
    editorialTitle: 'Why 100KB is the gold standard for fast web images and uploads',
    editorialParagraphs: [
      'Keeping blog visuals, product thumbnails, and profile photos under 100KB is one of the fastest ways to boost page speed and Core Web Vitals while staying compatible with strict form upload limits.',
      'Instead of repeatedly exporting and checking file properties, let our browser solver hit 90–99KB automatically while keeping details crisp.',
    ],
    highlights: [
      { label: 'Automated 100KB cap', detail: 'Finds peak quality under 100,000 bytes' },
      { label: 'Custom KB override', detail: 'Switch to 50KB, 200KB, or any custom KB value' },
      { label: 'Batch capable', detail: 'Normalize an entire folder of photos under 100KB' },
      { label: 'Instant execution', detail: 'Completes in milliseconds with zero server queue' },
    ],
    faqs: [
      {
        question: 'How do I compress a JPG to 100KB without ruining it?',
        answer:
          'Drop your JPG above with the 100 KB target active. If your original photo is 4000px wide, optionally setting Max Width to 1200px or 1600px lets the encoder keep much higher visual quality inside the 100KB budget.',
      },
      {
        question: 'Can I compress multiple images to 100KB at once?',
        answer:
          'Yes. Drag up to 50 images into the upload box and every file will be individually optimized to stay at or under 100KB, ready for a single ZIP download.',
      },
      {
        question: 'What if I need 80KB or 150KB instead of 100KB?',
        answer:
          'Choose Custom in the Target Size control and enter any kilobyte limit you need.',
      },
    ],
    relatedPaths: ['/compress-image-to-50kb', '/compress-image-to-200kb', '/compress-jpg', '/bulk-image-compressor'],
  },
  '/compress-image-to-200kb': {
    path: '/compress-image-to-200kb',
    navLabel: 'To 200KB',
    breadcrumbLabel: 'Compress to 200KB',
    title: 'Compress Image to 200KB Online – High-Quality Optimizer',
    metaDescription:
      'Compress large photos and product images to 200KB or under online. Preserve crisp full-HD clarity while meeting CMS, e-commerce, and portal size limits.',
    h1: 'Compress Image to 200KB Online – Crisp Photos Under 200KB',
    heroDescription:
      'Reduce multi-megabyte DSLR and smartphone images to 200KB or less while keeping sharp full-screen clarity for hero banners, e-commerce listings, and portal submissions.',
    dropzoneHint: 'Preset active: Target ≤ 200 KB · Upload JPG, PNG, or WebP',
    acceptedFormatsLabel: 'JPG, PNG, WebP → ≤ 200 KB',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'custom', quality: 82, targetSizeKb: 200 },
    howItWorksTitle: 'Optimize high-resolution photos to 200KB',
    howItWorksSteps: [
      {
        title: '01. Upload high-resolution images',
        description:
          'Add heavy 2 MB to 15 MB photos or graphics directly in your browser.',
      },
      {
        title: '02. Automated 200KB calibration',
        description:
          'Our encoder maximizes quality within the 200KB budget so large banners and product shots stay razor sharp.',
      },
      {
        title: '03. Inspect & export',
        description:
          'Compare before and after detail side-by-side and download immediately.',
      },
    ],
    editorialTitle: 'High visual fidelity within a 200KB performance budget',
    editorialParagraphs: [
      'A 200KB ceiling is the sweet spot for Shopify product photos, WordPress featured images, real-estate galleries, and high-DPI portal uploads. At 200KB, most 1200–1920px photographs retain rich textures, accurate colors, and clean fine lines.',
      'Our target solver handles the math automatically—tuning encoding bitrate and resizing only if a massive raw export requires it.',
    ],
    highlights: [
      { label: 'Peak detail under 200KB', detail: 'Binary search picks maximum quality below 200KB' },
      { label: 'E-commerce ready', detail: 'Fast-loading product photos with crisp zoom clarity' },
      { label: 'Format flexibility', detail: 'Keep JPG/PNG or switch to WebP for even sharper 200KB output' },
      { label: 'Bulk ZIP download', detail: 'Optimize entire product galleries in one batch' },
    ],
    faqs: [
      {
        question: 'Is 200KB small enough for fast website loading?',
        answer:
          'Yes. For large featured images and hero banners, keeping files under 200KB (especially in WebP or optimized JPG) achieves strong Core Web Vitals while preserving full visual richness.',
      },
      {
        question: 'Will compressing a 5 MB photo to 200KB make it blurry?',
        answer:
          'No, especially if the pixel dimensions are capped around 1600–1920px. A 1920px JPEG or WebP at 200KB typically looks crisp on both desktop and mobile screens.',
      },
      {
        question: 'Can I preview the 200KB result before downloading?',
        answer:
          'Yes. Click Compare on any processed image to drag the Before/After slider and inspect pixels up close.',
      },
    ],
    relatedPaths: ['/compress-image-to-100kb', '/compress-image-to-50kb', '/compress-jpg', '/jpg-to-webp'],
  },
  '/jpg-to-webp': {
    path: '/jpg-to-webp',
    navLabel: 'JPG to WebP',
    breadcrumbLabel: 'JPG to WebP',
    title: 'JPG to WebP Converter – Convert & Compress Online Free',
    metaDescription:
      'Convert JPG and JPEG images to compressed WebP online for free. Cut image size by 30–70% for faster websites and better Google Core Web Vitals.',
    h1: 'JPG to WebP Converter – Convert & Compress Images Online',
    heroDescription:
      'Convert legacy JPG and JPEG photographs into lightweight WebP files in one step. Enjoy 30–70% smaller files than standard JPEG with crisp visual quality and zero server uploads.',
    dropzoneHint: 'Preset active: Output WebP · Drop JPG, JPEG, or PNG images',
    acceptedFormatsLabel: 'JPG / JPEG → WebP',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 80, outputFormat: 'image/webp' },
    howItWorksTitle: 'How to convert JPG to WebP in seconds',
    howItWorksSteps: [
      {
        title: '01. Drop your JPG or JPEG files',
        description:
          'Select one image or an entire folder of website photos to convert to WebP.',
      },
      {
        title: '02. WebP output & quality preset',
        description:
          'Output Format is pre-selected to WebP at 80% quality. Adjust the slider or resize dimensions anytime.',
      },
      {
        title: '03. Download WebP images',
        description:
          'Save each converted .webp file individually or export the whole batch in a clean ZIP archive.',
      },
    ],
    editorialTitle: 'Why converting JPG to WebP speeds up Core Web Vitals',
    editorialParagraphs: [
      'Google PageSpeed Insights and Lighthouse explicitly recommend serving images in next-generation formats like WebP. Compared to JPEG at equivalent visual quality, WebP uses superior predictive coding to reduce file sizes by an average of 25–45%—and even more when paired with smart quality optimization.',
      'Converting your existing JPG media library to WebP directly in the browser takes seconds and requires no command-line tools or desktop software.',
    ],
    highlights: [
      { label: 'Next-gen WebP encoding', detail: 'Instant browser conversion from JPG/JPEG to WebP' },
      { label: 'Smaller than JPEG', detail: 'Cut payload weight dramatically for higher Lighthouse scores' },
      { label: 'Batch conversion', detail: 'Convert up to 50 JPGs into WebP simultaneously' },
      { label: 'Side-by-side proof', detail: 'Compare original JPG vs converted WebP pixel-for-pixel' },
    ],
    faqs: [
      {
        question: 'Does converting JPG to WebP reduce file size?',
        answer:
          'Yes. WebP typically produces files 25% to 50% smaller than JPG at the same visual quality, helping web pages load significantly faster.',
      },
      {
        question: 'Can I convert multiple JPG files to WebP at once?',
        answer:
          'Yes. Drag and drop multiple JPGs into the upload zone and click Download All (.ZIP) once conversion finishes.',
      },
      {
        question: 'What quality slider setting should I use for JPG to WebP?',
        answer:
          '78% to 82% is ideal for most web photography, delivering sharp details and big savings.',
      },
    ],
    relatedPaths: ['/compress-webp', '/compress-jpg', '/png-to-jpg', '/bulk-image-compressor'],
  },
  '/png-to-jpg': {
    path: '/png-to-jpg',
    navLabel: 'PNG to JPG',
    breadcrumbLabel: 'PNG to JPG',
    title: 'PNG to JPG Converter – Convert & Compress Online Free',
    metaDescription:
      'Convert heavy PNG screenshots and photos to compact JPG online for free. Automatically fills transparent areas cleanly and shrinks file size up to 85%.',
    h1: 'PNG to JPG Converter – Shrink File Size & Convert Online',
    heroDescription:
      'Turn oversized PNG photos and desktop screenshots into lightweight, universally compatible JPG files. Reduce file weight by up to 85% with clean background handling and adjustable quality.',
    dropzoneHint: 'Preset active: Output JPG · Drop PNG (or WebP) images',
    acceptedFormatsLabel: 'PNG → JPG',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 82, outputFormat: 'image/jpeg' },
    howItWorksTitle: 'Convert PNG to JPG without black transparency glitches',
    howItWorksSteps: [
      {
        title: '01. Upload your PNG files',
        description:
          'Drop screenshots, design exports, or scanned documents saved as .png.',
      },
      {
        title: '02. Clean matte background & JPG quality',
        description:
          'Transparent PNG areas are cleanly filled with solid white (or black, selectable in settings) before encoding to optimized JPG.',
      },
      {
        title: '03. Download smaller JPG files',
        description:
          'Review the massive byte savings and download your converted .jpg files immediately.',
      },
    ],
    editorialTitle: 'When converting PNG to JPG gives the biggest size reduction',
    editorialParagraphs: [
      'Mac and Windows screenshots, smartphone screen grabs, and camera-roll PNGs are saved using lossless PNG compression, often making a single screenshot 3 MB to 8 MB. Because photographs and rich gradients do not need lossless pixel storage, converting them to JPG immediately slashes file weight by 70–90%.',
      'Unlike naive converters that turn transparent PNG regions black, our tool lets you choose a clean white or black matte fill before JPEG encoding.',
    ],
    highlights: [
      { label: 'Clean matte fill', detail: 'Choose white or black fill for transparent PNG pixels' },
      { label: 'Up to 85% smaller', detail: 'Dramatic savings on PNG screenshots and photos' },
      { label: 'Universal compatibility', detail: 'JPG works everywhere: email, portals, and legacy CMS' },
      { label: 'Bulk ZIP export', detail: 'Convert dozens of PNGs to JPG in a single batch' },
    ],
    faqs: [
      {
        question: 'Why are my PNG screenshots so large compared to JPG?',
        answer:
          'PNG uses lossless compression suited for flat graphics and transparency. When a PNG contains gradients, shadows, or photography, file sizes grow huge—making JPG a much leaner choice.',
      },
      {
        question: 'What happens to transparent areas when converting PNG to JPG?',
        answer:
          'Because JPG does not support transparency, our converter cleanly fills transparent regions with a white background (or black if you toggle the background fill setting) instead of leaving visual artifacts.',
      },
      {
        question: 'Can I also target 100KB when converting PNG to JPG?',
        answer:
          'Yes. Simply click the 100 KB target option in the settings bar while Output Format is set to JPG.',
      },
    ],
    relatedPaths: ['/compress-png', '/compress-jpg', '/jpg-to-webp', '/compress-image-to-100kb'],
  },
  '/bulk-image-compressor': {
    path: '/bulk-image-compressor',
    navLabel: 'Bulk Tool',
    breadcrumbLabel: 'Bulk Image Compressor',
    title: 'Bulk Image Compressor – Compress Multiple Images at Once',
    metaDescription:
      'Compress multiple JPG, PNG, and WebP images at once in your browser. Batch resize, convert formats, and download all optimized images in a single ZIP file.',
    h1: 'Bulk Image Compressor – Optimize Multiple Images at Once',
    heroDescription:
      'Drop up to 50 JPG, PNG, and WebP images at once. Apply consistent quality, format conversion, target KB limits, or max-width resizing across your entire batch and download everything in one ZIP.',
    dropzoneHint: 'Drop up to 50 images at once · Individual or Download All (.ZIP)',
    acceptedFormatsLabel: 'Batch JPG, PNG, WebP (up to 50 files)',
    presetSettings: { ...DEFAULT_SETTINGS, preset: 'medium', quality: 78 },
    howItWorksTitle: 'Fast batch image optimization workflow',
    howItWorksSteps: [
      {
        title: '01. Drag an entire folder of images',
        description:
          'Select up to 50 mixed JPG, PNG, and WebP files in one drop. No file-by-file waiting.',
      },
      {
        title: '02. Tune batch settings globally',
        description:
          'Change quality, target KB, output format, or resize width once and apply across every image in the queue.',
      },
      {
        title: '03. Export all optimized files as ZIP',
        description:
          'Track total megabytes saved across your batch and click Download All (.ZIP) for instant packaging.',
      },
    ],
    editorialTitle: 'Designed for e-commerce teams, bloggers, and web developers',
    editorialParagraphs: [
      'Preparing 20 product photos or optimizing an entire article’s image folder one by one is slow and tedious. Our bulk compressor processes multiple images sequentially inside your browser without locking up the interface, showing live per-file savings and a cumulative batch total.',
      'Need every image converted to WebP and resized to 1600px max width before deployment? Configure the controls once and export a clean ZIP archive in seconds.',
    ],
    highlights: [
      { label: 'Up to 50 files per batch', detail: 'Mix JPG, PNG, and WebP in the same queue' },
      { label: 'One-click ZIP archive', detail: 'Packages all optimized images cleanly in browser' },
      { label: 'Live batch savings meter', detail: 'See total MB reduced and overall % saved' },
      { label: 'Zero upload throttling', detail: 'No server queues or artificial batch limits' },
    ],
    faqs: [
      {
        question: 'How many images can I compress at once?',
        answer:
          'You can upload and process up to 50 images per batch (up to 50 MB per individual file) directly in your browser.',
      },
      {
        question: 'Can I mix JPG, PNG, and WebP files in the same batch?',
        answer:
          'Yes. Keep Output Format on "Keep Original" to optimize each file in its native format, or choose WebP/JPG/PNG to standardize the whole batch.',
      },
      {
        question: 'How do I download all compressed images together?',
        answer:
          'Click the "Download All (.ZIP)" button at the top of the results queue to package every compressed image into a single ZIP file.',
      },
    ],
    relatedPaths: ['/compress-jpg', '/compress-png', '/jpg-to-webp', '/compress-image-to-100kb'],
  },
};

export const ALL_SEO_PAGE_LIST: SeoPageConfig[] = [
  SEO_PAGES['/'],
  SEO_PAGES['/compress-jpg'],
  SEO_PAGES['/compress-png'],
  SEO_PAGES['/compress-webp'],
  SEO_PAGES['/compress-image-to-50kb'],
  SEO_PAGES['/compress-image-to-100kb'],
  SEO_PAGES['/compress-image-to-200kb'],
  SEO_PAGES['/jpg-to-webp'],
  SEO_PAGES['/png-to-jpg'],
  SEO_PAGES['/bulk-image-compressor'],
];
