const u=Object.freeze({simResolution:256,dyeResolution:512,velocityDissipation:.962,dyeDissipation:.97,pressureIterations:12,splatRadius:33e-5,splatForce:5900,revealSize:3.9,edgeSoftness:.5,edgeWidth:.01}),Fe=`#version 300 es
layout(location = 0) in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`,Ae=`#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
  fragColor = uDissipation * texture(uSource, coord);
}`,be=`#version 300 es
precision highp float;
uniform sampler2D uTarget;
uniform float uAspectRatio;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;
in vec2 vUv;
out vec4 fragColor;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspectRatio;
  vec3 splat = exp(-dot(p, p) / uRadius) * uColor;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`,we=`#version 300 es
precision highp float;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}`,Pe=`#version 300 es
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uDivergence, vUv).x;
  fragColor = vec4((L + R + B + T - C) * 0.25, 0.0, 0.0, 1.0);
}`,De=`#version 300 es
precision highp float;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity -= vec2(R - L, T - B) * 0.5;
  fragColor = vec4(velocity, 0.0, 1.0);
}`,Ue=`#version 300 es
precision highp float;
uniform sampler2D uDye;
uniform float uRevealSize;
uniform float uEdgeSoftness;
uniform float uEdgeWidth;
in vec2 vUv;
out vec4 fragColor;
void main() {
  float dye = texture(uDye, vUv).r;
  float mask = smoothstep(uEdgeSoftness, uEdgeSoftness + uEdgeWidth, dye * uRevealSize);
  fragColor = vec4(1.0, 1.0, 1.0, 1.0 - mask);
}`;function he(t,f,v){const x=t.createShader(f);return t.shaderSource(x,v),t.compileShader(x),x}function _e(t,f,v){const x=he(t,t.VERTEX_SHADER,f),s=v.map(([E,d])=>{const S=he(t,t.FRAGMENT_SHADER,E),o=t.createProgram();return t.attachShader(o,x),t.attachShader(o,S),t.linkProgram(o),t.deleteShader(S),{program:o,uniformNames:d}});return t.deleteShader(x),s}function Le(t,f){return f.map(({program:v,uniformNames:x})=>{if(!t.getProgramParameter(v,t.LINK_STATUS)){const E=t.getProgramInfoLog(v);for(const d of f)t.deleteProgram(d.program);throw new Error(`Fluid link error: ${E}`)}const s={};for(const E of x)s[E]=t.getUniformLocation(v,E);return{program:v,u:s}})}function ze(t,f=null){if(!t)return()=>{};const v=t.style.backgroundColor,x=t.classList.contains("is-fluid-ready"),s=window.matchMedia("(prefers-reduced-motion: reduce)"),E=new AbortController,d={signal:E.signal,passive:!0},S=t.closest(".brand-hero");if(!S)return()=>{};const o=document.createElement("canvas");o.className="mask-reveal-canvas hero-fluid-canvas",o.setAttribute("aria-hidden","true"),Object.assign(o.style,{position:"absolute",inset:"0",width:"100%",height:"100%",display:"none",pointerEvents:"none",zIndex:"1"}),t.append(o);let e=null,V=null,N=null,J=[],Q=[],m,T,z,P,D,F,l,A,g,G,B=0,U=0,R=!1,y=!1,_=!1,Y=!1,b=!1,H=null,W=!0,O=1,w=1,le=0,fe=0,X=.5,k=.5,Z=.5,ee=.5,M=!!f,ce=f?f.clientX:0,de=f?f.clientY:0,h=f?150:0;function re(){cancelAnimationFrame(B),B=0,cancelAnimationFrame(U),U=0}function L(r){Y!==r&&(Y=r,r?(t.style.backgroundColor=v,o.style.display="block",t.classList.add("is-fluid-ready")):(t.classList.remove("is-fluid-ready"),t.style.backgroundColor="#ffffff",o.style.display="none"))}function q(){re(),L(!1)}function K(){R||(y=!0,q())}function me(r,i,n,a){const c=e.createTexture();e.bindTexture(e.TEXTURE_2D,c),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,a),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,i,r,r,0,n,e.HALF_FLOAT,null);const I=e.createFramebuffer();if(e.bindFramebuffer(e.FRAMEBUFFER,I),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,c,0),!(e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE))return e.deleteFramebuffer(I),e.deleteTexture(c),null;const Re={fbo:I,tex:c,size:r};return Q.push(Re),Re}function te(r,i,n,a){return me(r,i,n,a)||me(r,e.RGBA16F,e.RGBA,a)}function ie(r,i,n,a){const c=te(r,i,n,a),I=te(r,i,n,a);if(!c||!I)throw new Error("Half-float FBO unsupported");return{read:c,write:I,swap(){[this.read,this.write]=[this.write,this.read]}}}function p(r,i){e.activeTexture(e.TEXTURE0+r),e.bindTexture(e.TEXTURE_2D,i)}function C(r){r?(e.bindFramebuffer(e.FRAMEBUFFER,r.fbo),e.viewport(0,0,r.size,r.size)):(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,o.width,o.height)),e.drawArrays(e.TRIANGLES,0,3)}function ve(r){e.bindFramebuffer(e.FRAMEBUFFER,r.fbo),e.viewport(0,0,r.size,r.size),e.clear(e.COLOR_BUFFER_BIT)}function j(){h=0,M=!1,e.clearColor(0,0,0,0);for(const r of[g.read,g.write,l.read,l.write,A.read,A.write])ve(r);e.bindFramebuffer(e.FRAMEBUFFER,null)}function $(){e.useProgram(F.program),p(0,g.read.tex),e.uniform1i(F.u.uDye,0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,o.width,o.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)}function oe(){const r=t.getBoundingClientRect();O=Math.max(1,r.width),w=Math.max(1,r.height),le=r.left,fe=r.top+window.scrollY;const i=Math.min(window.devicePixelRatio||1,1,Math.sqrt(1e6/(O*w))),n=Math.max(1,Math.round(O*i)),a=Math.max(1,Math.round(w*i));o.width!==n&&(o.width=n),o.height!==a&&(o.height=a)}function ne(){!b||document.hidden||!_||y||R||s.matches||(oe(),Y&&$())}function pe(r){if(!(!r||r.pointerType==="touch"||y||!b||document.hidden||s.matches)&&!(window.scrollY>w*.45)){if(r.target.closest?.(".hero-globe, a, button")){W=!0;return}ce=r.clientX,de=r.clientY,M=!0,h=150,_&&(Y||($(),L(!0)),ue())}}function Se(){if(e.bindVertexArray(V),M){const r=fe-window.scrollY;X=(ce-le)/O,k=1-(de-r)/w,W&&(Z=X,ee=k),W=!1;const i=Math.max(0,Math.min(1,-r/w)),n=1-i*i,a=X-Z,c=k-ee;n>.001&&(e.useProgram(T.program),e.uniform1f(T.u.uAspectRatio,O/w),e.uniform2f(T.u.uPoint,X,k),e.uniform1f(T.u.uRadius,u.splatRadius),p(0,l.read.tex),e.uniform1i(T.u.uTarget,0),e.uniform3f(T.u.uColor,a*u.splatForce*n,c*u.splatForce*n,0),C(l.write),l.swap(),p(0,g.read.tex),e.uniform1i(T.u.uTarget,0),e.uniform3f(T.u.uColor,n,n,n),C(g.write),g.swap()),Z=X,ee=k,M=!1}e.useProgram(m.program),e.uniform1f(m.u.uDt,1),p(0,l.read.tex),e.uniform1i(m.u.uVelocity,0),e.uniform1i(m.u.uSource,0),e.uniform2f(m.u.uTexelSize,1/u.simResolution,1/u.simResolution),e.uniform1f(m.u.uDissipation,u.velocityDissipation),C(l.write),l.swap(),p(0,l.read.tex),p(1,g.read.tex),e.uniform1i(m.u.uVelocity,0),e.uniform1i(m.u.uSource,1),e.uniform2f(m.u.uTexelSize,1/u.dyeResolution,1/u.dyeResolution),e.uniform1f(m.u.uDissipation,u.dyeDissipation),C(g.write),g.swap(),e.useProgram(z.program),p(0,l.read.tex),e.uniform1i(z.u.uVelocity,0),C(G),ve(A.read),e.useProgram(P.program),p(1,G.tex),e.uniform1i(P.u.uDivergence,1),e.uniform1i(P.u.uPressure,0);for(let r=0;r<u.pressureIterations;r++)p(0,A.read.tex),C(A.write),A.swap();e.useProgram(D.program),p(0,A.read.tex),p(1,l.read.tex),e.uniform1i(D.u.uPressure,0),e.uniform1i(D.u.uVelocity,1),C(l.write),l.swap(),$()}function xe(){if(B=0,!(R||y||!b||document.hidden||s.matches)){if(window.scrollY>w*.45){j(),L(!1);return}h>0&&(Se(),h--,h||(j(),L(!1))),h>0&&(B=requestAnimationFrame(xe))}}function ue(){!B&&_&&!R&&!y&&b&&!document.hidden&&!s.matches&&h>0&&(B=requestAnimationFrame(xe))}function Ee(r){if(R||y||!e||e.isContextLost()){for(const i of r)e?.deleteProgram(i.program);return}try{[m,T,z,P,D,F]=Le(e,r),J=[m,T,z,P,D,F];const i=1/u.simResolution;if(e.useProgram(z.program),e.uniform2f(z.u.uTexelSize,i,i),e.useProgram(P.program),e.uniform2f(P.u.uTexelSize,i,i),e.useProgram(D.program),e.uniform2f(D.u.uTexelSize,i,i),e.useProgram(F.program),e.uniform1f(F.u.uRevealSize,u.revealSize),e.uniform1f(F.u.uEdgeSoftness,u.edgeSoftness),e.uniform1f(F.u.uEdgeWidth,u.edgeWidth),l=ie(u.simResolution,e.RG16F,e.RG,e.LINEAR),A=ie(u.simResolution,e.R16F,e.RED,e.NEAREST),g=ie(u.dyeResolution,e.R16F,e.RED,e.LINEAR),G=te(u.simResolution,e.R16F,e.RED,e.NEAREST),!G)throw new Error("Divergence FBO unsupported");const n=h,a=M;if(oe(),j(),h=n,M=a,$(),_=!0,s.matches){q();return}h>0&&b&&!document.hidden?(L(!0),ue()):L(!1)}catch{K()}}function ye(){if(!(_||R||y||s.matches))try{if(e=o.getContext("webgl2",{alpha:!0,depth:!1,stencil:!1,antialias:!1,premultipliedAlpha:!1,preserveDrawingBuffer:!0,powerPreference:"high-performance"}),!e||!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float")){K();return}e.disable(e.DEPTH_TEST),e.disable(e.BLEND),V=e.createVertexArray(),e.bindVertexArray(V),N=e.createBuffer(),e.bindBuffer(e.ARRAY_BUFFER,N),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);const r=_e(e,Fe,[[Ae,["uVelocity","uSource","uTexelSize","uDt","uDissipation"]],[be,["uTarget","uAspectRatio","uPoint","uColor","uRadius"]],[we,["uVelocity","uTexelSize"]],[Pe,["uPressure","uDivergence","uTexelSize"]],[De,["uPressure","uVelocity","uTexelSize"]],[Ue,["uDye","uRevealSize","uEdgeSoftness","uEdgeWidth"]]]),i=e.getExtension("KHR_parallel_shader_compile");if(i){const n=()=>{if(U=0,R||y||!e||e.isContextLost()){for(const c of r)e?.deleteProgram(c.program);return}r.every(c=>e.getProgramParameter(c.program,i.COMPLETION_STATUS_KHR))?(H=null,Ee(r)):U=requestAnimationFrame(n)};H=n,U=requestAnimationFrame(n)}else Ee(r)}catch{K()}}const ae=()=>{W=!0},Te=new ResizeObserver(ne);Te.observe(t);function se(){if(!b||document.hidden||s.matches){re();return}H?U||(U=requestAnimationFrame(H)):_?(ne(),ue()):ye()}const ge=new IntersectionObserver(r=>{b=r.some(i=>i.isIntersecting),se()});return ge.observe(t),S.addEventListener("pointermove",pe,d),S.addEventListener("pointerdown",pe,d),S.addEventListener("pointerup",ae,d),S.addEventListener("pointercancel",ae,d),S.addEventListener("pointerleave",ae,d),window.addEventListener("resize",ne,d),document.addEventListener("visibilitychange",se,d),o.addEventListener("webglcontextlost",r=>{r.preventDefault(),K()},{signal:E.signal}),s.addEventListener("change",()=>{if(s.matches){q();return}if(!_||!b||document.hidden){se();return}y||R||(oe(),j(),L(!1))},d),s.matches&&q(),function(){if(!R){if(R=!0,re(),E.abort(),Te.disconnect(),ge.disconnect(),e){for(const i of Q)e.deleteFramebuffer(i.fbo),e.deleteTexture(i.tex);for(const i of J)e.deleteProgram(i.program);N&&e.deleteBuffer(N),V&&e.deleteVertexArray(V),e.getExtension("WEBGL_lose_context")?.loseContext()}Q=[],J=[],o.remove(),t.style.backgroundColor=v,t.classList.toggle("is-fluid-ready",x)}}}export{ze as initHeroFluid};
