const D=`
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,G=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_charcoalRange;
uniform vec3 u_pointer;

float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 palette(float value, float charcoal) {
  vec3 c0 = mix(vec3(0.24, 0.035, 0.065), vec3(0.035, 0.028, 0.032), charcoal);
  vec3 c1 = mix(vec3(0.49, 0.065, 0.10), vec3(0.16, 0.13, 0.14), charcoal);
  vec3 c2 = mix(vec3(0.70, 0.12, 0.13), vec3(0.08, 0.072, 0.078), charcoal);
  vec3 c3 = mix(vec3(0.84, 0.25, 0.18), vec3(0.18, 0.14, 0.15), charcoal);
  float level = clamp(value, 0.0, 1.0) * 3.0;
  vec3 color = mix(c0, c1, smoothstep(0.0, 1.0, level));
  color = mix(color, c2, smoothstep(1.0, 2.0, level));
  return mix(color, c3, smoothstep(2.0, 3.0, level));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float charcoal = mix(u_charcoalRange.x, u_charcoalRange.y, smoothstep(0.32, 0.76, 1.0 - uv.y));
  vec2 field = mix(vec2(1.35, 0.36), vec2(1.26, 0.09), charcoal);
  float shorterSide = min(u_resolution.x, u_resolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / shorterSide;
  if (u_pointer.z > 0.001) {
    vec2 cursor = 0.5 * u_pointer.xy * u_resolution / shorterSide;
    vec2 delta = p - cursor;
    float distance = length(delta);
    float influence = (1.0 - smoothstep(0.0, 0.6, distance)) * u_pointer.z;
    float angle = influence * charcoal * 1.43;
    float c = cos(angle);
    float s = sin(angle);
    vec2 swirl = cursor + mat2(c, -s, s, c) * delta;
    p = mix(p - delta / max(distance, 0.0001) * influence * 0.055, swirl, charcoal);
  }
  p = mat2(0.9553, -0.2955, 0.2955, 0.9553) * p * field.x;
  vec2 q = p * 1.6;
  float amplitude = 0.25 + field.y * 0.85;
  for (float i = 1.0; i < 5.0; i += 1.0) {
    q.x += amplitude / i * cos(i * 2.4 * q.y + u_time * 0.8 + 1581.0);
    q.y += amplitude / i * cos(i * 1.7 * q.x + u_time * 0.6);
  }
  vec3 color = palette(0.5 + 0.5 * sin(q.x + q.y), charcoal);
  color *= 1.0 - 0.12 * smoothstep(0.35, 1.0, length(uv - 0.5) * 1.4142);
  color += (grainHash(gl_FragCoord.xy) - 0.5) * 0.012;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;function N(i=document.querySelector(".site-shader"),F="ruby"){if(!i)return()=>{};const e=i.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,stencil:!1,powerPreference:"low-power"});if(!e)return()=>{};const C=new AbortController,u={signal:C.signal},m=window.matchMedia("(prefers-reduced-motion: reduce)"),r={x:0,y:0,presence:0,targetX:0,targetY:0,targetPresence:0};let g=null,a=null,h=null,w,f=0,d=0,y=0,M=0,v=0,c=0,p=0,T=6,x=!1,s=!1,_=null;const q=F==="charcoal",k=e.getExtension("KHR_parallel_shader_compile");function I(t,n){const o=e.createShader(t);return e.shaderSource(o,n),e.compileShader(o),o}function A(){cancelAnimationFrame(c),c=0,h&&e.deleteBuffer(h),a&&e.deleteProgram(a),h=a=null,i.classList.remove("is-ready")}function L(){if(!s||document.hidden||!a)return;const t=i.getBoundingClientRect();if(f=t.width,d=t.height,y=t.left,M=t.top+window.scrollY,!f||!d||!a)return;const n=Math.min(window.devicePixelRatio||1,1,Math.sqrt(22e4/(f*d))),o=Math.max(1,Math.round(f*n)),l=Math.max(1,Math.round(d*n));i.width!==o&&(i.width=o),i.height!==l&&(i.height=l),e.viewport(0,0,i.width,i.height),s&&(E(),S())}function Y(t,n){if(x||e.isContextLost()){n.forEach(o=>e.deleteShader(o)),e.deleteProgram(t);return}try{if(!e.getProgramParameter(t,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(t));a=t,e.useProgram(a),h=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,h),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const o=e.getAttribLocation(a,"a_position");e.enableVertexAttribArray(o),e.vertexAttribPointer(o,2,e.FLOAT,!1,0,0),w={resolution:e.getUniformLocation(a,"u_resolution"),time:e.getUniformLocation(a,"u_time"),pointer:e.getUniformLocation(a,"u_pointer")},e.uniform2f(e.getUniformLocation(a,"u_charcoalRange"),q?1:0,q||F==="ruby-to-charcoal"?1:0),L(),i.classList.add("is-ready")}catch(o){A(),console.warn("Silk background initialization failed",o.message)}finally{n.forEach(o=>e.deleteShader(o))}}function U(){cancelAnimationFrame(c),c=0;const t=[];let n=null;try{if(t.push(I(e.VERTEX_SHADER,D)),t.push(I(e.FRAGMENT_SHADER,G)),n=e.createProgram(),t.forEach(o=>e.attachShader(n,o)),e.linkProgram(n),k){const o=()=>{if(c=0,x||e.isContextLost()){t.forEach(l=>e.deleteShader(l)),e.deleteProgram(n);return}e.getProgramParameter(n,k.COMPLETION_STATUS_KHR)?(_=null,Y(n,t)):c=requestAnimationFrame(o)};_=o,c=requestAnimationFrame(o)}else Y(n,t)}catch(o){t.forEach(l=>e.deleteShader(l)),n&&e.deleteProgram(n),A(),console.warn("Silk background initialization failed",o.message)}}function E(){!a||e.isContextLost()||document.hidden||(e.uniform2f(w.resolution,i.width,i.height),e.uniform1f(w.time,T),e.uniform3f(w.pointer,r.x,r.y,m.matches?0:r.presence),e.drawArrays(e.TRIANGLES,0,3))}function X(t){if(v=0,x||document.hidden||!s||!a||e.isContextLost())return;if(g){const o=M-window.scrollY,{clientX:l,clientY:R}=g;r.targetX=(l-y)/f*2-1,r.targetY=1-(R-o)/d*2,r.targetPresence=l>=y&&l<=y+f&&R>=o&&R<=o+d?1:0,g=null}if(Math.abs(r.targetPresence-r.presence)>.01||r.targetPresence&&Math.abs(r.targetX-r.x)+Math.abs(r.targetY-r.y)>.001||!p||t-p>=1e3/24-1){const o=p?Math.min((t-p)/1e3,.1):.041666666666666664;p=t;const l=1-Math.exp(-9*o);r.x+=(r.targetX-r.x)*l,r.y+=(r.targetY-r.y)*l,r.presence+=(r.targetPresence-r.presence)*l,m.matches||(T+=o*.18),E()}m.matches||S()}function S(){!v&&!x&&!document.hidden&&s&&a&&!e.isContextLost()&&(v=requestAnimationFrame(X))}function b(){cancelAnimationFrame(v),v=0,p=0}window.addEventListener("pointermove",t=>{!s||m.matches||t.pointerType==="touch"||!f||!d||(g=t)},{...u,passive:!0});function B(){g=null,r.targetPresence=0}document.documentElement.addEventListener("pointerleave",B,u),window.addEventListener("blur",B,u);function P(){!s||document.hidden?(cancelAnimationFrame(c),c=0,b()):_?c||(c=requestAnimationFrame(_)):a?L():e.isContextLost()||U()}document.addEventListener("visibilitychange",P,u),m.addEventListener("change",()=>{b(),s&&E(),m.matches||S()},u),i.addEventListener("webglcontextlost",t=>{t.preventDefault(),cancelAnimationFrame(c),_=null,b(),i.classList.remove("is-ready"),h=a=null},u),i.addEventListener("webglcontextrestored",P,u);const z=new ResizeObserver(L);z.observe(i);const H=new IntersectionObserver(([t])=>{s=t.isIntersecting,s||(r.targetPresence=r.presence=0),P()});return H.observe(i),()=>{x=!0,b(),C.abort(),z.disconnect(),H.disconnect(),A(),e.getExtension("WEBGL_lose_context")?.loseContext()}}export{N as initSilkBackground};
