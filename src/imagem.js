// Acabamento da imagem: sombra de contato, brilho das lâmpadas e serrilhado.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const vs = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COMUM = `varying vec2 vUv;uniform sampler2D tD;uniform float perto,longe;
  float zv(vec2 u){float d=textureLod(tD,u,0.).x;return perto*longe/(longe-d*(longe-perto));}`;
class Contato extends Pass { // mede o quanto cada ponto está "encostado" em outros, em meia resolução
  constructor(cam) {
    super(); this.cam = cam; this.alvo = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    this.u = { tD: { value: null }, perto: { value: .1 }, longe: { value: 900 }, tg: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() } };
    this.a = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: COMUM + `uniform vec2 tg,px;
      vec3 P(vec2 u){float z=zv(u);return vec3((u*2.-1.)*tg*z,-z);}
      void main(){vec3 p=P(vUv);float z=-p.z;if(z>45.){gl_FragColor=vec4(1.);return;}
        vec3 r=P(vUv+vec2(px.x,0.))-p,l=p-P(vUv-vec2(px.x,0.)),t=P(vUv+vec2(0.,px.y))-p,b=p-P(vUv-vec2(0.,px.y));
        vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
        float R=.42,s=0.,f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;vec2 e=min(R/(z*tg*2.),vec2(.12));
        for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=float(i)*2.4+f;vec3 v=P(vUv+vec2(cos(a),sin(a))*e*k)-p;float q=dot(v,v);s+=max(0.,dot(v,n)-.004-.0015*z)/(q+.006)*max(0.,1.-q/(R*R))*sqrt(q+.006);}
        float o=clamp(1.-s/14.*2.6,0.,1.);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(25.,45.,z))),1.);}` }));
    this.v = { ...this.u, tC: { value: null }, tA: { value: this.alvo.texture } };
    this.b = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.v, vertexShader: vs, depthTest: false, depthWrite: false, fragmentShader: COMUM + `uniform sampler2D tC,tA;uniform vec2 px;
      void main(){float z=zv(vUv),s=0.,w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 u=vUv+vec2(i,j)*px;float g=max(0.,1.-abs(zv(u)-z)/(.05+z*.02))+1e-4;s+=textureLod(tA,u,0.).r*g;w+=g;}
        float o=s/w;vec4 c=texture2D(tC,vUv);gl_FragColor=vec4(c.rgb*mix(vec3(.16,.11,.08),vec3(1.),o),1.);}` }));
  }
  setSize(w, h) { const a = Math.ceil(w / 2), b = Math.ceil(h / 2); this.alvo.setSize(a, b); this.u.px.value.set(1 / a, 1 / b); }
  render(R, sai, entra) {
    const c = this.cam, t = Math.tan(c.fov * Math.PI / 360); this.u.tD.value = entra.depthTexture; this.u.perto.value = c.near; this.u.longe.value = c.far; this.u.tg.value.set(t * c.aspect, t); this.v.tC.value = entra.texture;
    R.setRenderTarget(this.alvo); this.a.render(R); R.setRenderTarget(this.renderToScreen ? null : sai); this.b.render(R);
  }
}
export function montarImagem(R, cena, cam) {
  const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) }));
  comp.addPass(new RenderPass(cena, cam)); comp.addPass(new Contato(cam)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .5, 1.05)); comp.addPass(new OutputPass());
  return comp;
}
