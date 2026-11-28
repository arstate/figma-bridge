(() => {
  // src/handlers/schema.ts
  function make(inner) {
    const run = (value, path, issues) => {
      if (issues.length > 0)
        throw issues;
      return inner(value, path, issues);
    };
    const schema = {
      parse: (value) => {
        const issues = [];
        return run(value, "", issues);
      },
      safeParse: (value) => {
        try {
          return { success: true, data: schema.parse(value) };
        } catch (issues) {
          return { success: false, error: { issues } };
        }
      },
      optional: () => make((value, path, issues) => value === undefined ? undefined : run(value, path, issues)),
      nullable: () => make((value, path, issues) => value === null ? null : run(value, path, issues)),
      default: (fallback) => make((value, path, issues) => value === undefined ? fallback : run(value, path, issues))
    };
    return schema;
  }
  function fail(path, message) {
    throw [{ path, message }];
  }
  var z = {
    string: () => make((value, path) => {
      if (typeof value !== "string")
        fail(path, "expected string");
      return value;
    }),
    number: () => {
      const checks = [];
      const build = () => {
        const num = make((value, path) => {
          if (typeof value !== "number" || Number.isNaN(value))
            fail(path, "expected number");
          for (const check of checks)
            check(value, path);
          return value;
        });
        num.positive = () => {
          checks.push((value, path) => {
            if (value <= 0)
              fail(path, "expected positive number");
          });
          return build();
        };
        num.int = () => {
          checks.push((value, path) => {
            if (!Number.isInteger(value))
              fail(path, "expected integer");
          });
          return build();
        };
        num.min = (bound) => {
          checks.push((value, path) => {
            if (value < bound)
              fail(path, `expected number >= ${bound}`);
          });
          return build();
        };
        return num;
      };
      return build();
    },
    boolean: () => make((value, path) => {
      if (typeof value !== "boolean")
        fail(path, "expected boolean");
      return value;
    }),
    any: () => make((value) => value),
    enum: (values) => make((value, path) => {
      if (typeof value !== "string" || !values.includes(value))
        fail(path, `expected one of ${values.join(", ")}`);
      return value;
    }),
    array: (item) => make((value, path, issues) => {
      if (!Array.isArray(value))
        fail(path, "expected array");
      return value.map((entry, i) => {
        try {
          return item.parse(entry);
        } catch (caught) {
          issues.push(...caught.map((issue) => ({ ...issue, path: `${path}.${i}.${issue.path}`.replace(/^\.+/, "") })));
          throw issues;
        }
      });
    }),
    record: (valueSchema) => make((value, path, issues) => {
      if (typeof value !== "object" || value === null || Array.isArray(value))
        fail(path, "expected object");
      const out = {};
      for (const [key, entry] of Object.entries(value)) {
        try {
          out[key] = valueSchema.parse(entry);
        } catch (caught) {
          issues.push(...caught.map((issue) => ({ ...issue, path: `${path}.${key}.${issue.path}`.replace(/^\.+/, "") })));
          throw issues;
        }
      }
      return out;
    }),
    object: (shape) => make((value, path, issues) => {
      if (typeof value !== "object" || value === null || Array.isArray(value))
        fail(path, "expected object");
      const out = {};
      for (const [key, fieldSchema] of Object.entries(shape)) {
        try {
          out[key] = fieldSchema.parse(value[key]);
        } catch (caught) {
          issues.push(...caught.map((issue) => ({ ...issue, path: `${path}.${key}.${issue.path}`.replace(/^\.+/, "") })));
          throw issues;
        }
      }
      return out;
    })
  };

  // node_modules/remeda/dist/lazyDataLastImpl--3B10z3s.js
  function e(e, t, n) {
    let r = (n) => e(n, ...t);
    return n === undefined ? r : Object.assign(r, { lazy: n, lazyArgs: t });
  }

  // node_modules/remeda/dist/purry.js
  function t(t, n, r) {
    let i = t.length - n.length;
    if (i === 0)
      return t(...n);
    if (i === 1)
      return e(t, n, r);
    throw Error(`Wrong number of arguments`);
  }

  // node_modules/remeda/dist/withPrecision-DXRugSn5.js
  var e2 = (e) => (n, r) => {
    if (r === 0)
      return e(n);
    if (Math.abs(r) > 15)
      throw RangeError(`precision must be between -15 and 15`);
    if (!Number.isSafeInteger(r))
      throw TypeError(`precision must be an integer: ${r.toString()}`);
    return Number.isNaN(n) || !Number.isFinite(n) ? e(n) : t2(e(t2(n, r)), -r);
  };
  function t2(e, t) {
    let [n, r] = e.toString().split(`e`, 2), i = `${n}e${((r === undefined ? 0 : Number(r)) + t).toString()}`;
    return Number(i);
  }

  // node_modules/remeda/dist/chunk.js
  function t3(...t2) {
    return t(n, t2);
  }
  function n(e, t) {
    if (t < 1)
      throw RangeError(`chunk: A chunk size of '${t.toString()}' would result in an infinite array`);
    if (e.length === 0)
      return [];
    if (t >= e.length)
      return [[...e]];
    let n = Math.ceil(e.length / t), r = Array(n);
    if (t === 1)
      for (let [t, n] of e.entries())
        r[t] = [n];
    else
      for (let i = 0;i < n; i += 1) {
        let n = i * t;
        r[i] = e.slice(n, n + t);
      }
    return r;
  }

  // node_modules/remeda/dist/utilityEvaluators-IxVD3t2o.js
  var t4 = { done: false, hasNext: false };

  // node_modules/remeda/dist/pipe.js
  function t5(e, ...t) {
    let i = e, o = t.map((e) => (`lazy` in e) ? { lazyEvaluator: e.lazy(...e.lazyArgs), isSingle: e.lazy.single ?? false, index: 0, items: [] } : undefined), s = 0;
    for (;s < t.length; ) {
      if (o[s] === undefined || !a(i)) {
        let e = t[s];
        i = e(i), s += 1;
        continue;
      }
      let e = n2(o, s), c = r(i, e), { isSingle: l } = e.at(-1);
      i = l ? c[0] : c, s += e.length;
    }
    return i;
  }
  function n2(e, t) {
    let n = [];
    for (let r = t;r < e.length; r++) {
      let t = e[r];
      if (t === undefined || (n.push(t), t.isSingle))
        break;
    }
    return n;
  }
  function r(e, t) {
    let n = [];
    for (let r of e)
      if (i(r, n, t))
        break;
    return n;
  }
  function i(t, n, r) {
    if (r.length === 0)
      return n.push(t), false;
    let a = t, o = t4, s = false;
    for (let [e, { items: t, lazyEvaluator: c }] of r.entries())
      if (t.push(a), o = c(a, t.length - 1, t), o.done && (s = true), o.hasNext) {
        if (o.hasMany ?? false) {
          for (let t of o.next)
            if (i(t, n, r.slice(e + 1)))
              return true;
          return s;
        }
        a = o.next;
      } else
        break;
    return o.hasNext && n.push(a), s;
  }
  function a(e) {
    return typeof e == `string` || typeof e == `object` && !!e && Symbol.iterator in e;
  }

  // node_modules/remeda/dist/purryOrderRules-ufWoj2V5.js
  var e3 = { asc: (e, t) => e > t, desc: (e, t) => e < t };
  function t6(e, t) {
    let [n, ...a] = t;
    if (!i2(n))
      return e(n, r2(...a));
    let o = r2(n, ...a);
    return (t) => e(t, o);
  }
  function r2(t, n, ...i) {
    let a = typeof t == `function` ? t : t[0], o = typeof t == `function` ? `asc` : t[1], s = e3[o], c = n === undefined ? undefined : r2(n, ...i);
    return (e, t) => {
      let n = a(e), r = a(t);
      return s(n, r) ? 1 : s(r, n) ? -1 : c?.(e, t) ?? 0;
    };
  }
  function i2(t) {
    if (a2(t))
      return true;
    if (typeof t != `object` || !Array.isArray(t))
      return false;
    let [n, r, ...i] = t;
    return a2(n) && typeof r == `string` && Object.hasOwn(e3, r) && i.length === 0;
  }
  var a2 = (e) => typeof e == `function` && e.length === 1;

  // node_modules/remeda/dist/filter.js
  function n3(...t2) {
    return t(r3, t2, i3);
  }
  var r3 = (e, t) => e.filter(t);
  var i3 = (e) => (n, r, i) => e(n, r, i) ? { done: false, hasNext: true, next: n } : t4;

  // node_modules/remeda/dist/last.js
  function t7(...t2) {
    return t(n4, t2);
  }
  var n4 = (e) => e.at(-1);

  // node_modules/remeda/dist/range.js
  function t8(...t2) {
    return t(n5, t2);
  }
  function n5(e, t) {
    let n = typeof t == `object` ? t.step : 1;
    if (n === 0)
      throw RangeError(`range: step cannot be zero (0)!`);
    let i = r4(((typeof t == `object` ? t.end : t) - e) / n);
    return i <= 0 ? [] : Array.from({ length: i }, (t, r) => r === 0 ? e : e + r * n);
  }
  function r4(e) {
    if (e === 0)
      return 0;
    let t = Math.round(e);
    return Math.abs(e - t) / Math.abs(e) < 0.000000000001 ? t : Math.ceil(e);
  }

  // node_modules/remeda/dist/round.js
  function n6(...n) {
    return t(e2(Math.round), n);
  }

  // node_modules/remeda/dist/sortBy.js
  function t9(...t) {
    return t6(n7, t);
  }
  var n7 = (e, t) => [...e].sort(t);

  // src/handlers/protocol.ts
  var method = (schema, run) => ({ schema, run });
  async function requireNode(nodeId) {
    const node = await figma.getNodeByIdAsync(nodeId ?? "");
    if (!node)
      throw new Error(`no node ${nodeId}`);
    return node;
  }

  // src/handlers/serialize.ts
  var MAX_DEPTH = 8;
  function serialize(value, depth = 0) {
    if (value === null || value === undefined)
      return value;
    const t = typeof value;
    if (t === "string" || t === "boolean" || t === "number")
      return value;
    if (depth > MAX_DEPTH)
      return Array.isArray(value) ? "[...]" : "{...}";
    if (Array.isArray(value))
      return value.map((v) => serialize(v, depth + 1));
    if (t === "object") {
      return Object.fromEntries(Object.keys(value).map((k) => {
        try {
          return [k, serialize(value[k], depth + 1)];
        } catch {
          return [k, "<unserializable>"];
        }
      }));
    }
    return String(value);
  }
  var B64_CHUNK = 32768;
  function bytesToBase64(buffer) {
    if (typeof figma.base64Encode === "function") {
      return figma.base64Encode(buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer));
    }
    const bytes = new Uint8Array(buffer);
    const binary = t3(Array.from(bytes), B64_CHUNK).map((chunk) => String.fromCharCode(...chunk)).join("");
    return btoa(binary);
  }
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0;i < bin.length; i++)
      bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  var MIME_BY_FORMAT = {
    PNG: "image/png",
    JPG: "image/jpeg",
    SVG: "image/svg+xml",
    PDF: "application/pdf"
  };

  // src/handlers/tree.ts
  var TEXT_PREVIEW = 120;
  var preview = (s, max) => s.length > max ? `${s.slice(0, max)}…` : s;
  var getTree = method(z.object({
    nodeId: z.string().optional(),
    maxDepth: z.number().int().min(0).default(6),
    filter: z.string().optional()
  }), async ({ nodeId, maxDepth, filter }) => {
    const re = filter ? new RegExp(filter) : null;
    if (!nodeId)
      await figma.loadAllPagesAsync();
    const root = nodeId ? await requireNode(nodeId) : figma.root;
    return summarize(root, 0, maxDepth, re);
  });
  function summarize(node, depth, maxDepth, filter) {
    const out = { id: node.id, name: node.name, type: node.type };
    if (node.type === "TEXT") {
      const chars = node.characters;
      out.characters = preview(chars, TEXT_PREVIEW);
    }
    if ("width" in node) {
      out.width = n6(node.width, 0);
      out.height = n6(node.height, 0);
    }
    if ("visible" in node && !node.visible)
      out.visible = false;
    if ("children" in node) {
      if (depth < maxDepth) {
        const kids = filter ? node.children.filter((c) => filter.test(c.type)) : node.children;
        out.children = kids.map((c) => summarize(c, depth + 1, maxDepth, filter));
      } else {
        out.truncated = true;
        out.childCount = node.children.length;
      }
    }
    return out;
  }
  var NODE_KEYS = [
    "fills",
    "strokes",
    "effects",
    "constraints",
    "layoutMode",
    "primaryAxisAlignItems",
    "counterAxisAlignItems",
    "itemSpacing",
    "paddingLeft",
    "paddingRight",
    "paddingTop",
    "paddingBottom",
    "cornerRadius",
    "opacity",
    "visible",
    "characters",
    "fontSize",
    "fontName",
    "textAlignHorizontal",
    "textAlignVertical",
    "lineHeight",
    "letterSpacing"
  ];
  var getNode = method(z.object({ nodeId: z.string() }), async ({ nodeId }) => {
    const node = await requireNode(nodeId);
    const out = { id: node.id, name: node.name, type: node.type };
    const rec = node;
    for (const key of NODE_KEYS) {
      try {
        if (rec[key] !== undefined)
          out[key] = serialize(rec[key]);
      } catch {}
    }
    for (const key of ["absoluteTransform", "absoluteBoundingBox"]) {
      try {
        out[key] = rec[key];
      } catch {}
    }
    if ("children" in node) {
      out.children = node.children.map((c) => ({ id: c.id, name: c.name, type: c.type }));
    }
    return out;
  });

  // src/handlers/layout.ts
  var NAME_PREVIEW = 40;
  var preview2 = (s, max) => s.length > max ? `${s.slice(0, max)}…` : s;
  var MAX_OVERLAPS = 50;
  var NEAR_MISS_WINDOW = 8;
  var getLayout = method(z.object({
    nodeId: z.string(),
    cell: z.number().positive().default(10),
    tolerance: z.number().default(2),
    maxDepth: z.number().int().min(0).default(4),
    render: z.boolean().default(true)
  }), async ({ nodeId, cell, tolerance: tol, maxDepth, render }) => {
    const node = await requireNode(nodeId);
    if (!("absoluteBoundingBox" in node))
      throw new Error(`no frame ${nodeId}`);
    const origin = node.absoluteBoundingBox;
    if (!origin)
      throw new Error(`node ${nodeId} has no bounds`);
    const boxes = [];
    collectBoxes(node, origin, boxes, 0, maxDepth);
    const cols = Math.ceil(origin.width / cell);
    const rows = Math.ceil(origin.height / cell);
    const map = renderMap(boxes, { cols, rows, cell });
    const columns = cluster(boxes.map((b) => b.x), tol);
    const rightEdges = cluster(boxes.map((b) => b.x + b.w), tol);
    const issues = findIssues(boxes, origin, columns, rightEdges, tol);
    const image = render ? await renderLayout(node, boxes, columns, rightEdges, issues) : null;
    return {
      id: node.id,
      name: node.name,
      width: n6(origin.width, 1),
      height: n6(origin.height, 1),
      cell,
      legend: "T text, I image, R shape, L line, G group, # overlap",
      map,
      image,
      columns,
      rightEdges,
      issues,
      nodes: boxes.map(({ id, name, kind, x, y, w, h, fontSize }) => ({
        id,
        name,
        kind,
        x: n6(x, 1),
        y: n6(y, 1),
        w: n6(w, 1),
        h: n6(h, 1),
        fontSize
      }))
    };
  });
  function collectBoxes(node, origin, out, depth, maxDepth) {
    if (!("children" in node))
      return;
    for (const child of node.children) {
      if (!child.visible)
        continue;
      const bb = child.absoluteBoundingBox;
      if (!bb)
        continue;
      const kind = boxKind(child);
      if (kind === null && depth < maxDepth) {
        collectBoxes(child, origin, out, depth + 1, maxDepth);
        continue;
      }
      const box = {
        id: child.id,
        name: preview2(child.name, NAME_PREVIEW),
        kind: kind ?? "G",
        x: bb.x - origin.x,
        y: bb.y - origin.y,
        w: bb.width,
        h: bb.height
      };
      if (child.type === "TEXT" && typeof child.fontSize === "number")
        box.fontSize = child.fontSize;
      out.push(box);
    }
  }
  function boxKind(node) {
    if (node.type === "TEXT")
      return "T";
    if (node.type === "LINE")
      return "L";
    const fills = "fills" in node ? node.fills : null;
    if (Array.isArray(fills) && fills.some((f) => f.type === "IMAGE" && f.visible !== false))
      return "I";
    if ("children" in node)
      return node.children.length === 0 ? "G" : null;
    if (node.width <= 1 || node.height <= 1)
      return "L";
    return "R";
  }
  function renderMap(boxes, grid) {
    const cells = t8(0, grid.rows).map(() => new Array(grid.cols).fill("."));
    const owner = t8(0, grid.rows).map(() => new Array(grid.cols).fill(null));
    boxes.forEach((b, i) => {
      const c0 = Math.max(0, Math.floor(b.x / grid.cell));
      const c1 = Math.min(grid.cols - 1, Math.ceil((b.x + b.w) / grid.cell) - 1);
      const r0 = Math.max(0, Math.floor(b.y / grid.cell));
      const r1 = Math.min(grid.rows - 1, Math.ceil((b.y + b.h) / grid.cell) - 1);
      for (let r = r0;r <= r1; r++) {
        for (let c = c0;c <= c1; c++) {
          cells[r][c] = owner[r][c] === null ? b.kind : "#";
          owner[r][c] = i;
        }
      }
    });
    let ruler = "     ";
    for (let c = 0;c < grid.cols; c += 5)
      ruler += String(c * grid.cell).padEnd(5);
    const lines = [ruler.trimEnd()];
    t8(0, grid.rows).forEach((r) => {
      const label = r % 5 === 0 ? String(r * grid.cell).padStart(4) + " " : "     ";
      lines.push(label + cells[r].join(""));
    });
    return lines.join(`
`);
  }
  function cluster(values, tol) {
    const groups = [];
    for (const v of t9(values, [(v) => v, "asc"])) {
      const last = t7(groups);
      if (last && v - last.at <= tol) {
        last.count++;
        continue;
      }
      groups.push({ at: n6(v, 1), count: 1 });
    }
    return t5(groups, n3((g) => g.count >= 2), t9([(g) => g.count, "desc"]));
  }
  function findIssues(boxes, origin, columns, rightEdges, tol) {
    const overflow = boxes.filter((b) => b.x < -0.5 || b.y < -0.5 || b.x + b.w > origin.width + 0.5 || b.y + b.h > origin.height + 0.5).map((b) => ({ id: b.id, name: b.name, right: n6(b.x + b.w, 1), bottom: n6(b.y + b.h, 1) }));
    const overlaps = [];
    for (let i = 0;i < boxes.length && overlaps.length < MAX_OVERLAPS; i++) {
      for (let j = i + 1;j < boxes.length && overlaps.length < MAX_OVERLAPS; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const ix = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
        const iy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
        if (ix <= 0.5 || iy <= 0.5)
          continue;
        const contained = ix >= a.w - 0.5 && iy >= a.h - 0.5 || ix >= b.w - 0.5 && iy >= b.h - 0.5;
        overlaps.push({ a: `${a.id} ${a.name}`, b: `${b.id} ${b.name}`, contained });
      }
    }
    const nearMiss = boxes.flatMap((b) => {
      const edges = [
        { edge: "left", value: b.x, groups: columns },
        { edge: "right", value: b.x + b.w, groups: rightEdges }
      ];
      return edges.flatMap(({ edge, value, groups }) => {
        const own = groups.find((g) => Math.abs(g.at - value) <= tol);
        const near = groups.find((g) => Math.abs(g.at - value) > tol && Math.abs(g.at - value) <= NEAR_MISS_WINDOW && (!own || g.count > own.count));
        return near ? [{ id: b.id, name: b.name, edge, at: n6(value, 1), column: near.at }] : [];
      });
    });
    return { overflow, overlaps, nearMiss };
  }
  var KIND_COLORS = {
    T: { r: 0.12, g: 0.47, b: 0.9 },
    I: { r: 0.95, g: 0.55, b: 0.1 },
    R: { r: 0.45, g: 0.45, b: 0.45 },
    L: { r: 0.45, g: 0.45, b: 0.45 },
    G: { r: 0.55, g: 0.3, b: 0.8 }
  };
  var RED = { r: 0.9, g: 0.1, b: 0.1 };
  var GREEN = { r: 0.1, g: 0.6, b: 0.3 };
  async function renderLayout(node, boxes, columns, rightEdges, issues) {
    const width = node.width;
    const height = node.height;
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    const canvas = figma.createFrame();
    canvas.name = "figma-bridge layout (temporary)";
    canvas.resize(width, height);
    canvas.x = node.x + width + 200;
    canvas.y = node.y;
    canvas.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    const label = (text, x, y, color, size = 6) => {
      const t = figma.createText();
      t.fontName = { family: "Inter", style: "Regular" };
      t.fontSize = size;
      t.characters = text;
      t.fills = [{ type: "SOLID", color }];
      t.x = x;
      t.y = y;
      canvas.appendChild(t);
    };
    const stroke = (x, y, w, h, color, weight, dash = []) => {
      const r = figma.createRectangle();
      r.resize(Math.max(w, 0.01), Math.max(h, 0.01));
      r.x = x;
      r.y = y;
      r.fills = [];
      r.strokes = [{ type: "SOLID", color }];
      r.strokeWeight = weight;
      r.strokeAlign = "INSIDE";
      r.dashPattern = dash;
      canvas.appendChild(r);
      return r;
    };
    const guide = (x, color) => {
      const l = figma.createLine();
      l.resize(height, 0);
      l.rotation = 90;
      l.x = x;
      l.y = height;
      l.strokes = [{ type: "SOLID", color }];
      l.strokeWeight = 0.75;
      l.dashPattern = [4, 4];
      canvas.appendChild(l);
    };
    let note;
    try {
      const shot = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 1 } });
      const bg = figma.createRectangle();
      bg.resize(width, height);
      bg.fills = [{ type: "IMAGE", imageHash: figma.createImage(shot).hash, scaleMode: "FILL" }];
      bg.opacity = 0.2;
      canvas.appendChild(bg);
    } catch (err) {
      note = `no screenshot underlay: ${err instanceof Error ? err.message : String(err)}`;
    }
    columns.forEach((c, i) => {
      guide(c.at, KIND_COLORS.T);
      label(`x ${c.at} (${c.count})`, c.at + 2, 1 + i % 3 * 7, KIND_COLORS.T);
    });
    rightEdges.forEach((c, i) => {
      guide(c.at, GREEN);
      label(`${c.at} (${c.count})`, c.at - 30, height - 8 - i % 3 * 7, GREEN);
    });
    const overflowIds = new Set(issues.overflow.map((o) => o.id));
    for (const b of boxes) {
      const bad = overflowIds.has(b.id);
      const color = bad ? RED : KIND_COLORS[b.kind];
      stroke(b.x, b.y, b.w, b.h, color, bad ? 1.5 : 0.75);
      label(`${b.id} ${b.kind} ${n6(b.x, 1)},${n6(b.y, 1)} ${n6(b.w, 1)}x${n6(b.h, 1)}`, b.x + 2, b.y + 1, color);
    }
    const byId = new Map(boxes.map((b) => [b.id, b]));
    for (const o of issues.overlaps) {
      const a = byId.get(o.a.split(" ")[0]);
      const b = byId.get(o.b.split(" ")[0]);
      if (!a || !b)
        continue;
      const x = Math.max(a.x, b.x);
      const y = Math.max(a.y, b.y);
      const r = stroke(x, y, Math.min(a.x + a.w, b.x + b.w) - x, Math.min(a.y + a.h, b.y + b.h) - y, RED, 1);
      r.fills = [{ type: "SOLID", color: RED, opacity: 0.15 }];
    }
    for (const m of issues.nearMiss) {
      const b = byId.get(m.id);
      if (!b)
        continue;
      const y = b.y + Math.min(b.h / 2, 12);
      stroke(Math.min(m.at, m.column), y, Math.abs(m.at - m.column), 0.01, RED, 1.5);
      label(`${m.edge} off by ${n6(Math.abs(m.at - m.column), 1)}`, Math.max(m.at, m.column) + 2, y - 3, RED);
    }
    try {
      const bytes = await canvas.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } });
      return { data: bytesToBase64(bytes), mimeType: "image/png", note };
    } finally {
      canvas.remove();
    }
  }

  // src/handlers/nodes.ts
  var loadedFonts = new Set;
  async function loadFontCached(font) {
    const key = `${font.family}::${font.style}`;
    if (loadedFonts.has(key))
      return;
    await figma.loadFontAsync(font);
    loadedFonts.add(key);
  }
  var parentOf = async (parentId) => {
    if (!parentId)
      return figma.currentPage;
    return requireNode(parentId);
  };
  var xy = (params, node) => {
    if (params.x !== undefined)
      node.x = params.x;
    if (params.y !== undefined)
      node.y = params.y;
  };
  var createFrame = method(z.object({
    parentId: z.string().optional(),
    name: z.string().optional(),
    width: z.number().default(100),
    height: z.number().default(100),
    x: z.number().optional(),
    y: z.number().optional(),
    fills: z.any().optional(),
    cornerRadius: z.number().optional(),
    layoutMode: z.enum(["NONE", "HORIZONTAL", "VERTICAL"]).optional(),
    itemSpacing: z.number().optional(),
    paddingLeft: z.number().optional(),
    paddingRight: z.number().optional(),
    paddingTop: z.number().optional(),
    paddingBottom: z.number().optional(),
    primaryAxisAlignItems: z.enum(["MIN", "MAX", "CENTER", "SPACE_BETWEEN"]).optional(),
    counterAxisAlignItems: z.enum(["MIN", "MAX", "CENTER", "BASELINE"]).optional()
  }), async (p) => {
    const parent = await parentOf(p.parentId);
    const frame = figma.createFrame();
    frame.name = p.name ?? "Frame";
    frame.resize(p.width, p.height);
    xy(p, frame);
    if (p.fills)
      frame.fills = p.fills;
    if (p.cornerRadius !== undefined)
      frame.cornerRadius = p.cornerRadius;
    if (p.layoutMode && p.layoutMode !== "NONE") {
      frame.layoutMode = p.layoutMode;
      for (const [key, value] of Object.entries(p)) {
        if (value === undefined || !["itemSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "primaryAxisAlignItems", "counterAxisAlignItems"].includes(key))
          continue;
        frame[key] = value;
      }
    }
    parent.appendChild(frame);
    return { id: frame.id, name: frame.name };
  });
  var createText = method(z.object({
    parentId: z.string().optional(),
    name: z.string().optional(),
    fontName: z.object({ family: z.string(), style: z.string() }).optional(),
    characters: z.string().default(""),
    fontSize: z.number().optional(),
    fills: z.any().optional(),
    textAlignHorizontal: z.enum(["LEFT", "CENTER", "RIGHT", "JUSTIFIED"]).optional(),
    textAutoResize: z.enum(["NONE", "WIDTH_AND_HEIGHT", "HEIGHT", "TRUNCATE"]).optional(),
    width: z.number().optional(),
    height: z.number().optional(),
    x: z.number().optional(),
    y: z.number().optional()
  }), async (p) => {
    const parent = await parentOf(p.parentId);
    const font = p.fontName ?? { family: "Inter", style: "Regular" };
    await loadFontCached(font);
    const text = figma.createText();
    text.name = p.name ?? "Text";
    text.fontName = font;
    text.characters = p.characters;
    if (p.fontSize !== undefined)
      text.fontSize = p.fontSize;
    if (p.fills)
      text.fills = p.fills;
    if (p.textAlignHorizontal)
      text.textAlignHorizontal = p.textAlignHorizontal;
    if (p.textAutoResize)
      text.textAutoResize = p.textAutoResize;
    if (p.width !== undefined && p.height !== undefined)
      text.resize(p.width, p.height);
    xy(p, text);
    parent.appendChild(text);
    return { id: text.id, name: text.name };
  });
  var setProperties = method(z.object({ nodeId: z.string(), properties: z.record(z.any()) }), async ({ nodeId, properties }) => {
    const node = await requireNode(nodeId);
    const applied = Object.keys(properties);
    for (const [key, value] of Object.entries(properties)) {
      node[key] = value;
    }
    return { id: node.id, applied };
  });
  var deleteNode = method(z.object({ nodeId: z.string() }), async ({ nodeId }) => {
    const node = await requireNode(nodeId);
    const type = node.type;
    node.remove();
    return { removed: nodeId, type };
  });
  var cloneNode = method(z.object({ nodeId: z.string(), parentId: z.string().optional(), x: z.number().optional(), y: z.number().optional() }), async ({ nodeId, parentId, ...pos }) => {
    const node = await requireNode(nodeId);
    const copy = node.clone();
    const parent = parentId ? await parentOf(parentId) : node.parent;
    if (!parent)
      throw new Error(`no node ${parentId}`);
    parent.appendChild(copy);
    xy(pos, copy);
    return { id: copy.id, name: copy.name };
  });
  var setImageFill = method(z.object({ nodeId: z.string(), base64: z.string(), scaleMode: z.enum(["FILL", "FIT", "CROP", "TILE"]).default("FILL") }), async ({ nodeId, base64, scaleMode }) => {
    const node = await requireNode(nodeId);
    if (!("fills" in node))
      throw new Error(`node ${nodeId} (${node.type}) has no fills`);
    const image = figma.createImage(base64ToBytes(base64));
    node.fills = [
      { type: "IMAGE", imageHash: image.hash, scaleMode }
    ];
    return { id: node.id, imageHash: image.hash, scaleMode };
  });
  var setEffects = method(z.object({ nodeId: z.string(), effects: z.array(z.any()) }), async ({ nodeId, effects }) => {
    const node = await requireNode(nodeId);
    node.effects = effects;
    return { id: node.id, effects: serialize(node.effects) };
  });
  var paint = (prop) => method(z.object({
    nodeId: z.string(),
    fills: z.array(z.any()).optional(),
    strokes: z.array(z.any()).optional()
  }), async ({ nodeId, fills, strokes }) => {
    const value = (prop === "fills" ? fills : strokes) ?? [];
    const node = await requireNode(nodeId);
    node[prop] = value;
    return { id: node.id, [prop]: serialize(node[prop]) };
  });
  var setFills = paint("fills");
  var setStrokes = paint("strokes");
  var importComponent = method(z.object({ componentKey: z.string(), parentId: z.string().optional(), x: z.number().optional(), y: z.number().optional() }), async ({ componentKey, parentId, ...pos }) => {
    const component = await figma.importComponentByKeyAsync(componentKey);
    const instance = component.createInstance();
    const parent = await parentOf(parentId);
    parent.appendChild(instance);
    xy(pos, instance);
    return { id: instance.id, name: instance.name, componentKey };
  });
  function serializeSelectedNode(n) {
    const base = {
      id: n.id,
      name: n.name,
      type: n.type,
      visible: n.visible,
      locked: n.locked,
      x: Math.round(n.x),
      y: Math.round(n.y),
      width: Math.round(n.width),
      height: Math.round(n.height),
      rotation: Math.round(n.rotation || 0)
    };
    if (n.parent) {
      base.parentId = n.parent.id;
      base.parentName = n.parent.name;
      base.parentType = n.parent.type;
    }
    let curr = n;
    const ancestors = [];
    while (curr && curr.parent && curr.parent.type !== "DOCUMENT") {
      ancestors.unshift({ id: curr.parent.id, name: curr.parent.name, type: curr.parent.type });
      if (curr.parent.type === "PAGE") {
        base.topLevelFrame = { id: curr.id, name: curr.name, type: curr.type };
        break;
      }
      curr = curr.parent;
    }
    base.ancestorPath = ancestors.map((a) => a.name).join(" > ");
    if (n.type === "TEXT") {
      base.characters = n.characters;
      base.fontSize = typeof n.fontSize === "number" ? n.fontSize : "mixed";
      base.fontName = n.fontName;
      base.textAlignHorizontal = n.textAlignHorizontal;
      base.textAlignVertical = n.textAlignVertical;
      base.textAutoResize = n.textAutoResize;
    }
    if ("layoutMode" in n) {
      base.layoutMode = n.layoutMode;
      base.primaryAxisAlignItems = n.primaryAxisAlignItems;
      base.counterAxisAlignItems = n.counterAxisAlignItems;
      base.itemSpacing = n.itemSpacing;
      base.paddingLeft = n.paddingLeft;
      base.paddingRight = n.paddingRight;
      base.paddingTop = n.paddingTop;
      base.paddingBottom = n.paddingBottom;
    }
    if ("cornerRadius" in n && typeof n.cornerRadius === "number") {
      base.cornerRadius = n.cornerRadius;
    }
    if ("fills" in n && Array.isArray(n.fills)) {
      base.fills = n.fills;
    }
    if ("strokes" in n && Array.isArray(n.strokes)) {
      base.strokes = n.strokes;
      base.strokeWeight = n.strokeWeight;
    }
    if ("effects" in n && Array.isArray(n.effects)) {
      base.effects = n.effects;
    }
    if ("opacity" in n && typeof n.opacity === "number") {
      base.opacity = n.opacity;
    }
    if ("children" in n && Array.isArray(n.children)) {
      base.childrenCount = n.children.length;
      base.children = n.children.map((c) => ({
        id: c.id,
        name: c.name,
        type: c.type,
        x: Math.round(c.x),
        y: Math.round(c.y),
        width: Math.round(c.width),
        height: Math.round(c.height),
        characters: c.type === "TEXT" ? c.characters : undefined
      }));
    }
    return base;
  }
  var getSelection = method(z.object({}), () => {
    const selection = figma.currentPage.selection;
    return {
      count: selection.length,
      page: figma.currentPage.name,
      nodes: selection.map((n) => serializeSelectedNode(n))
    };
  });
  var setSelection = method(z.object({ nodeIds: z.array(z.string()) }), async ({ nodeIds }) => {
    const nodes = [];
    for (const id of nodeIds)
      nodes.push(await requireNode(id));
    figma.currentPage.selection = nodes;
    if (nodes.length > 0)
      figma.viewport.scrollAndZoomIntoView(nodes);
    return { selected: nodes.map((n) => n.id) };
  });
  var screenshot = method(z.object({
    nodeId: z.string().optional(),
    viewport: z.boolean().optional(),
    format: z.enum(["png", "jpg"]).default("png"),
    scale: z.number().positive().default(1)
  }), async ({ nodeId, viewport, format, scale }) => {
    let node = figma.currentPage;
    let note = null;
    if (nodeId) {
      node = await requireNode(nodeId);
    } else if (viewport) {
      if (figma.currentPage.children.filter((c) => c.visible).length === 0)
        throw new Error("page is empty");
      note = "viewport export approximated by rendering all top-level nodes";
    }
    const figFormat = format.toUpperCase();
    const bytes = await node.exportAsync({ format: figFormat, constraint: { type: "SCALE", value: scale } });
    return { data: bytesToBase64(bytes), mimeType: MIME_BY_FORMAT[figFormat], note };
  });
  var EXPORT_FORMATS = ["png", "jpg", "svg", "pdf"];
  var exportNode = method(z.object({
    nodeId: z.string(),
    format: z.enum(EXPORT_FORMATS).default("png"),
    scale: z.number().positive().default(2)
  }), async ({ nodeId, format, scale }) => {
    const node = await requireNode(nodeId);
    const figFormat = format.toUpperCase();
    const settings = figFormat === "PNG" || figFormat === "JPG" ? { format: figFormat, constraint: { type: "SCALE", value: scale } } : { format: figFormat };
    const bytes = await node.exportAsync(settings);
    return { data: bytesToBase64(bytes), mimeType: MIME_BY_FORMAT[figFormat] };
  });
  var notify = method(z.object({ message: z.string() }), ({ message }) => {
    figma.notify(message);
    return null;
  });
  var ping = method(z.object({}), () => ({
    file: figma.root.name,
    page: figma.currentPage.name
  }));
  var hexToRgb = (h) => {
    const c = h.replace("#", "");
    return {
      r: parseInt(c.slice(0, 2), 16) / 255,
      g: parseInt(c.slice(2, 4), 16) / 255,
      b: parseInt(c.slice(4, 6), 16) / 255
    };
  };
  var BRIDGE_HELPERS = {
    hex: hexToRgb,
    font: (family, style = "Regular") => loadFontCached({ family, style }),
    solid: (h, opacity) => [
      { type: "SOLID", color: hexToRgb(h), ...opacity !== undefined ? { opacity } : {} }
    ],
    shadow: (dx = 0, dy = 4, blur = 12, color = "#000000", alpha = 0.15) => [
      {
        type: "DROP_SHADOW",
        color: { ...hexToRgb(color), a: alpha },
        offset: { x: dx, y: dy },
        radius: blur,
        spread: 0,
        visible: true,
        blendMode: "NORMAL"
      }
    ],
    frame: (parent, o = {}) => {
      const f = figma.createFrame();
      if (o.name)
        f.name = o.name;
      if (o.w !== undefined || o.h !== undefined)
        f.resize(o.w ?? 100, o.h ?? 100);
      if (o.x !== undefined)
        f.x = o.x;
      if (o.y !== undefined)
        f.y = o.y;
      if (o.fill)
        f.fills = BRIDGE_HELPERS.solid(o.fill);
      if (o.radius !== undefined)
        f.cornerRadius = o.radius;
      if (o.stroke) {
        f.strokes = BRIDGE_HELPERS.solid(o.stroke);
        f.strokeWeight = o.strokeWeight ?? 1;
      }
      if (o.layout && o.layout !== "NONE") {
        f.layoutMode = o.layout;
        if (o.gap !== undefined)
          f.itemSpacing = o.gap;
        if (o.pad !== undefined)
          f.paddingLeft = f.paddingRight = f.paddingTop = f.paddingBottom = o.pad;
        if (o.px !== undefined)
          f.paddingLeft = f.paddingRight = o.px;
        if (o.py !== undefined)
          f.paddingTop = f.paddingBottom = o.py;
      }
      if (o.clip !== undefined)
        f.clipsContent = o.clip;
      if (o.shadow)
        f.effects = o.shadow;
      (parent ?? figma.currentPage).appendChild(f);
      return f;
    },
    text: async (parent, str, o = {}) => {
      const fn = { family: o.family ?? "Inter", style: o.style ?? "Regular" };
      await loadFontCached(fn);
      const t = figma.createText();
      t.fontName = fn;
      t.characters = str;
      if (o.name)
        t.name = o.name;
      if (o.size !== undefined)
        t.fontSize = o.size;
      if (o.fill)
        t.fills = BRIDGE_HELPERS.solid(o.fill);
      if (o.align)
        t.textAlignHorizontal = o.align;
      if (o.w !== undefined) {
        t.textAutoResize = "HEIGHT";
        t.resize(o.w, t.height);
      }
      if (o.x !== undefined)
        t.x = o.x;
      if (o.y !== undefined)
        t.y = o.y;
      (parent ?? figma.currentPage).appendChild(t);
      return t;
    },
    rect: (parent, o = {}) => {
      const r = figma.createRectangle();
      if (o.name)
        r.name = o.name;
      r.resize(o.w ?? 100, o.h ?? 100);
      if (o.x !== undefined)
        r.x = o.x;
      if (o.y !== undefined)
        r.y = o.y;
      if (o.fill)
        r.fills = BRIDGE_HELPERS.solid(o.fill);
      if (o.radius !== undefined)
        r.cornerRadius = o.radius;
      if (o.stroke) {
        r.strokes = BRIDGE_HELPERS.solid(o.stroke);
        r.strokeWeight = o.strokeWeight ?? 1;
      }
      if (o.shadow)
        r.effects = o.shadow;
      (parent ?? figma.currentPage).appendChild(r);
      return r;
    },
    overlaps: (root) => {
      const boxes = root.children.filter((c) => ("absoluteBoundingBox" in c) && c.visible && c.absoluteBoundingBox).map((c) => ({ id: c.id, name: c.name, b: c.absoluteBoundingBox }));
      const hits = [];
      for (let i = 0;i < boxes.length; i++) {
        for (let j = i + 1;j < boxes.length; j++) {
          const A = boxes[i].b;
          const B = boxes[j].b;
          if (A.x < B.x + B.width && A.x + A.width > B.x && A.y < B.y + B.height && A.y + A.height > B.y) {
            hits.push({ a: `${boxes[i].name}(${boxes[i].id})`, b: `${boxes[j].name}(${boxes[j].id})` });
          }
        }
      }
      return hits;
    }
  };
  var execute = method(z.object({ code: z.string() }), async ({ code }) => {
    const fn = new Function("figma", "$", `"use strict";
return (async () => {
${code}
})();`);
    return { value: serialize(await fn(figma, BRIDGE_HELPERS)) };
  });

  // src/handlers/index.ts
  var METHODS = {
    ping,
    get_tree: getTree,
    get_node: getNode,
    get_layout: getLayout,
    create_frame: createFrame,
    create_text: createText,
    set_properties: setProperties,
    delete_node: deleteNode,
    clone_node: cloneNode,
    set_image_fill: setImageFill,
    set_effects: setEffects,
    set_fills: setFills,
    set_strokes: setStrokes,
    import_component: importComponent,
    get_selection: getSelection,
    set_selection: setSelection,
    get_screenshot: screenshot,
    export_node: exportNode,
    notify,
    execute
  };
  function dispatch(msg) {
    if (msg.type !== "request" || typeof msg.id !== "number" || typeof msg.method !== "string")
      return;
    const id = msg.id;
    const def = METHODS[msg.method];
    if (!def) {
      reply(id, false, null, `unknown method ${msg.method}`);
      return;
    }
    const parsed = def.schema.safeParse(msg.params ?? {});
    if (!parsed.success) {
      const issue = parsed.error.issues.map((i) => `${i.path}: ${i.message}`).join("; ");
      reply(id, false, null, `bad params for ${msg.method}: ${issue}`);
      return;
    }
    Promise.resolve(def.run(parsed.data)).then((result) => reply(id, true, result, null)).catch((err) => reply(id, false, null, err instanceof Error ? err.message : String(err)));
  }
  function reply(id, ok, result, error) {
    figma.ui.postMessage({ source: "figma-bridge", type: "response", id, ok, result, error });
  }

  // src/code.ts
  figma.showUI(__html__, { width: 240, height: 120, themeColors: true });
  figma.on("selectionchange", () => {
    const selection = figma.currentPage.selection;
    figma.ui.postMessage({
      source: "figma-bridge",
      type: "event",
      name: "selectionchange",
      count: selection.length,
      nodes: selection.map((n) => ({
        id: n.id,
        name: n.name,
        type: n.type,
        x: Math.round(n.x),
        y: Math.round(n.y),
        width: Math.round(n.width),
        height: Math.round(n.height),
        parentId: n.parent ? n.parent.id : null,
        parentName: n.parent ? n.parent.name : null,
        characters: n.type === "TEXT" ? n.characters : undefined
      }))
    });
  });
  figma.ui.onmessage = (msg) => {
    if (msg?.source !== "figma-bridge")
      return;
    dispatch(msg);
  };
})();
