interface Star {
  x: number;
  y: number;
  z: number;
  hue: number;
}

interface Size {
  width: number;
  height: number;
  dpr: number;
}

interface Init extends Size {
  type: "init";
  canvas: OffscreenCanvas;
  count: number;
  speed: number;
  multi?: boolean;
  reduceMotion: boolean;
}

interface Resize extends Size {
  type: "resize";
}

export type StarfieldMessage = Init | Resize | { type: "visible" };

let count = 0;
let speed = 0;
let width = 0;
let height = 0;
let centerX = 0;
let centerY = 0;
let lastTime = 0;
let ctx: OffscreenCanvasRenderingContext2D;
let multi: boolean | undefined;
let reduceMotion = false;
const stars: Star[] = [];

// Projects a star's world x/y at depth z onto screen coordinates.
const project = (x: number, y: number, z: number) => {
  const k = 128 / z;
  return { px: x * k + centerX, py: y * k + centerY };
};

// Creates a star at depth z.
// Picks its screen position uniformly at random first
// then back-solves the world x/y that would project there.
// This is what keeps stars spread evenly across the canvas.
const makeStar = (z: number): Star => {
  const screenX = Math.random() * width;
  const screenY = Math.random() * height;
  const k = 128 / z;
  return {
    x: (screenX - centerX) / k,
    y: (screenY - centerY) / k,
    z,
    hue: Math.random() * 360,
  };
};

// Handles page resizing to ensure 'space travel' effect is consistent.
const resize = ({ width: w, height: h, dpr }: Size) => {
  width = w;
  height = h;
  centerX = width / 2;
  centerY = height / 2;

  ctx.canvas.width = width * dpr;
  ctx.canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
};

const init = () => {
  stars.length = 0;

  // Spread initial stars across the full depth range so the first
  // frame doesn't look like every star just spawned at once.
  // Keeps the 1/z projection from blowing up as z approaches 0.
  for (let i = 0; i < count; i++) {
    stars.push(makeStar(40 + Math.random() * (width - 40)));
  }
};

const tick = (time: number) => {
  // Clamp dt to 0.05s so longer gaps between frames so returning from
  // a backgrounded tab can't yank every star forward at once.
  const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
  lastTime = time;
  ctx.clearRect(0, 0, width, height);

  for (const star of stars) {
    star.z -= speed * dt;

    // Star has reached the camera so send it back to the far plane
    // and start its journey again.
    // This is what creates the "continuous stream of stars" effect.
    if (star.z <= 40) {
      Object.assign(star, makeStar(width));
    }

    const { px, py } = project(star.x, star.y, star.z);

    if (px < 0 || px >= width || py < 0 || py >= height) {
      continue;
    }

    // Used to scale size and alpha so stars grow
    // and brighten as they get closer.
    // Clamps to [0, 1] to accomodate viewport resize.
    const depthRatio = Math.max(0, Math.min(1, 1 - star.z / width));
    const size = 1.5 * depthRatio;
    const alpha = 0.7 + 0.3 * depthRatio;

    if (multi) {
      ctx.fillStyle = `hsl(${star.hue}, 100%, 50%)`;
    } else {
      ctx.fillStyle = "white";
    }

    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(px, py, size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;

  if (!reduceMotion) {
    requestAnimationFrame(tick);
  }
};

self.onmessage = ({ data }: MessageEvent<StarfieldMessage>) => {
  if (data.type === "init") {
    const context = data.canvas.getContext("2d");

    if (!context) {
      return;
    }

    ({ count, speed, multi, reduceMotion } = data);
    ctx = context;
    resize(data);
    init();

    if (reduceMotion) {
      tick(0);
    } else {
      requestAnimationFrame(tick);
    }
  } else if (data.type === "resize") {
    resize(data);

    if (reduceMotion) {
      tick(0);
    }
  } else {
    lastTime = 0;
  }
};
