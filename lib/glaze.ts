// Liquid glass round a photograph. The picture itself stays an ordinary <img>; this only draws the thick
// edge between a "view" and the shape around it (bending the picture back on itself), plus a drifting sheen
// and a light that follows the pointer. Browsers allow only a handful of WebGL contexts, so every glazed
// photograph on a page shares one, and each keeps a plain 2D canvas that the result is copied into.

const FRAGMENT = `precision highp float;uniform sampler2D tex;uniform vec2 res,size,ptr;uniform vec4 view,pic;
uniform float t,radius,inner,milk,soft;
float box(vec2 p,vec4 b,float r){vec2 q=abs(p-b.xy-b.zw*.5)-b.zw*.5+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 normal(vec2 p,vec4 b,float r){vec2 x=vec2(.5,0.),y=vec2(0.,.5);
 return normalize(vec2(box(p+x,b,r)-box(p-x,b,r),box(p+y,b,r)-box(p-y,b,r))+1e-5);}
vec3 photo(vec2 p){return texture2D(tex,clamp((p-pic.xy)/pic.zw,0.,1.)).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/res*size;vec4 all=vec4(0.,0.,size);
 float d=box(p,all,radius);
 float unit=900./max(size.x,size.y);vec2 q=p*unit;
 float sweep=exp(-pow((q.x+q.y*.6-mod(t*170.,2200.)+250.)/55.,2.));
 float spot=exp(-dot((p-ptr)*unit,(p-ptr)*unit)/14000.);
 float glass=1.-smoothstep(-.8,.8,d);
 vec2 n=normal(p,all,radius);
 vec2 L=normalize(vec2(-.55,-.8)+(ptr-size*.5)/(size.x*1.2));float facing=dot(n,L),depth=-d;
 // The edge lies outside the view and bends the picture back on itself.
 float di=box(p,view,inner),M=max(view.x,1.);float e=clamp(di/M,0.,1.);
 // With "soft", the lower part and the top edge reflect more gently and out of focus, so shapes there are
 // not copied sharply.
 float v=p.y/size.y;float low=soft*max(smoothstep(.45,.85,v),1.-smoothstep(.04,.1,v));
 vec2 s=p-normal(p,view,inner)*max(di,0.)*(2.+2.2*e*(1.-low));vec2 k=n*e*e*M*.12;
 vec3 col=vec3(photo(s-k).r,photo(s).g,photo(s+k).b);
 if(low>0.&&di>-1.){vec3 sum=vec3(0.);for(int i=0;i<24;i++){float f=float(i),a=f*2.39996;
   sum+=photo(s+vec2(cos(a),sin(a))*M*(v<.2?.85:.5)*sqrt((f+.5)/24.));}col=mix(col,sum/24.,low);}
 col=mix(col,vec3(1.),smoothstep(0.,.25,e)*milk);
 float rim=1.-clamp(depth/M,0.,1.);col+=pow(rim,3.)*pow(abs(facing),2.)*.35;col-=pow(rim,2.)*max(-facing,0.)*.10;
 col+=smoothstep(3.,0.,depth)*(.3+.65*pow(abs(facing),2.));
 col+=sweep*(.045+.22*e)+spot*(.03+.28*e);
 float over=sweep*.045+spot*.03;float edge=smoothstep(-.8,.8,di);
 gl_FragColor=vec4(mix(vec3(over),clamp(col,0.,1.),edge),mix(over,1.,edge))*glass;
}`;

type Pane = {
  host: HTMLElement;
  view: HTMLElement;
  soft: boolean;
  img: HTMLImageElement;
  canvas: HTMLCanvasElement;
  milk: number;
  phase: number;
  visible: boolean;
  pointer: [number, number];
};

type Engine = { gl: WebGLRenderingContext; stage: HTMLCanvasElement; draw: (pane: Pane) => void };

const panes = new Set<Pane>();
const textures = new Map<string, WebGLTexture>();
let engine: Engine | null | undefined;
let frame = 0;
let count = 0;

function build(): Engine | null {
  const stage = document.createElement("canvas");
  stage.width = stage.height = 1;
  const gl = stage.getContext("webgl");
  if (!gl) return null;
  const program = gl.createProgram();
  const parts = [
    [gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const;
  for (const [kind, source] of parts) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    res: at("res"), size: at("size"), ptr: at("ptr"), view: at("view"), pic: at("pic"),
    t: at("t"), radius: at("radius"), inner: at("inner"), milk: at("milk"), soft: at("soft"),
  };

  const texture = (img: HTMLImageElement) => {
    const key = img.currentSrc || img.src;
    let made = textures.get(key);
    if (made) {
      gl.bindTexture(gl.TEXTURE_2D, made);
      return;
    }
    made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    textures.set(key, made);
  };

  const radiusOf = (el: HTMLElement, w: number, h: number) =>
    Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);

  const draw = (pane: Pane) => {
    const { host, view, img, canvas } = pane;
    const w = host.offsetWidth;
    const h = host.offsetHeight;
    if (!w || !h || !img.complete || !img.naturalWidth) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    if (stage.width < pw) stage.width = pw;
    if (stage.height < ph) stage.height = ph;

    // Where the photograph is right now (it drifts and zooms), in the host's own untransformed pixels.
    const hr = host.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const scale = hr.width / w || 1;
    const iw = ir.width / scale;
    const ih = ir.height / scale;
    const cover = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
    const cw = img.naturalWidth * cover;
    const ch = img.naturalHeight * cover;

    texture(img);
    gl.viewport(0, 0, pw, ph);
    gl.uniform2f(u.res, pw, ph);
    gl.uniform2f(u.size, w, h);
    gl.uniform4f(u.view, view.offsetLeft, view.offsetTop, view.offsetWidth, view.offsetHeight);
    gl.uniform4f(u.pic, (ir.left - hr.left) / scale + (iw - cw) / 2, (ir.top - hr.top) / scale + (ih - ch) / 2, cw, ch);
    gl.uniform1f(u.radius, radiusOf(host, w, h));
    gl.uniform1f(u.inner, radiusOf(view, view.offsetWidth, view.offsetHeight));
    gl.uniform1f(u.milk, pane.milk);
    gl.uniform1f(u.soft, pane.soft ? 1 : 0);
    gl.uniform1f(u.t, performance.now() / 1000 + pane.phase);
    gl.uniform2f(u.ptr, pane.pointer[0], pane.pointer[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, pw, ph);
    ctx.drawImage(stage, 0, stage.height - ph, pw, ph, 0, 0, pw, ph);
  };

  // A lost context leaves the canvases empty; the plain frames underneath take over again.
  stage.addEventListener("webglcontextlost", () => {
    engine = null;
    textures.clear();
    panes.forEach((pane) => pane.canvas.getContext("2d")?.clearRect(0, 0, pane.canvas.width, pane.canvas.height));
  });

  return { gl, stage, draw };
}

function tick() {
  frame = 0;
  let any = false;
  panes.forEach((pane) => {
    if (!pane.visible || !engine) return;
    any = true;
    engine.draw(pane);
  });
  if (any) frame = requestAnimationFrame(tick);
}

const wake = () => {
  if (!frame) frame = requestAnimationFrame(tick);
};

/** Glazes the photograph inside `canvas`'s parent. Returns the clean-up. */
export function glaze(canvas: HTMLCanvasElement, milk: number, soft: boolean): () => void {
  const host = canvas.parentElement;
  const view = host?.querySelector<HTMLElement>("[data-glass-view]");
  const img = view?.querySelector("img");
  if (!host || !view || !img || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  // The sheen crosses neighbouring photographs one after another, not all at once.
  const pane: Pane = { host, view, img, canvas, milk, soft, phase: (count++ % 8) * 1.7, visible: false, pointer: [-9999, -9999] };

  const move = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const scale = r.width / host.offsetWidth || 1;
    pane.pointer = [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
  };
  const leave = () => {
    pane.pointer = [-9999, -9999];
  };
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerleave", leave);

  // Nothing is fetched or drawn until the photograph is close, and drawing stops once it has gone.
  const observer = new IntersectionObserver(
    ([entry]) => {
      pane.visible = entry.isIntersecting;
      if (!pane.visible) return;
      if (engine === undefined) engine = build();
      if (img.loading === "lazy") img.loading = "eager";
      panes.add(pane);
      wake();
    },
    { rootMargin: "25% 25%" },
  );
  observer.observe(host);

  return () => {
    observer.disconnect();
    panes.delete(pane);
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerleave", leave);
  };
}
