attribute vec3 tone, param, anchor;
varying vec3 pos, norm, tint, st, local;
uniform float time, motion, bend, loss, dusk, night, wide;

void main() {
  vec3 p=position, n=normal;
  #ifdef USE_INSTANCING
    p=(instanceMatrix*vec4(p,1.)).xyz;
    n=mat3(instanceMatrix)*n;
  #endif
  local=motion==9.?position:p;
  if(motion==1.) {
    p.x+=.012*sin(time*1.35+p.x*3.)*max(p.y-.58,0.);
  }
  if(motion==2.) {
    p.x*=1.+wide*.72+night*.32;
    if(param.z==5.)p.y*=dusk;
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
  if(motion==4.) {
    float wave=sin(p.x*2.3-time*2.25)*.135;
    p.z+=wave*max(.25,p.x+.8);
    float a=(p.x+.22)*bend*1.19;
    mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.xy=turn*vec2(p.x*.6,p.y)+vec2(p.x*.4,0.);
    n.xy=turn*n.xy;
  }
  if(motion==5.) {
    float beat=pow(.5+.5*sin(time*4.2),6.);
    p.xz*=1.+.022*beat;
    p.x+=clamp(p.x*3.4,-1.,1.)*bend*bend*.49*smoothstep(-1.,.7,p.y);
  }
  if(motion==6. && abs(p.x)>.068){
    float flutter=sin(time*2.22+.57*abs(p.x));
    float a=sign(p.x)*mix(1.5,.38+.26*flutter,bend);
    mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
    p.xz=turn*vec2(p.x-sign(p.x)*.068,p.z)+vec2(sign(p.x)*.068,0.);
    n.xz=turn*n.xz;
  }
  if(motion==1. && bend>0.) {
    float open=smoothstep(.0,1.,bend);
    float flap=sign(p.z)*max(0.,1.-abs(p.x)*.42);
    p.z+=flap*open*(1.36-p.y*.41);
    p.y=mix(p.y,.04+.1*abs(p.z),open);
  }
  if(motion==8.) {
    p.y+=bend*(abs(p.x)*1.36+abs(p.z)*.6);
    p.z*=1.-bend*.85;
  }
  if(loss>0.)p.y+=loss*.22*sin(3.*p.x+p.y*4.);
  vec4 wp=modelMatrix*vec4(p,1.);
  pos=wp.xyz;
  norm=mat3(modelMatrix)*n;
  tint=tone;
  #ifdef USE_INSTANCING
    if(motion==9.)tint*=.89+.15*cos(vec3(0.,2.,4.)+float(gl_InstanceID)*1.7);
  #endif
  st=param;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
