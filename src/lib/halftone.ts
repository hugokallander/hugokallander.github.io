// The journal palette uses short and long hex swatches, plus plain white.
export function rgb(css: string) {
  const hex = css.trim().slice(1);
  if (!css.trim().startsWith('#')) return [255,255,255];
  const full = hex.length === 3 ? hex.replace(/./g,'$&$&') : hex;
  return [0,2,4].map(i => parseInt(full.slice(i,i+2),16));
}

// The sheet can be taller than its visible frame. Place the last row of
// dots against the crop without changing the scale or origin of the screen.
export function printBounds(sheet: Element, width: number, height: number) {
  const box = sheet.getBoundingClientRect();
  const frame = sheet.parentElement!.getBoundingClientRect();
  if (!frame.height || !box.height || !box.width) return [0,0,width,height];
  return [
    Math.max(0, Math.round((frame.left-box.left)*width/box.width)),
    Math.max(0, Math.round((frame.top-box.top)*height/box.height)),
    Math.min(width, Math.round((frame.right-box.left)*width/box.width)),
    Math.min(height, Math.round((frame.bottom-box.top)*height/box.height)),
  ];
}

type Screen = {
  pattern: string;
  pitch: number;
  bounds: number[];
  grain: boolean;
  // Illustrations use a single ink mask. Photos supply the actual print colors.
  color?: boolean;
  spotInk?: number[];
  tint?: number;
  strength?: number;
};

export function printScreen(ctx: CanvasRenderingContext2D, frame: ImageData, screen: Screen) {
  const {pattern, pitch, grain, color, tint=0, strength=1} = screen;
  const {width:w, height:h, data:pixels} = frame;
  let seed = 907;
  const rand = () => (seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296;
  const coverage = (dark:number) => tint + (1-tint)*strength*dark/255;

  if (!pattern || pattern === 'lines' || pattern === 'hermes') {
    for (let y=0, i=0; y<h; y++) for (let x=0; x<w; x++, i+=4) {
      const dark = 255 - (color ? Math.min(pixels[i],pixels[i+1],pixels[i+2]) : pixels[i]);
      let ink = coverage(dark);
      if (pattern === 'hermes') {
        // Break up the fine horizontal lines with stipple.
        const row = Math.abs((y+.5) % pitch - pitch/2) * 2/pitch;
        const noise = .25 * (rand()+rand()-1);
        const dot = .08 * Math.cos((x+.5) * 6*Math.PI / pitch);
        const tone = strength === 1 ? 1.18*ink - .015 : ink;
        ink = Math.min(1, Math.max(0, .5 + (tone + dot + noise - row)*pitch*.8));
      } else if (pattern) {
        const d = Math.abs(((.6*x + .8*y) % pitch) - pitch/2);
        ink = ink && Math.min(1, Math.max(0, .5 + ink*pitch/2 - d));
      }
      if (color && dark) {
        for (let c=0; c<3; c++) pixels[i+c] = 255 - (255-pixels[i+c])*255/dark;
      }
      pixels[i+3] = 255 * ink + (grain ? (rand()+rand()-1)*92*(pattern ? ink : 1) : 0);
    }
    ctx.putImageData(frame,0,0);
    return;
  }

  ctx.clearRect(0,0,w,h);
  ctx.fillStyle = 'black';
  const angle = pattern === 'magazine' ? Math.PI/4 : pattern === 'press' ? Math.PI/9 : 0;
  const c = Math.cos(angle), s = Math.sin(angle);
  const jitter = pattern === 'stipple';
  const step = pitch/3;
  const spot = screen.spotInk?.map(channel => 255-channel);
  const spotColor = spot ? `rgb(${screen.spotInk})` : '';
  for (let row=-Math.ceil(w*s/pitch)-1; row<=Math.ceil(h*c/pitch)+1; row++) {
    for (let col=-1; col<=(w*c+h*s)/pitch+1; col++) {
      const x = pitch*(col*c - row*s + (jitter ? (rand()-.5)*.72 : 0));
      const y = pitch*(col*s + row*c + (jitter ? (rand()-.5)*.72 : 0));
      const variation = (jitter ? .81+.38*rand() : 1) * (grain ? 1+.28*(rand()-rand()) : 1);
      if (x < -pitch || x > w+pitch || y < -pitch || y > h+pitch) continue;

      // Sample the area around the center in the rotated screen's coordinates.
      let red = 0, green = 0, blue = 0;
      for (let j=-1; j<=1; j++) for (let i=-1; i<=1; i++) {
        const u = Math.max(0, Math.min(w-1, Math.floor(x + (i*c-j*s)*step)));
        const v = Math.max(0, Math.min(h-1, Math.floor(y + (j*c+i*s)*step)));
        const k = (v*w+u)*4;
        red += 255 - pixels[k];
        if (color) {
          green += 255 - pixels[k+1];
          blue += 255 - pixels[k+2];
        }
      }
      let dark = Math.max(red,green,blue);
      // The paper swatches are approximate tints. Use the actual spot ink
      // for matching dots and preserve other colors, including black hair.
      const density = spot ? (red+green+blue)/(spot[0]+spot[1]+spot[2]) : 0;
      if (spot && dark && blue < red && Math.abs(red-density*spot[0]) + Math.abs(blue-density*spot[2]) <= 9*5) {
        dark = Math.min(9,density)*255;
        ctx.fillStyle = spotColor;
      } else if (color && dark) {
        // Remove the white already supplied by the paper between the marks.
        const channel = (sum:number) => Math.round(255-255*sum/dark);
        ctx.fillStyle = `rgb(${channel(red)},${channel(green)},${channel(blue)})`;
      }
      const ink = coverage(dark/9);
      if (!ink) continue;
      // Map tone to area. The image frame clips the screen at its edges.
      const radius = pitch*(Math.sqrt(ink/Math.PI) + .13*Math.max(0,(ink-.76)/.24)**2 + (jitter ? .21*ink**2 : 0));
      ctx.beginPath();
      ctx.arc(x,y,radius*variation,0,Math.PI*2);
      ctx.fill();
    }
  }
}
