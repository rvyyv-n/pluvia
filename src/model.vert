attribute vec3 tone, param;
varying vec3 pos, norm, tint, st, local;
uniform float time, motion, bend;

void main() {
  vec3 p=position, n=normal;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;
    n=mat3(instanceMatrix)*n;
  #endif
  local=p;
  if(motion==1.) {
    p.x+=.012*sin(time*1.35+p.x*3.)*max(p.y-.58,0.);
  }
  vec4 wp=modelMatrix*vec4(p,1.);
  pos=wp.xyz;
  norm=mat3(modelMatrix)*n;
  tint=tone;
  st=param;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
