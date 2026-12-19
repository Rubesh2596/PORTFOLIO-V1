// Render the stipple once at portrait resolution. Move depth bands together
// so pointer motion never pulls individual features apart.
export function cloud(img, canvas) {
  const size = Math.min(img.naturalWidth, 1400);
  canvas.width = canvas.height = size;
  function layer() {
    const el = document.createElement("canvas");
    el.width = el.height = size;
    return el.getContext("2d");
  }
  const source = layer(),
    ctx = canvas.getContext("2d");
  source.drawImage(img, 0, 0, size, size);
  const pixels = source.getImageData(0, 0, size, size).data;
  const bands = Array.from({ length: 5 }, layer);
  let seed = 71;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  // Keep a continuous tonal base in the face and dissolve it toward the edges.
  const base = layer();
  base.drawImage(source.canvas, 0, 0);
  const mask = base.createRadialGradient(
    size * 0.5,
    size * 0.46,
    0,
    size * 0.5,
    size * 0.46,
    size * 0.47,
  );
  mask.addColorStop(0, "#fff");
  mask.addColorStop(0.38, "#ffffffed");
  mask.addColorStop(0.69, "#ffffff76");
  mask.addColorStop(1, "#ffffff00");
  base.globalCompositeOperation = "destination-in";
  base.fillStyle = mask;
  base.fillRect(0, 0, size, size);
  const pitch = size / 280;
  for (let y = pitch; y < size - pitch; y += pitch) {
    for (let x = pitch; x < size - pitch; x += pitch) {
      const X = x + (random() - 0.5) * pitch * 0.85,
        Y = y + (random() - 0.5) * pitch * 0.85;
      const i = (Math.floor(Y) * size + Math.floor(X)) * 4;
      const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
      if (r < 12 || !pixels[i + 3]) continue;
      const distance = Math.hypot(
        (X / size - 0.5) * 3.8,
        (Y / size - 0.46) * 2.8,
      );
      const edge = Math.min(1, Math.max(0, (distance - 0.5) * 1.7));
      const depth = Math.round((1 - edge) * 4);
      const band = bands[depth];
      const scatter = edge ** 3 * pitch * 4;
      band.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
      band.beginPath();
      band.arc(
        X + (random() - 0.5) * scatter,
        Y + (random() - 0.5) * scatter,
        pitch * (0.36 + random() * 0.27),
        0,
        Math.PI * 2,
      );
      band.fill();
    }
  }
  let frame = 0;
  return (u, v) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(base.canvas, 0, 0);
      bands.forEach((band, i) => {
        const shift = (4 - i) * size * 0.005;
        ctx.drawImage(
          band.canvas,
          -u * shift,
          -Math.max(-1, Math.min(1, v)) * shift,
        );
      });
    });
  };
}
