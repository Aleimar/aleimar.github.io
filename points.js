/* Small additive point sprites. All geometry is generated locally so that
   the same positions can be drawn on a 2D canvas without a GPU. */
function createPointRenderer(canvas, refresh) {
  let backend;
  try {
    backend = webGLRenderer(canvas);
  } catch (error) {
    console.warn("Switching to 2D rendering.", error);
  }

  // A canvas that has already created a WebGL context cannot also use 2D.
  // Replacing just the surface preserves the scroll position and controls.
  function useCanvas2D() {
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    backend = softwareRenderer(canvas);
    if (backend && size) {
      backend.resize(...size);
      refresh();
    }
  }
  let size;
  if (!backend) useCanvas2D();
  else canvas.addEventListener("webglcontextlost", useCanvas2D, { once: true });
  if (!backend) return null;
  return {
    get software() {
      return !!backend?.software;
    },
    resize(w, h, dpr) {
      size = [w, h, dpr];
      const width = Math.round(w * dpr);
      const height = Math.round(h * dpr);
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      backend?.resize(w, h, dpr);
    },
    draw(points, count) {
      backend?.draw(points, count);
    },
  };
}

function webGLRenderer(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "low-power",
  });
  if (!gl) return null;

  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(
    gl.VERTEX_SHADER,
    `
    attribute vec3 position;
    attribute vec4 pigment;
    uniform vec3 screen;
    varying vec4 color;
    varying float halfSize;
    varying float scale;
    void main() {
      vec2 point = (2. * position.xy / screen.xy - 1.) * vec2(1.,-1.);
      float size = position.z * screen.z;
      gl_Position = vec4(point, 0., 1.);
      gl_PointSize = max(1., size + 1.);
      scale = gl_PointSize;
      halfSize = size * .5;
      color = pigment;
    }
  `,
  );
  attach(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    varying vec4 color;
    varying float halfSize;
    varying float scale;
    void main() {
      vec2 p = abs(gl_PointCoord - .5) * scale;
      float edge = max(p.x, p.y);
      float opacity = clamp(halfSize + .5 - edge, 0., 1.);
      gl_FragColor = vec4(color.rgb * opacity * color.a, 1.);
    }
  `,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [name, size, offset] of [
    ["position", 3, 0],
    ["pigment", 4, 12],
  ]) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 28, offset);
  }
  const screen = gl.getUniformLocation(program, "screen");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0.021, 0.025, 0.047, 1);
  return {
    resize(w, h, dpr) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(screen, w, h, dpr);
    },
    draw(points, count) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, points.subarray(0, count * 7), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, count);
    },
  };
}

function softwareRenderer(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  // Quantize colors to avoid building a new CSS string for every packet.
  const colors = [];
  function ink(r, g, b) {
    const key = (r << 8) + (g << 4) + b;
    return (colors[key] ||= "rgb(" + r * 17 + "," + g * 17 + "," + b * 17 + ")");
  }
  return {
    software: true,
    resize(w, h, dpr) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    draw(points, count) {
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#05060c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < count * 7; i += 7) {
        const size = Math.max(0.68, points[i + 2]);
        ctx.fillStyle = ink(
          Math.round(points[i + 3] * 15),
          Math.round(points[i + 4] * 15),
          Math.round(points[i + 5] * 15),
        );
        ctx.globalAlpha = Math.min(1, points[i + 6]);
        ctx.fillRect(points[i] - size * 0.5, points[i + 1] - size * 0.5, size, size);
      }
    },
  };
}
