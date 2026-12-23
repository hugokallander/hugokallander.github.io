import { printBounds, printScreen, rgb } from './halftone';

type Screen = { pattern: string; scale: number; grain: boolean; relief: boolean };

// Read the actual crop in a single ink. Only the resulting coverage is saved,
// so the live page can still change ink/paper colors and animate the frame.
async function rasterize(source: SVGSVGElement, width: number, height: number) {
  const copy = source.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute('style');
  copy.removeAttribute('data-screened');
  copy.setAttribute('width', String(width));
  copy.setAttribute('height', String(height));
  copy.style.cssText = 'color:black; --tile:white; --sheet:white; --lead-paper:white; --title-face:Georgia,serif';
  const markup = new XMLSerializer().serializeToString(copy);
  const image = new Image();
  image.src = URL.createObjectURL(new Blob([markup], {type:'image/svg+xml'}));
  try {
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently:true })!;
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,width,height);
    ctx.drawImage(image,0,0,width,height);
    return ctx;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

// Approximate the journal's light swatch as a tint of its ink on white.
function paperTint(svg: SVGSVGElement) {
  const style = getComputedStyle(svg);
  const paper = style.getPropertyValue('--tile') === 'white' ? 'white' : style.getPropertyValue('--lead-paper');
  const ink = style.getPropertyValue('--art-ink') || style.getPropertyValue('--spot');
  const darkness = (hex:string) => rgb(hex).reduce((total,part) => total + 255 - part, 0);
  return Math.min(.25, darkness(paper)/(darkness(ink) || 1));
}

export function setupIllustrationPrint() {
  const selector = '.study :is(.f-art,.f-plate,.m-print,.study-picture) > svg';
  const plates = Array.from(document.querySelectorAll<SVGSVGElement>(selector), original => {
    const motif = original.closest<HTMLElement>('[data-project]')?.dataset.project;
    const choice = (variant:string) => document.querySelector<HTMLTemplateElement>(
      `template[data-${variant}="${motif}"]:not([data-variant])`)?.content.querySelector('svg');
    const alternates = new Map<string,SVGSVGElement>();
    for (const template of document.querySelectorAll<HTMLTemplateElement>(`template[data-alternate="${motif}"]`)) {
      alternates.set(template.dataset.variant ?? '', template.content.querySelector('svg')!.cloneNode(true) as SVGSVGElement);
    }
    // Visitors get the shaded SVG directly. The lab keeps several in templates.
    const relief = import.meta.env.PROD ? original : choice('relief');
    const studies = new Map<string,SVGSVGElement>();
    if (import.meta.env.DEV) {
      for (const template of document.querySelectorAll<HTMLTemplateElement>(`template[data-relief="${motif}"][data-variant]`)) {
        studies.set(template.dataset.variant!, template.content.querySelector('svg')!);
      }
    }
    const previous = choice('relief-old') ?? relief;
    return { motif, original, alternates, studies, relief, previous, source:relief, svg:original, key:'', timer:0, maskUrl:'' };
  });
  let screen: Screen = {pattern:'',scale:1,grain:false,relief:false};
  function clear(svg:SVGSVGElement) {
    svg.removeAttribute('data-awaiting-print');
    svg.removeAttribute('data-screened');
    svg.style.removeProperty('mask-image');
  }
  async function update(plate:typeof plates[number]) {
    const {svg, source} = plate;
    const options = {...screen, relief:screen.relief && !!source};
    if (!options.pattern && !options.grain && !options.relief) {
      clear(svg);
      if (plate.maskUrl) URL.revokeObjectURL(plate.maskUrl);
      plate.maskUrl = '';
      plate.key = '';
      return;
    }
    // Focus stacks the project pictures. Prepare the selected one and
    // reuse previous prints when returning to a project at the same size.
    const root = document.documentElement;
    if (root.dataset.archive === 'mosaic' && root.dataset.mosaic === 'focus' &&
        svg.closest('.m-print') && !svg.closest('[data-selected]')) return;
    if (!svg.parentElement?.clientHeight) return;
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, 1920 / Math.max(w,h));
    const width = Math.round(w*ratio), height = Math.round(h*ratio);
    const bounds = printBounds(svg,width,height);
    const tint = options.pattern ? paperTint(svg) : 0;
    const key = [w,h,bounds,tint,options.pattern,options.scale,options.grain,options.relief].join('/');
    if (plate.key === key) return;
    plate.key = key;
    if (!svg.hasAttribute('data-screened')) svg.dataset.awaitingPrint = '';
    try {
      const ctx = await rasterize(options.relief && source ? source : svg, width, height);
      if (plate.svg !== svg || plate.source !== source || plate.key !== key) return;
      const {pattern, scale, grain, relief} = options;
      const pitch = ratio * scale * (pattern === 'magazine' ? 3.9 : pattern === 'press' ? 6.4 : pattern === 'stipple' ? 3.2 : pattern === 'hermes' ? 3.14 : 5);
      const strength = !pattern || relief ? 1 : pattern === 'hermes' ? .8 : .68;
      printScreen(ctx,ctx.getImageData(0,0,width,height),{pattern,pitch,grain,bounds,tint,strength});
      const blob = await new Promise<Blob | null>(resolve => ctx.canvas.toBlob(resolve));
      if (plate.svg !== svg || plate.source !== source || plate.key !== key) return;
      if (!blob) throw new Error('Could not encode the illustration');
      const url = URL.createObjectURL(blob);
      if (plate.maskUrl) URL.revokeObjectURL(plate.maskUrl);
      plate.maskUrl = url;
      svg.style.maskImage = `url("${url}")`;
      svg.dataset.screened = pattern;
      svg.removeAttribute('data-awaiting-print');
    } catch (error) {
      if (plate.key === key && plate.svg === svg && plate.source === source) clear(svg);
      console.warn('Could not print illustration',error);
    }
  }
  // Keep the print still while the frame opens. Fit the outer dots once
  // the crop settles, without rasterizing the entire sheet on every frame.
  const observer = new ResizeObserver(entries => {
    for (const plate of plates) {
      const target = plate.svg.parentElement!;
      if (!entries.some(entry => entry.target === target && entry.contentRect.height)) continue;
      clearTimeout(plate.timer);
      if (target.closest('ol[data-animate]')) {
        plate.timer = window.setTimeout(() => update(plate), 80);
      } else update(plate);
    }
  });
  for (const {svg} of plates) observer.observe(svg.parentElement!);
  document.querySelector('.f-project-index')?.addEventListener('change', () => {
    requestAnimationFrame(() => {
      for (const plate of plates) if (plate.svg.closest('[data-selected] .m-print')) update(plate);
    });
  });
  return (pattern:string, scale:number, grain:boolean) => {
    const settings = document.documentElement.dataset;
    const art = settings.art;
    screen = {pattern,scale,grain,relief:art === 'relief' || art === 'relief-old'};
    for (const plate of plates) {
      const variant = plate.motif && settings[plate.motif];
      const shown = art === 'alternate' ? plate.alternates.get(variant ?? '') ?? plate.original : plate.original;
      const source = plate.studies.get(variant ?? '') ?? (art === 'relief-old' ? plate.previous : plate.relief);
      if (plate.source !== source) {
        plate.source = source;
        plate.key = '';
      }
      if (plate.svg !== shown) {
        clear(plate.svg);
        if (plate.maskUrl) URL.revokeObjectURL(plate.maskUrl);
        plate.maskUrl = '';
        plate.svg.replaceWith(shown);
        plate.svg = shown;
        plate.key = '';
      }
      update(plate);
    }
  };
}
