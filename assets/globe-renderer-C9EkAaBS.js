const f=Math.PI/180,Q=[116.4,39.9],et=[.75,.9,1.1,1.35,1.6],ut=826428487;function rt(e,g){const o=e*f,c=g*f,t=Math.cos(c);return[t*Math.cos(o),t*Math.sin(o),Math.sin(c)]}let J=null;function at(e){if(!J){const g=e||new URL("/committee/globe-mask.bin",self.location?.href||"http://localhost/").href;J=fetch(g).then(o=>{if(!o.ok)throw new Error(`Globe mask HTTP ${o.status}`);return o.arrayBuffer()}).then(o=>{const c=new Uint32Array(o,0,2);if(c[0]!==ut)throw new Error("Invalid globe mask header");const t=c[1],a=new Uint32Array(o,8,t*4),i=new Map;for(let h=0;h<t;h++){const y=a[h*4+0],A=a[h*4+1],x=a[h*4+2],P=a[h*4+3];i.set(y,{tileCount:A,bits:new Uint8Array(o,x,P)})}return i}).catch(o=>{throw J=null,o})}return J}function it(e,g){const{tileCount:o,bits:c}=g,t=Math.round(180/e),a=new Float32Array(o*6);let i=0,h=0;for(let y=0;y<t;y++){const A=-90+(y+.5)*e;if(Math.abs(A)>88.5)continue;const x=A*f,P=Math.cos(x),T=Math.sin(x),U=Math.max(8,Math.round(360*P/e)),v=360/U*f,l=Math.abs(A)>70,b=l?.52*.66:.52,S=l?Math.min(.8,.52*1.18):.52,w=l?.68*.66:.68,K=l?Math.min(.8,.68*1.18):.68,z=.5*e*b*f,D=.5*v*S*P,E=.5*e*w*f,L=.5*v*K*P,s=(-180+180/U)*f;let d=Math.cos(s),R=Math.sin(s);const C=Math.cos(v),V=Math.sin(v);for(let N=0;N<U;N++){const B=c[h>>3]>>(h&7)&1;a[i++]=P*d,a[i++]=P*R,a[i++]=T,a[i++]=B?L:D,a[i++]=B?E:z,a[i++]=B;const k=d*C-R*V;R=R*C+d*V,d=k,h++}}return{data:a,count:h}}function ot(e,g,o){const c=e.createProgram();for(const[t,a]of[[e.VERTEX_SHADER,g],[e.FRAGMENT_SHADER,o]]){const i=e.createShader(t);if(e.shaderSource(i,a),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)){const h=e.getShaderInfoLog(i);throw e.deleteShader(i),e.deleteProgram(c),new Error(`Globe shader compile error: ${h}`)}e.attachShader(c,i),e.deleteShader(i)}if(e.linkProgram(c),!e.getProgramParameter(c,e.LINK_STATUS)){const t=e.getProgramInfoLog(c);throw e.deleteProgram(c),new Error(`Globe program link error: ${t}`)}return c}const nt=`
  vec3 toView(vec3 p) {
    float fwd = p.x * uRot.y - p.y * uRot.x;
    float depth = fwd * uRot.w - p.z * uRot.z;
    float r1 = p.x * uRot.x + p.y * uRot.y;
    float u1 = fwd * uRot.z + p.z * uRot.w;
    vec2 xy = vec2(r1 * uRoll.y + u1 * uRoll.x, -r1 * uRoll.x + u1 * uRoll.y);
    return vec3(xy, depth);
  }
`;async function ft(e,g){const o=e.getContext("2d");if(!o)throw new Error("Globe canvas unavailable");const c=await at(g),t=c.get(160)||[...c.values()].pop(),{data:a,count:i}=it(1.6,t),h=rt(Q[0],Q[1]);function y({width:A,height:x,radius:P,yaw:T,pitch:U,roll:v,dpr:l}){if(!A||!x)return;const b=Math.round(A*l),S=Math.round(x*l);(e.width!==b||e.height!==S)&&(e.width=b,e.height=S),o.setTransform(l,0,0,l,0,0),o.clearRect(0,0,A,x);const w=A*.64,K=x*.54,z=Math.sin(T*f),D=Math.cos(T*f),E=Math.sin(U*f),L=Math.cos(U*f),s=Math.sin(v*f),d=Math.cos(v*f);function R(_,n,r){const u=_*D-n*z,m=u*L-r*E,G=_*z+n*D,p=u*E+r*L;return[w+P*(G*d+p*s),K-P*(-G*s+p*d),m]}o.beginPath(),o.arc(w,K,P,0,Math.PI*2),o.lineWidth=1,o.strokeStyle="rgba(138, 107, 115, 0.22)",o.stroke();const C=new Path2D,V=new Path2D;for(let _=0;_<i;_++){const n=_*6,r=a[n],u=a[n+1],m=a[n+2];if((r*D-u*z)*L-m*E<=.02)continue;const p=a[n+3],F=a[n+4],M=Math.hypot(r,u)||1e-5,I=-u/M*p,H=r/M*p,Y=-m*r/M*F,W=-m*u/M*F,$=M*F,O=a[n+5]>=.5?V:C,[Z,j]=R(r-I-Y,u-H-W,m-$),[X,tt]=R(r+I-Y,u+H-W,m-$),[q,ct]=R(r+I+Y,u+H+W,m+$),[st,lt]=R(r-I+Y,u-H+W,m+$);O.moveTo(Z,j),O.lineTo(X,tt),O.lineTo(q,ct),O.lineTo(st,lt),O.closePath()}o.fillStyle="rgba(219, 211, 214, 0.9)",o.fill(C),o.fillStyle="rgba(124, 93, 100, 0.96)",o.fill(V);const[N,B,k]=R(h[0],h[1],h[2]);k>.02&&(o.beginPath(),o.arc(N,B,3,0,Math.PI*2),o.fillStyle="#b31928",o.fill(),o.beginPath(),o.arc(N,B,8,0,Math.PI*2),o.lineWidth=1,o.strokeStyle="rgba(179, 25, 40, 0.7)",o.stroke())}return y.dispose=()=>{},y}async function ht(e,g){const o={alpha:!0,antialias:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,desynchronized:!0};let c=!0,t=e.getContext("webgl2",o),a=null;if(t||(c=!1,t=e.getContext("webgl",o),a=t?t.getExtension("ANGLE_instanced_arrays"):null),!t||!c&&!a)return ft(e,g);let i=!1;const h=n=>{n.preventDefault(),i=!0},y=()=>{i=!1};e.addEventListener("webglcontextlost",h),e.addEventListener("webglcontextrestored",y);const A=await at(g);if(i)return()=>{};const x=t.getParameter(t.ALIASED_POINT_SIZE_RANGE),P=Array.isArray(x)||ArrayBuffer.isView(x)?Math.max(1,x[1]||64):64,T=c?(n,r)=>t.vertexAttribDivisor(n,r):(n,r)=>a.vertexAttribDivisorANGLE(n,r),U=c?(n,r,u,m)=>t.drawArraysInstanced(n,r,u,m):(n,r,u,m)=>a.drawArraysInstancedANGLE(n,r,u,m),v=ot(t,`
    attribute vec2 aPos;
    uniform vec2 uCenter;
    uniform vec2 uScale;
    varying vec2 vLocal;
    void main() {
      vLocal = aPos * 1.03;
      gl_Position = vec4(uCenter + uScale * vLocal, 0.0, 1.0);
    }`,`
    precision highp float;
    uniform float uPx;
    varying vec2 vLocal;
    void main() {
      float d = length(vLocal);
      if (d > 1.02 || d < 0.98) discard;
      float a = 0.22 * (1.0 - smoothstep(0.0, 1.5 * uPx, abs(d - 1.0)));
      if (a <= 0.001) discard;
      vec3 col = vec3(0.54, 0.42, 0.45);
      gl_FragColor = vec4(col * a, a);
    }`),l=ot(t,`
    attribute vec2 aCorner;
    attribute vec3 aCenter;
    attribute vec3 aGeom;
    uniform vec4 uRot;
    uniform vec2 uRoll;
    uniform vec2 uCenter;
    uniform vec2 uScale;
    uniform vec3 uHub;
    uniform float uHubCos;
    varying vec3 vColor;
    varying float vAlpha;
    ${nt}
    void main() {
      vec3 c = toView(aCenter);
      if (c.z <= 0.0 || dot(aCenter, uHub) > uHubCos) {
        vAlpha = 0.0;
        vColor = vec3(0.0);
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
      }
      float rxy = max(1e-5, length(aCenter.xy));
      vec3 east = vec3(-aCenter.y / rxy, aCenter.x / rxy, 0.0);
      vec3 north = vec3(-aCenter.z * aCenter.x / rxy, -aCenter.z * aCenter.y / rxy, rxy);
      vec3 pos = aCenter + east * (aCorner.x * aGeom.x) + north * (aCorner.y * aGeom.y);
      vec3 v = toView(pos);
      vec3 L = vec3(0.5533986, 0.4527807, 0.7043255);
      float lam = clamp(dot(c, L), 0.0, 1.0);
      float tone = 0.58 + 0.42 * pow(lam, 0.85);
      float limb = smoothstep(0.0, 0.20, c.z);
      float landMix = aGeom.z;
      vColor = mix(
        vec3(0.8588235, 0.8274510, 0.8392157),
        vec3(0.4862745, 0.3647059, 0.3921569),
        landMix
      );
      vAlpha = mix(0.88, 0.96, landMix) * tone * limb;
      gl_Position = vec4(uCenter + uScale * v.xy, 0.0, 1.0);
    }`,`
    precision mediump float;
    varying vec3 vColor;
    varying float vAlpha;
    void main() {
      if (vAlpha <= 0.001) discard;
      gl_FragColor = vec4(vColor * vAlpha, vAlpha);
    }`),b=ot(t,`
    attribute vec3 aP;
    uniform vec4 uRot;
    uniform vec2 uRoll;
    uniform vec2 uCenter;
    uniform vec2 uScale;
    uniform float uDpr;
    uniform float uMaxPointSize;
    varying float vVis;
    ${nt}
    void main() {
      vec3 c = toView(aP);
      vVis = smoothstep(0.02, 0.12, c.z);
      gl_PointSize = min(uMaxPointSize, 18.0 * uDpr);
      if (vVis <= 0.001) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
      }
      gl_Position = vec4(uCenter + uScale * c.xy, 0.0, 1.0);
    }`,`
    precision highp float;
    varying float vVis;
    void main() {
      if (vVis <= 0.001) discard;
      float r = length(gl_PointCoord * 2.0 - 1.0);
      if (r > 1.0) discard;
      float core = 1.0 - smoothstep(0.30, 0.36, r);
      float ring = smoothstep(0.80, 0.85, r) * (1.0 - smoothstep(0.92, 0.97, r)) * 0.7;
      float a = max(core, ring) * vVis;
      if (a <= 0.001) discard;
      vec3 col = vec3(0.7019608, 0.0980392, 0.1568627);
      gl_FragColor = vec4(col * a, a);
    }`),S=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,S),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);const w=rt(Q[0],Q[1]),K=w[0],z=w[1],D=w[2],E=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,E),t.bufferData(t.ARRAY_BUFFER,new Float32Array(w),t.STATIC_DRAW);const L={aPos:t.getAttribLocation(v,"aPos"),uCenter:t.getUniformLocation(v,"uCenter"),uScale:t.getUniformLocation(v,"uScale"),uPx:t.getUniformLocation(v,"uPx")},s={aCorner:t.getAttribLocation(l,"aCorner"),aCenter:t.getAttribLocation(l,"aCenter"),aGeom:t.getAttribLocation(l,"aGeom"),uRot:t.getUniformLocation(l,"uRot"),uRoll:t.getUniformLocation(l,"uRoll"),uCenter:t.getUniformLocation(l,"uCenter"),uScale:t.getUniformLocation(l,"uScale"),uHub:t.getUniformLocation(l,"uHub"),uHubCos:t.getUniformLocation(l,"uHubCos")},d={aP:t.getAttribLocation(b,"aP"),uRot:t.getUniformLocation(b,"uRot"),uRoll:t.getUniformLocation(b,"uRoll"),uCenter:t.getUniformLocation(b,"uCenter"),uScale:t.getUniformLocation(b,"uScale"),uDpr:t.getUniformLocation(b,"uDpr"),uMaxPointSize:t.getUniformLocation(b,"uMaxPointSize")},R=Math.cos(1.5*f),C=new Map;function V(n){for(let r=0;r<et.length;r++)if(n*et[r]*f>=5.5)return et[r];return 1.6}function N(n){let r=C.get(n);if(!r){const u=Math.round(n*100),m=A.get(u)||[...A.values()][0],{data:G,count:p}=it(n,m),F=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,F),t.bufferData(t.ARRAY_BUFFER,G,t.STATIC_DRAW),r={buf:F,count:p},C.set(n,r)}return r}const B=Math.max(L.aPos,s.aCorner,s.aCenter,s.aGeom,d.aP)+1;function k(){for(let n=0;n<B;n++)t.disableVertexAttribArray(n),T(n,0)}t.clearColor(0,0,0,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);function _({width:n,height:r,dpr:u,radius:m,yaw:G,pitch:p,roll:F}){if(i||!n||!r)return;const M=Math.round(n*u),I=Math.round(r*u);(e.width!==M||e.height!==I)&&(e.width=M,e.height=I),t.viewport(0,0,M,I),t.clear(t.COLOR_BUFFER_BIT);const H=Math.sin(G*f),Y=Math.cos(G*f),W=Math.sin(p*f),$=Math.cos(p*f),O=Math.sin(F*f),Z=Math.cos(F*f),j=2*m/n,X=2*m/r,tt=2/Math.max(1,M)/Math.max(1e-6,j);k(),t.useProgram(v),t.bindBuffer(t.ARRAY_BUFFER,S),t.enableVertexAttribArray(L.aPos),t.vertexAttribPointer(L.aPos,2,t.FLOAT,!1,0,0),t.uniform2f(L.uCenter,.28,-.08),t.uniform2f(L.uScale,j,X),t.uniform1f(L.uPx,tt),t.drawArrays(t.TRIANGLE_STRIP,0,4);const q=N(V(m));k(),t.useProgram(l),t.bindBuffer(t.ARRAY_BUFFER,S),t.enableVertexAttribArray(s.aCorner),t.vertexAttribPointer(s.aCorner,2,t.FLOAT,!1,0,0),t.bindBuffer(t.ARRAY_BUFFER,q.buf),t.enableVertexAttribArray(s.aCenter),t.vertexAttribPointer(s.aCenter,3,t.FLOAT,!1,24,0),T(s.aCenter,1),t.enableVertexAttribArray(s.aGeom),t.vertexAttribPointer(s.aGeom,3,t.FLOAT,!1,24,12),T(s.aGeom,1),t.uniform4f(s.uRot,H,Y,W,$),t.uniform2f(s.uRoll,O,Z),t.uniform2f(s.uCenter,.28,-.08),t.uniform2f(s.uScale,j,X),t.uniform3f(s.uHub,K,z,D),t.uniform1f(s.uHubCos,R),U(t.TRIANGLE_STRIP,0,4,q.count),k(),t.useProgram(b),t.bindBuffer(t.ARRAY_BUFFER,E),t.enableVertexAttribArray(d.aP),t.vertexAttribPointer(d.aP,3,t.FLOAT,!1,0,0),t.uniform4f(d.uRot,H,Y,W,$),t.uniform2f(d.uRoll,O,Z),t.uniform2f(d.uCenter,.28,-.08),t.uniform2f(d.uScale,j,X),t.uniform1f(d.uDpr,u),t.uniform1f(d.uMaxPointSize,P),t.drawArrays(t.POINTS,0,1)}return _.dispose=()=>{e.removeEventListener("webglcontextlost",h),e.removeEventListener("webglcontextrestored",y),t.deleteBuffer(S),t.deleteBuffer(E);for(const n of C.values())t.deleteBuffer(n.buf);C.clear(),t.deleteProgram(v),t.deleteProgram(l),t.deleteProgram(b),t.getExtension("WEBGL_lose_context")?.loseContext()},_}export{Q as GLOBE_HUB,ht as createWebGLGlobePainter,at as loadGlobeMask};
