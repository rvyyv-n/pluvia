varying vec2 uv0;
uniform sampler2D forest, noiseMap, reflection, slopes, nightSky;
uniform vec3 moon;
uniform float home;
uniform mat4 viewToWorld;
uniform vec2 lens, drift;
uniform vec3 impacts[4];
uniform float time, night, dusk, shade;

vec2 waves(vec2 p){
  return texture2D(noiseMap,p/256.).xy-.5;
}

vec2 ring(vec2 p,float age){
  float d=length(p);
  float a=d-age*.47;
  float band=exp(-abs(a)*34.)+exp(-abs(a+.065)*25.)*.44;
  return p/(d+.004)*cos(a*103.)*band*(1.-smoothstep(.04,.88,age))*smoothstep(0.,.055,age);
}

vec3 sky(vec2 uv,vec2 painted,float flash) {
  vec3 day=texture2D(forest,uv).rgb;
  float brightness=dot(day,vec3(.28,.54,.18));
  vec3 blue=texture2D(nightSky,painted).rgb;
  blue+=vec3(.15,.23,.38)*flash*(.25+blue.b);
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
  float horizon=.5+(viewToWorld[2].y-cameraPosition.y/26.)/(2.*lens.y*viewToWorld[1].y);
  vec2 painted=vec2(.5+(uv.x-.5)*clamp(lens.x/lens.y*.62,.52,.97),.15+(uv.y-horizon)*1.25);
  painted.x+=drift.x;
  vec3 air=sky(scene,painted,flash);
  vec3 dir=mat3(viewToWorld)*vec3((uv-.5)*2.*lens,-1.);
  float dist=cameraPosition.y/max(.0001,-dir.y);
  vec2 p=cameraPosition.xz+dir.xz*dist;
  vec3 col=air;
  if(dist<26.){
    float t=time*.38;
    vec2 n=waves(p*vec2(2.,3.)+t*.36)*.68;
    n+=waves(p*vec2(5.,9.)-t*.57)*.37;
    n+=waves(p*vec2(11.,26.)+t)*.23;
    n+=waves(p*vec2(34.,77.)-t*2.)*.135;
    n+=waves(p*vec2(97.,153.)+t*3.)*.073;
    vec4 wave=texture2D(slopes,(p+vec2(0.,2.))/16.+.5);
    vec2 rip=(wave.xy-wave.zw)*1.75;
    float sparkle=0.;
    for(int i=0;i<4;i++){
      vec3 hit=impacts[i];
      float age=(time-hit.z)*.49;
      if(age<.88){
        vec2 wake=ring((p-hit.xy)*.4,age);
        rip+=wake*1.4;
        sparkle+=length(wake);
      }
    }
    float d=length(p*vec2(.56,1.1));
    rip*=1.+.15*night;
    n+=rip*1.28+normalize(p+.0001)*sin(d*23.-time*1.5)*exp(-abs(d-1.1)*2.)*.24;
    float far=smoothstep(10.,26.,dist);
    vec2 offset=n*vec2(.046,.085)*(1.-far*.5)*(1.+night*.42);
    vec2 ref=vec2(scene.x,.54+uv.y*.21)+offset;
    ref.y+=max(0.,.45-uv.y)*.7;
    vec2 mirrored=vec2(painted.x,.15+(horizon-uv.y)*1.07)+offset;
    vec3 env=sky(ref,mirrored,flash);
    float sun=exp(-abs(ref.x-.642)*14.)*(1.-night);
    float glint=smoothstep(.32,.68,n.y+sun*.24);
    vec3 pool=mix(vec3(.046,.16,.165),env,.34+far*.54+n.y*.15);
    pool=mix(pool,env*vec3(.65,.81,.96)+vec3(.008,.014,.041),night);
    pool+=mix(vec3(1.,.8,.51),vec3(.32,.62,1.),night)*sun*(.13+glint*.79);
    pool+=vec3(.26,.12,.08)*dusk*(1.-far)*.4;
    pool+=vec3(.63,.82,.94)*max(0.,dot(rip,vec2(.48,-.84))-.065)*.67;
    pool*=1.-shade*.69*exp(-d*d*1.62);
    vec2 coord=uv+offset*vec2(.45,.46)*(.4+3.5*abs(uv.y-.35));
    vec4 mirror=texture2D(reflection,vec2(coord.x,1.-coord.y),.8+abs(uv.y-.35)*5.);
    float f=clamp(.67+night*.21+n.y*.49,.25,.94);
    pool=pool*(1.-f*mirror.a)+mirror.rgb*f;
    pool+=vec3(1.,.63,.25)*sparkle*1.3;
    float path=abs(uv.x-moon.x+offset.x*1.7)*lens.x/lens.y;
    float reflectionLight=exp(-path*12.)*(.11+.76*smoothstep(.2,.62,n.y+.24*length(rip)));
    pool+=vec3(1.,.59,.22)*reflectionLight*(.47+.7*home)*(1.-mirror.a);
    if(home>.0){
      vec2 disk=vec2((uv.x-.5)*lens.x/lens.y,(uv.y-.21)*1.4)+offset*1.46;
      float shimmer=1.-smoothstep(.73,1.09,length(disk)/moon.z);
      pool+=vec3(1.,.8,.48)*shimmer*(.44+.32*n.y)*home*(1.-mirror.a);
    }
    col=mix(pool,air,smoothstep(19.,26.,dist));
  }
  gl_FragColor=vec4(col,1.);
}
