import { setupIllustrationPrint } from './illustrationPrint';
import { printBounds, printScreen, rgb } from './halftone';

// Dev-only print studies. Screen the photo at its displayed crop, so marks
// stay the same size across cards and don't zoom during accordion transitions.
type PrintOption = 'dots' | 'scale' | 'grain' | 'images';
type Photo = {
  pattern: string;
  pitch: number;
  tone: string;
  ink: string;
  grain: boolean;
  background: string;
  bounds: number[];
};

function printPhoto(image: HTMLImageElement, canvas: HTMLCanvasElement, options: Photo) {
  const {pattern, pitch, tone, grain, background, bounds} = options;
  const {width:w, height:h} = canvas;
  const ctx = canvas.getContext('2d', { willReadFrequently:true })!;
  const [fx,fy] = getComputedStyle(image).objectPosition.split(' ').map(value => parseFloat(value) / 100);
  const cover = Math.max(w / image.naturalWidth, h / image.naturalHeight);
  const iw = image.naturalWidth * cover, ih = image.naturalHeight * cover;
  if (pattern && background) {
    // Bake the portrait's zoom and offset into the crop before screening.
    // The outdoor shot otherwise enlarges the dots and clips their edges.
    const photo = image.getBoundingClientRect(), box = image.parentElement!.getBoundingClientRect();
    ctx.setTransform(photo.width/box.width, 0, 0, photo.height/box.height,
      (photo.left-box.left)*w/box.width, (photo.top-box.top)*h/box.height);
  }
  ctx.drawImage(image, (w-iw)*fx, (h-ih)*fy, iw, ih);
  ctx.resetTransform();

  let seed = 391;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const frame = ctx.getImageData(0,0,w,h);
  const pixels = frame.data;
  const paper = rgb(background);
  const ink = rgb(options.ink);
  for (let i=0; i<pixels.length; i+=4) {
    const light = .2126*pixels[i] + .7152*pixels[i+1] + .0722*pixels[i+2];
    const alpha = pixels[i+3]/255;
    const noise = grain && !pattern ? (random() + random() - 1) * 34 : 0;
    for (let c=0; c<3; c++) {
      let value = pixels[i+c];
      if (tone === 'ink' || (pattern && tone === 'blue')) value = ink[c] + (255-ink[c])*light/255;
      else if (pattern && tone === 'gray') value = (light-128)*(background ? 1.32 : 1) + 128;
      else if (pattern && tone === 'sepia') value = (light-128)*1.07 + 128 + [10,0,-21][c];
      if (pattern) {
        // Composite the cutout first. One continuous dot grid carries both
        // the tinted backdrop and fine detail at the hairline.
        pixels[i+c] = value*alpha + paper[c]*(1-alpha);
      } else {
        pixels[i+c] = grain ? 12 + .91 * value + noise : value;
      }
    }
  }
  if (pattern) printScreen(ctx,frame,{pattern,pitch,grain,bounds,color:true,spotInk:options.ink ? ink : undefined});
  else ctx.putImageData(frame,0,0);
}

// Downsample the small portrait explicitly. Letting the compositor skip
// samples at fractional zoom creates a second, much coarser dot pattern.
function fitPortrait(sheet: HTMLCanvasElement, source: HTMLCanvasElement, image: HTMLImageElement) {
  const box = image.parentElement!.getBoundingClientRect();
  sheet.width = Math.round(box.width*devicePixelRatio);
  sheet.height = Math.round(box.height*devicePixelRatio);
  const ctx = sheet.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source,0,0,sheet.width,sheet.height);
}

export function setupPhotoPrint(setOption: (option: PrintOption, value: string) => void) {
  const refreshIllustrations = setupIllustrationPrint();
  const menu = document.querySelector<HTMLElement>('#print-options')!;
  const tones = menu.querySelectorAll<HTMLButtonElement>('[data-tone]');
  const patterns = menu.querySelectorAll<HTMLButtonElement>('[data-dots]');
  const sizes = menu.querySelectorAll<HTMLButtonElement>('[data-scale]');
  const grain = menu.querySelector<HTMLButtonElement>('.grain')!;
  const photos = document.querySelectorAll<HTMLImageElement>('.study-photograph, .study :is(.f-portrait,.study-photo) > img');
  let pattern = '', scale = 1, useGrain = false;
  for (const b of tones) b.onclick = () => setOption('images',b.dataset.tone!);
  for (const b of patterns) b.onclick = () => setOption('dots',b.dataset.dots!);
  for (const b of sizes) b.onclick = () => setOption('scale',b.dataset.scale!);
  grain.onclick = () => setOption('grain',useGrain ? '' : '1');

  function update(image: HTMLImageElement) {
    const root = document.documentElement;
    const portrait = !image.classList.contains('study-photograph');
    const filter = root.dataset.portraitFilter;
    const dots = portrait ? (filter === 'magazine' || filter === 'stipple' ? filter : '') : pattern;
    const grain = portrait ? filter === 'grain' : useGrain;
    const tone = portrait ? root.dataset.portraitTone ?? 'gray' : root.dataset.images?.split('-')[1] ?? 'color';
    const journalInk = tone === 'ink' || (portrait && dots && ['blue','paper'].includes(root.dataset.portraitBg ?? ''));
    const ink = journalInk ? root.style.getPropertyValue('--journal-ink') : dots && tone === 'blue' ? '#0a2466' : '';
    const next = image.nextElementSibling;
    const canvas = next instanceof HTMLCanvasElement && next.classList.contains('study-print') ? next : null;
    if ((!dots && !grain && !ink) || !image.clientWidth || !image.clientHeight || !image.naturalWidth) {
      canvas?.remove();
      return;
    }
    const background = portrait ? getComputedStyle(image).getPropertyValue('--backdrop') : '';
    const ratio = portrait && dots ? 4 : dots ? 2 : Math.min(2, Math.max(1, devicePixelRatio));
    const w = Math.round(image.clientWidth*ratio), h = Math.round(image.clientHeight*ratio);
    const bounds = portrait ? [0,0,w,h] : printBounds(image,w,h);
    const size = portrait ? Math.min(2.3, Math.max(1.18, image.clientWidth / 67)) * (dots === 'stipple' ? .78 : 1)
      : scale * (dots === 'magazine' ? 3.2 : dots === 'lines' ? 4 : dots === 'stipple' ? 2.8 : 5.6);
    const key = [dots,size,grain,ink,tone,background,w,h,bounds,devicePixelRatio].join('/');
    if (canvas?.dataset.print === key) return;
    const sheet = canvas ?? document.createElement('canvas');
    const source = portrait && dots ? document.createElement('canvas') : sheet;
    source.width = w;
    source.height = h;
    printPhoto(image,source,{pattern:dots,pitch:size*ratio,grain,ink,tone,background,bounds});
    if (source !== sheet) fitPortrait(sheet,source,image);
    sheet.toggleAttribute('data-halftone',!!dots);
    sheet.dataset.print = key;
    if (!canvas) {
      sheet.className = 'study-print';
      sheet.setAttribute('aria-hidden','true');
      image.after(sheet);
    }
  }

  const timers = new WeakMap<Element,number>();
  const observer = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      if (target instanceof HTMLImageElement) update(target);
      else if (contentRect.height) {
        const image = target.querySelector<HTMLImageElement>('.study-photograph')!;
        clearTimeout(timers.get(target));
        if (target.closest('ol[data-animate]')) {
          timers.set(target, window.setTimeout(() => update(image),80));
        } else update(image);
      }
    }
  });
  for (const photo of photos) {
    observer.observe(photo);
    if (photo.parentElement!.classList.contains('f-plate')) observer.observe(photo.parentElement!);
    photo.addEventListener('load', () => update(photo));
  }

  return (params: URLSearchParams, images?: string) => {
    const active = !images || images.startsWith('photos');
    pattern = active && Array.from(patterns).some(b => b.dataset.dots === params.get('dots')) ? params.get('dots')! : '';
    if (images && pattern === 'hermes') pattern = '';
    document.documentElement.toggleAttribute('data-hermes-print',pattern === 'hermes');
    const size = pattern ? params.get('scale') : '';
    scale = size === 'small' ? .75 : size === 'large' ? 1.5 : 1;
    useGrain = !!active && params.get('grain') === '1';
    for (const b of tones) b.setAttribute('aria-pressed',String(b.dataset.tone === images));
    for (const b of patterns) b.setAttribute('aria-pressed',String(b.dataset.dots === pattern));
    for (const b of sizes) b.setAttribute('aria-pressed',String(b.dataset.scale === (scale === 1 ? '' : size)));
    menu.querySelector<HTMLElement>('.scale')!.hidden = !pattern;
    grain.setAttribute('aria-pressed',String(useGrain));
    photos.forEach(update);
    refreshIllustrations(images ? '' : pattern, scale, !images && useGrain);
    const options = new URLSearchParams();
    if (pattern) options.set('dots',pattern);
    if (scale !== 1) options.set('scale',size!);
    if (useGrain) options.set('grain','1');
    return options;
  };
}
