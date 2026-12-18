attribute vec3 tone, param, anchor;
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
  if(motion==2.) {
    p.x+=.052*max(p.y,.1)*sin(.63*time+1.3*p.z);
    p.z+=.029*cos(.9*time+p.x);
  }
  if(motion==3.) {
    float seed=floor(float(gl_VertexID)/49.);
    float age=mod(seed*3.87+time*(.18+.085*fract(seed*.428)),5.3);
    float a=seed*7.1+age*3.2;
    mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
    p-=anchor;
    p.xy=rot*p.xy;
    n.xy=rot*n.xy;
    p.yz=rot*p.yz;
    n.yz=rot*n.yz;
    p+=vec3(anchor.x+sin(age*1.7+seed)*.29,5.3-age,anchor.z+cos(age*1.2+seed)*.27);
  }
  vec4 wp=modelMatrix*vec4(p,1.);
  pos=wp.xyz;
  norm=mat3(modelMatrix)*n;
  tint=tone;
  st=param;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
