varying vec2 uv0;
uniform sampler2D forest, noiseMap, reflection;
uniform mat4 viewToWorld;
uniform vec2 lens, drift;
uniform vec3 impact;
uniform float time, night, dusk, shade;

vec2 hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.xx+q.yz)*q.zy);
}

vec2 waves(vec2 p){
  return texture2D(noiseMap,p/256.).xy-.5;
}

vec2 ring(vec2 p,float age){
  float d=length(p);
  float a=d-age*.47;
  float band=exp(-abs(a)*34.)+exp(-abs(a+.065)*25.)*.44;
  return p/(d+.004)*cos(a*103.)*band*(1.-smoothstep(.04,.88,age))*smoothstep(0.,.055,age);
}

vec2 rain(vec2 p,float t){
  vec2 cell=floor(p);
  vec2 h=hash(cell);
  float phase=t+h.x*32.;
  vec2 center=hash(cell+floor(phase))*.45+.275;
  return ring(fract(p)-center,fract(phase));
}

vec3 sky(vec2 uv,float flash) {
  vec3 day=texture2D(forest,uv).rgb;
  float brightness=dot(day,vec3(.28,.54,.18));
  vec3 blue=mix(vec3(.018,.032,.12),vec3(.21,.31,.54),brightness*brightness);
  float moon=exp(-8.*length((uv-vec2(.43,.79))*vec2(1.68,1.)));
  blue+=vec3(.27,.41,.64)*(moon+flash*brightness);
  vec3 lavender=mix(vec3(.27,.204,.32),vec3(.94,.74,.73),brightness);
  lavender+=vec3(.26,.23,.1)*smoothstep(.66,1.,brightness);
  float beam=texture2D(noiseMap,vec2(uv.x-uv.y*.28+time*.00045,.37)).x;
  lavender+=vec3(.14,.096,.041)*beam*smoothstep(.23,.9,brightness);
  return mix(mix(day,blue,night),lavender,dusk);
}

void main() {
  vec2 uv=uv0;
  vec2 scene=vec2(.55+(uv.x-.5)*clamp(lens.x/lens.y*.49,.32,.98),uv.y*.84+.14)+drift;
  float storm=mod(time+3.,16.);
  float flash=night*(.5*exp(-abs(storm-6.)*8.)+.29*exp(-abs(storm-6.51)*9.));
  vec3 air=sky(scene,flash);
  vec3 dir=mat3(viewToWorld)*vec3((uv-.5)*2.*lens,-1.);
  float dist=cameraPosition.y/max(.0001,-dir.y);
  vec2 p=cameraPosition.xz+dir.xz*dist;
  vec3 col=air;
  if(dist<23.){
    float t=time*.38;
    vec2 n=waves(p*vec2(2.,3.)+t*.36)*.68;
    n+=waves(p*vec2(5.,9.)-t*.57)*.37;
    n+=waves(p*vec2(11.,26.)+t)*.23;
    n+=waves(p*vec2(34.,77.)-t*2.)*.135;
    n+=waves(p*vec2(97.,153.)+t*3.)*.073;
    vec2 rip=rain(p*.72,t*1.3)+rain(p*1.14+21.,t*1.65);
    if(night>.01) rip+=rain(p*1.81,t*2.1)*night;
    rip+=ring((p-impact.xy)*.4,(time-impact.z)*.49)*1.4;
    float d=length(p*vec2(.56,1.1));
    rip*=1.+.28*night-.77*dusk;
    n+=rip*1.28+normalize(p+.0001)*sin(d*23.-time*1.5)*exp(-abs(d-1.1)*2.)*.24;
    float far=smoothstep(8.,19.,dist);
    vec2 offset=n*vec2(.046,.085)*(1.-far*.5)*(1.+night*.42);
    vec2 ref=vec2(scene.x,.54+uv.y*.21)+offset;
    ref.y+=max(0.,.45-uv.y)*.7;
    vec3 env=sky(ref,flash);
    float sun=exp(-abs(ref.x-mix(.642,.43,night))*14.);
    float glint=smoothstep(.32,.68,n.y+sun*.24);
    vec3 pool=mix(vec3(.046,.16,.165),env,.34+far*.54+n.y*.15);
    pool=mix(pool,env*vec3(.45,.57,.87),night);
    pool+=mix(vec3(1.,.8,.51),vec3(.32,.62,1.),night)*sun*(.13+glint*.79);
    pool+=vec3(.26,.12,.08)*dusk*(1.-far)*.4;
    pool+=vec3(.58,.76,.73)*max(0.,length(rip)-.18)*.49;
    pool*=1.-shade*.69*exp(-d*d*1.62);
    vec2 coord=uv+offset*vec2(.45,.46)*(.4+3.5*abs(uv.y-.35));
    vec4 mirror=texture2D(reflection,vec2(coord.x,1.-coord.y),.8+abs(uv.y-.35)*5.);
    float f=clamp(.67+night*.21+n.y*.49,.25,.94);
    pool=pool*(1.-f*mirror.a)+mirror.rgb*f;
    col=mix(pool,air,smoothstep(11.,22.,dist));
  }
  gl_FragColor=vec4(col,1.);
}
