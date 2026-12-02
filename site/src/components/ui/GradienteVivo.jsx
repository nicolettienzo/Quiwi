import { useEffect, useRef } from "react";

/* Gradiente "vivo" em WebGL, inspirado nos fundos da Stripe.
   Renderiza em meia resolução (gradientes são suaves) e pausa fora da tela. */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

const FRAG = `
precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c0;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=vec2(uv.x*r.x/r.y,uv.y)*1.15;
  vec2 w=vec2(snoise(vec3(p*.8,t*.05)),snoise(vec3(p*.8+7.3,t*.05)));
  p+=w*.35;
  float n1=snoise(vec3(p*1.05,t*.07));
  float n2=snoise(vec3(p*1.6+4.,t*.09));
  float n3=snoise(vec3(p*.65-2.,t*.06));
  vec3 col=c0;
  col=mix(col,c1,smoothstep(-.35,.7,n1));
  col=mix(col,c2,smoothstep(-.05,.85,n2)*.75);
  col=mix(col,c3,smoothstep(.3,.95,n3)*.6);
  gl_FragColor=vec4(col,1.);
}`;

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function GradienteVivo({ cores, className = "", escala = 0.5, velocidade = 1 }) {
  const ref = useRef(null);
  const coresStr = cores.join(",");

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) {
      canvas.dataset.semWebgl = "";
      return;
    }
    const sh = (tipo, src) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.dataset.semWebgl = "";
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    coresStr.split(",").forEach((c, i) => gl.uniform3fv(gl.getUniformLocation(prog, `c${i}`), hexRgb(c)));

    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tempo = 40 + Math.random() * 40;
    let raf = 0;
    let visivel = false;
    let ultimo = 0;

    const desenhar = () => {
      gl.uniform2f(uR, canvas.width, canvas.height);
      gl.uniform1f(uT, tempo);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const redimensionar = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * escala));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * escala));
      gl.viewport(0, 0, canvas.width, canvas.height);
      desenhar();
    };
    const quadro = (agora) => {
      if (!visivel) return;
      tempo += ((agora - ultimo) / 1000) * velocidade;
      ultimo = agora;
      desenhar();
      raf = requestAnimationFrame(quadro);
    };

    const ro = new ResizeObserver(redimensionar);
    ro.observe(canvas);
    const io = new IntersectionObserver(
      ([e]) => {
        visivel = e.isIntersecting;
        cancelAnimationFrame(raf);
        if (visivel && !reduzir) {
          ultimo = performance.now();
          raf = requestAnimationFrame(quadro);
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas);
    redimensionar();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [coresStr, escala, velocidade]);

  return <canvas ref={ref} className={`gradiente-vivo ${className}`} aria-hidden="true" />;
}
