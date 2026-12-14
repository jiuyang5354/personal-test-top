const f=Math.PI/180,et=[116.4,39.9],nt=[.75,.9,1.1,1.35,1.6],ht=826428487;function it(e,v){const o=e*f,s=v*f,t=Math.cos(s);return[t*Math.cos(o),t*Math.sin(o),Math.sin(s)]}let tt=null;function st(e){if(!tt){const v=e||new URL("/committee/globe-mask.bin",self.location?.href||"http://localhost/").href;tt=fetch(v).then(o=>{if(!o.ok)throw new Error(`Globe mask HTTP ${o.status}`);return o.arrayBuffer()}).then(o=>{const s=new Uint32Array(o,0,2);if(s[0]!==ht)throw new Error("Invalid globe mask header");const t=s[1],a=new Uint32Array(o,8,t*4),i=new Map;for(let h=0;h<t;h++){const y=a[h*4+0],x=a[h*4+1],g=a[h*4+2],P=a[h*4+3];i.set(y,{tileCount:x,bits:new Uint8Array(o,g,P)})}return i}).catch(o=>{throw tt=null,o})}return tt}function ct(e,v){const{tileCount:o,bits:s}=v,t=Math.round(180/e),a=new Float32Array(o*6);let i=0,h=0;for(let y=0;y<t;y++){const x=-90+(y+.5)*e;if(Math.abs(x)>88.5)continue;const g=x*f,P=Math.cos(g),U=Math.sin(g),T=Math.max(8,Math.round(360*P/e)),b=360/T*f,l=Math.abs(x)>70,A=l?.52*.66:.52,S=l?Math.min(.8,.52*1.18):.52,w=l?.68*.66:.68,K=l?Math.min(.8,.68*1.18):.68,z=.5*e*A*f,D=.5*b*S*P,E=.5*e*w*f,L=.5*b*K*P,c=(-180+180/T)*f;let d=Math.cos(c),R=Math.sin(c);const p=Math.cos(b),V=Math.sin(b);for(let k=0;k<T;k++){const B=s[h>>3]>>(h&7)&1;a[i++]=P*d,a[i++]=P*R,a[i++]=U,a[i++]=B?L:D,a[i++]=B?E:z,a[i++]=B;const N=d*p-R*V;R=R*p+d*V,d=N,h++}}return{data:a,count:h}}function rt(e,v,o){const s=e.createProgram();for(const[t,a]of[[e.VERTEX_SHADER,v],[e.FRAGMENT_SHADER,o]]){const i=e.createShader(t);if(e.shaderSource(i,a),e.compileShader(i),!e.getShaderParameter(i,e.COMPILE_STATUS)){const h=e.getShaderInfoLog(i);throw e.deleteShader(i),e.deleteProgram(s),new Error(`Globe shader compile error: ${h}`)}e.attachShader(s,i),e.deleteShader(i)}if(e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS)){const t=e.getProgramInfoLog(s);throw e.deleteProgram(s),new Error(`Globe program link error: ${t}`)}return s}const at=`
  vec3 toView(vec3 p) {
    float fwd = p.x * uRot.y - p.y * uRot.x;
    float depth = fwd * uRot.w - p.z * uRot.z;
    float r1 = p.x * uRot.x + p.y * uRot.y;
    float u1 = fwd * uRot.z + p.z * uRot.w;
    vec2 xy = vec2(r1 * uRoll.y + u1 * uRoll.x, -r1 * uRoll.x + u1 * uRoll.y);
    return vec3(xy, depth);
  }
`;async function mt(e,v){const o=e.getContext("2d");if(!o)throw new Error("Globe canvas unavailable");const s=await st(v),t=s.get(160)||[...s.values()].pop(),{data:a,count:i}=ct(1.6,t),h=it(et[0],et[1]);function y({width:x,height:g,radius:P,yaw:U,pitch:T,roll:b,dpr:l}){if(!x||!g)return;const A=Math.round(x*l),S=Math.round(g*l);(e.width!==A||e.height!==S)&&(e.width=A,e.height=S),o.setTransform(l,0,0,l,0,0),o.clearRect(0,0,x,g);const w=x*.64,K=g*.54,z=Math.sin(U*f),D=Math.cos(U*f),E=Math.sin(T*f),L=Math.cos(T*f),c=Math.sin(b*f),d=Math.cos(b*f);function R(_,n,r){const u=_*D-n*z,m=u*L-r*E,G=_*z+n*D,C=u*E+r*L;return[w+P*(G*d+C*c),K-P*(-G*c+C*d),m]}o.beginPath(),o.arc(w,K,P,0,Math.PI*2),o.lineWidth=1,o.strokeStyle="rgba(138, 107, 115, 0.22)",o.stroke();const p=new Path2D,V=new Path2D;for(let _=0;_<i;_++){const n=_*6,r=a[n],u=a[n+1],m=a[n+2];if((r*D-u*z)*L-m*E<=.02)continue;const C=a[n+3],F=a[n+4],M=Math.hypot(r,u)||1e-5,I=-u/M*C,H=r/M*C,Y=-m*r/M*F,W=-m*u/M*F,$=M*F,O=a[n+5]>=.5?V:p,[J,j]=R(r-I-Y,u-H-W,m-$),[q,ot]=R(r+I-Y,u+H-W,m-$),[Q,lt]=R(r+I+Y,u+H+W,m+$),[ut,ft]=R(r-I+Y,u-H+W,m+$);O.moveTo(J,j),O.lineTo(q,ot),O.lineTo(Q,lt),O.lineTo(ut,ft),O.closePath()}o.fillStyle="rgba(219, 211, 214, 0.9)",o.fill(p),o.fillStyle="rgba(124, 93, 100, 0.96)",o.fill(V);const[k,B,N]=R(h[0],h[1],h[2]);N>.02&&(o.beginPath(),o.arc(k,B,3,0,Math.PI*2),o.fillStyle="#b31928",o.fill(),o.beginPath(),o.arc(k,B,8,0,Math.PI*2),o.lineWidth=1,o.strokeStyle="rgba(179, 25, 40, 0.7)",o.stroke())}return y.dispose=()=>{},y}async function dt(e,v){const o={alpha:!0,antialias:!0,premultipliedAlpha:!0,depth:!1,stencil:!1,desynchronized:!0};let s=!0,t=e.getContext("webgl2",o),a=null;if(t||(s=!1,t=e.getContext("webgl",o),a=t?t.getExtension("ANGLE_instanced_arrays"):null),!t||!s&&!a)return mt(e,v);let i=!1;const h=n=>{n.preventDefault(),i=!0},y=()=>{i=!1};e.addEventListener("webglcontextlost",h),e.addEventListener("webglcontextrestored",y);const x=await st(v);if(i)return()=>{};const g=t.getParameter(t.ALIASED_POINT_SIZE_RANGE),P=Array.isArray(g)||ArrayBuffer.isView(g)?Math.max(1,g[1]||64):64,U=s?(n,r)=>t.vertexAttribDivisor(n,r):(n,r)=>a.vertexAttribDivisorANGLE(n,r),T=s?(n,r,u,m)=>t.drawArraysInstanced(n,r,u,m):(n,r,u,m)=>a.drawArraysInstancedANGLE(n,r,u,m),b=rt(t,`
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
    }`),l=rt(t,`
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
    ${at}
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
    }`),A=rt(t,`
    attribute vec3 aP;
    uniform vec4 uRot;
    uniform vec2 uRoll;
    uniform vec2 uCenter;
    uniform vec2 uScale;
    uniform float uDpr;
    uniform float uMaxPointSize;
    varying float vVis;
    ${at}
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
    }`),S=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,S),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW);const w=it(et[0],et[1]),K=w[0],z=w[1],D=w[2],E=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,E),t.bufferData(t.ARRAY_BUFFER,new Float32Array(w),t.STATIC_DRAW);const L={aPos:t.getAttribLocation(b,"aPos"),uCenter:t.getUniformLocation(b,"uCenter"),uScale:t.getUniformLocation(b,"uScale"),uPx:t.getUniformLocation(b,"uPx")},c={aCorner:t.getAttribLocation(l,"aCorner"),aCenter:t.getAttribLocation(l,"aCenter"),aGeom:t.getAttribLocation(l,"aGeom"),uRot:t.getUniformLocation(l,"uRot"),uRoll:t.getUniformLocation(l,"uRoll"),uCenter:t.getUniformLocation(l,"uCenter"),uScale:t.getUniformLocation(l,"uScale"),uHub:t.getUniformLocation(l,"uHub"),uHubCos:t.getUniformLocation(l,"uHubCos")},d={aP:t.getAttribLocation(A,"aP"),uRot:t.getUniformLocation(A,"uRot"),uRoll:t.getUniformLocation(A,"uRoll"),uCenter:t.getUniformLocation(A,"uCenter"),uScale:t.getUniformLocation(A,"uScale"),uDpr:t.getUniformLocation(A,"uDpr"),uMaxPointSize:t.getUniformLocation(A,"uMaxPointSize")},R=Math.cos(1.5*f),p=new Map;function V(n){for(let r=0;r<nt.length;r++)if(n*nt[r]*f>=5.5)return nt[r];return 1.6}function k(n){let r=p.get(n);if(!r){const u=Math.round(n*100),m=x.get(u)||[...x.values()][0],{data:G,count:C}=ct(n,m),F=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,F),t.bufferData(t.ARRAY_BUFFER,G,t.STATIC_DRAW),r={buf:F,count:C},p.set(n,r)}return r}const B=Math.max(L.aPos,c.aCorner,c.aCenter,c.aGeom,d.aP)+1;function N(){for(let n=0;n<B;n++)t.disableVertexAttribArray(n),U(n,0)}t.clearColor(0,0,0,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA);function _({width:n,height:r,dpr:u,radius:m,yaw:G,pitch:C,roll:F}){if(i||!n||!r)return;const M=Math.round(n*u),I=Math.round(r*u);(e.width!==M||e.height!==I)&&(e.width=M,e.height=I),t.viewport(0,0,M,I),t.clear(t.COLOR_BUFFER_BIT);const H=Math.sin(G*f),Y=Math.cos(G*f),W=Math.sin(C*f),$=Math.cos(C*f),O=Math.sin(F*f),J=Math.cos(F*f),j=2*m/n,q=2*m/r,ot=2/Math.max(1,M)/Math.max(1e-6,j);N(),t.useProgram(b),t.bindBuffer(t.ARRAY_BUFFER,S),t.enableVertexAttribArray(L.aPos),t.vertexAttribPointer(L.aPos,2,t.FLOAT,!1,0,0),t.uniform2f(L.uCenter,.28,-.08),t.uniform2f(L.uScale,j,q),t.uniform1f(L.uPx,ot),t.drawArrays(t.TRIANGLE_STRIP,0,4);const Q=k(V(m));N(),t.useProgram(l),t.bindBuffer(t.ARRAY_BUFFER,S),t.enableVertexAttribArray(c.aCorner),t.vertexAttribPointer(c.aCorner,2,t.FLOAT,!1,0,0),t.bindBuffer(t.ARRAY_BUFFER,Q.buf),t.enableVertexAttribArray(c.aCenter),t.vertexAttribPointer(c.aCenter,3,t.FLOAT,!1,24,0),U(c.aCenter,1),t.enableVertexAttribArray(c.aGeom),t.vertexAttribPointer(c.aGeom,3,t.FLOAT,!1,24,12),U(c.aGeom,1),t.uniform4f(c.uRot,H,Y,W,$),t.uniform2f(c.uRoll,O,J),t.uniform2f(c.uCenter,.28,-.08),t.uniform2f(c.uScale,j,q),t.uniform3f(c.uHub,K,z,D),t.uniform1f(c.uHubCos,R),T(t.TRIANGLE_STRIP,0,4,Q.count),N(),t.useProgram(A),t.bindBuffer(t.ARRAY_BUFFER,E),t.enableVertexAttribArray(d.aP),t.vertexAttribPointer(d.aP,3,t.FLOAT,!1,0,0),t.uniform4f(d.uRot,H,Y,W,$),t.uniform2f(d.uRoll,O,J),t.uniform2f(d.uCenter,.28,-.08),t.uniform2f(d.uScale,j,q),t.uniform1f(d.uDpr,u),t.uniform1f(d.uMaxPointSize,P),t.drawArrays(t.POINTS,0,1)}return _.dispose=()=>{e.removeEventListener("webglcontextlost",h),e.removeEventListener("webglcontextrestored",y),t.deleteBuffer(S),t.deleteBuffer(E);for(const n of p.values())t.deleteBuffer(n.buf);p.clear(),t.deleteProgram(b),t.deleteProgram(l),t.deleteProgram(A),t.getExtension("WEBGL_lose_context")?.loseContext()},_}let X=null,Z=null;self.onmessage=({data:e})=>{if(e.surface){dt(e.surface,e.maskUrl).then(v=>{if(X=v,Z){const o=Z;Z=null,X(o),self.postMessage(null)}}).catch(()=>{self.postMessage({failed:!0})});return}if(e.pause){Z&&(Z=null,self.postMessage({skipped:!0}));return}if(e.dispose){X?.dispose?.(),X=null;return}if(!X){Z=e.state;return}X(e.state),self.postMessage(null)};
