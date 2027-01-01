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
    get context2D() {
      return backend?.context2D;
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
    drawDarts(vertices, count) {
      backend?.drawDarts(vertices, count);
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
    varying float across;
    varying float scale;
    void main() {
      vec2 point = (2. * position.xy / screen.xy - 1.) * vec2(1.,-1.);
      float size = position.z * screen.z;
      gl_Position = vec4(point, 0., 1.);
      gl_PointSize = max(1., size + 1.);
      scale = gl_PointSize;
      across = position.z;
      color = pigment;
    }
  `,
  );
  attach(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    uniform bool dart;
    varying vec4 color;
    varying float across;
    varying float scale;
    void main() {
      // The opening also draws every agent as a dart with soft sides.
      if (dart) {
        gl_FragColor = vec4(color.rgb * (1. - abs(across)) * color.a, 1.);
        return;
      }
      vec2 p = abs(gl_PointCoord - .5) * scale;
      float edge = max(p.x, p.y);
      float opacity = clamp(scale * .5 - edge, 0., 1.);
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
  const dart = gl.getUniformLocation(program, "dart");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  let capacity = 0;
  gl.clearColor(0.021, 0.025, 0.047, 1);
  return {
    resize(w, h, dpr) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(screen, w, h, dpr);
    },
    // Two triangles share an edge, so four vertices make a dart or a line.
    drawDarts(vertices, count) {
      if (count > capacity) {
        capacity = vertices.length / 28;
        const indices = new Uint16Array(capacity * 6);
        for (let i = 0; i < capacity; i++)
          indices.set([0, 1, 2, 0, 1, 3].map((k) => i * 4 + k), i * 6);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
      }
      gl.uniform1i(dart, 1);
      gl.bufferData(gl.ARRAY_BUFFER, vertices.subarray(0, count * 28), gl.DYNAMIC_DRAW);
      gl.drawElements(gl.TRIANGLES, count * 6, gl.UNSIGNED_SHORT, 0);
    },
    draw(points, count) {
      gl.uniform1i(dart, 0);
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
    context2D: ctx,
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
    drawDarts(vertices, count) {
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < count * 28; i += 28) {
        ctx.fillStyle = ink(
          Math.round(vertices[i + 3] * 15),
          Math.round(vertices[i + 4] * 15),
          Math.round(vertices[i + 5] * 15),
        );
        ctx.globalAlpha = Math.min(1, vertices[i + 6] * 0.55);
        ctx.beginPath();
        for (const k of [0, 14, 7, 21]) ctx.lineTo(vertices[i + k], vertices[i + k + 1]);
        ctx.fill();
      }
    },
  };
}
