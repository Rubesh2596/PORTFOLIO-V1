export function cloud(img, canvas) {
  const size = 460,
    source = document.createElement("canvas");
  source.width = source.height = size;
  let c = source.getContext("2d");
  c.drawImage(img, 0, 0, size, size);
  const pixels = c.getImageData(0, 0, size, size).data,
    points = [];
  for (let y = 0; y < size; y += 2)
    for (let x = 0; x < size; x += 2) {
      const i = (y * size + x) * 4,
        r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      if (r < 16) continue;
      const dx = x - size / 2,
        dy = y - size / 2,
        z =
          Math.sqrt(Math.max(0, 1 - (dx / 179) ** 2 - (dy / 220) ** 2)) * 120 +
          g * 0.13 -
          65;
      points.push([dx, dy, z, "rgb(" + r + "," + g + "," + b + ")"]);
    }
  points.sort((a, b) => a[2] - b[2]);
  canvas.width = canvas.height = 920;
  const ctx = canvas.getContext("2d");
  let frame = 0;
  return (u, v) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      ctx.clearRect(0, 0, 920, 920);
      let a = u * 0.47,
        h = v * 0.28;
      for (let [x, y, z, color] of points) {
        let X = x * Math.cos(a) + z * Math.sin(a),
          Z = z * Math.cos(a) - x * Math.sin(a),
          Y = y * Math.cos(h) + Z * Math.sin(h);
        ctx.fillStyle = color;
        ctx.fillRect(460 + 2 * X, 460 + 2 * Y, 3.25, 3.25);
      }
    });
  };
}
