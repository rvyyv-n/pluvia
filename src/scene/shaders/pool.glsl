varying vec2 uv0;
uniform sampler2D shift, piano, moving, noiseMap, reflection, slopes;
uniform float wide;
uniform vec4 boatPose;
uniform mat4 viewToWorld;
uniform vec2 lens, drift;
uniform vec3 impacts[4];
uniform vec4 wake[6];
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

vec3 courtyard(vec2 uv,float flash) {
  float blur=3.2*(1.-wide);
  vec3 room=vec3(0.), green=vec3(0.), rose=vec3(0.);
  if(night>.001)room=texture2D(shift,uv,blur).rgb;
  if(dusk>.001)rose=texture2D(moving,uv,blur).rgb;
  if(night+dusk<.999)green=texture2D(piano,uv,blur).rgb;
  float pulse=.94+.04*sin(time*1.32)+.02*sin(time*3.4);
  room*=1.+(pulse-1.)*smoothstep(.32,.8,room.r);
  room+=vec3(.21,.28,.39)*flash*(.25+room.b);
  vec3 color=room*night+rose*dusk+green*max(0.,1.-night-dusk);
  return mix(color*.63+vec3(.013,.038,.044),color,wide);
}

void main() {
  vec2 uv=uv0;
  float storm=mod(time+3.,16.);
  float flash=night*(.42*exp(-abs(storm-6.)*8.)+.23*exp(-abs(storm-6.51)*9.));
  float horizon=.5+(viewToWorld[2].y-cameraPosition.y/26.)/(2.*lens.y*viewToWorld[1].y);
  float aspect=lens.x/lens.y;
  float width=clamp(aspect*.61,.39,.962)*(.87+.13*wide);
  float height=min(width*2.345/aspect,.79/max(.15,1.-horizon));
  float center=mix(.73-.20*dusk,.5,smoothstep(.4,.95,width));
  float x=center+(uv.x-.5)*width+drift.x;
  vec2 wall=vec2(x,.19+(uv.y-horizon)*height);
  vec3 air=courtyard(wall,flash);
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
    for(int i=0;i<6;i++){
      vec4 w=wake[i];
      if(w.w>.001){
        float age=(time-w.z)*.56;
        if(age>=0. && age<.88){
          rip+=ring((p-w.xy)*.62,age)*(.78*w.w);
        }
      }
    }
    vec2 relative=p-boatPose.xz;
    float d=length(relative*vec2(.56,1.1))/boatPose.w;
    rip*=1.+.15*night;
    float contact=1.-smoothstep(.05,.46,boatPose.y);
    n+=rip*1.28+normalize(relative+.0001)*sin(d*23.-time*1.5)*exp(-abs(d-1.1)*2.)*.24*contact;
    float far=smoothstep(10.,26.,dist);
    vec2 offset=n*vec2(.046,.085)*(1.-far*.5)*(1.+night*.42);
    vec2 ref=vec2(x,.19+(horizon-uv.y)*height)+offset*vec2(.42,.93);
    vec3 env=courtyard(ref,flash);
    vec3 pool=env*mix(vec3(.65,.75,.84),vec3(.93,.96,1.),far);
    pool+=vec3(.005,.036,.045)+env*env*.23;
    pool+=vec3(.63,.82,.94)*max(0.,dot(rip,vec2(.48,-.84))-.065)*.67;
    pool*=1.-shade*.69*exp(-d*d*1.62)*contact;
    vec2 coord=uv+offset*vec2(.45,.46)*(.4+3.5*abs(uv.y-.35));
    vec4 mirror=texture2D(reflection,vec2(coord.x,1.-coord.y),.8+abs(uv.y-.35)*5.);
    float f=clamp(.67+night*.21+n.y*.49,.25,.94);
    pool=pool*(1.-f*mirror.a)+mirror.rgb*f;
    pool+=vec3(1.,.63,.25)*sparkle*1.3;
    col=mix(pool,air,smoothstep(22.,26.,dist));
  }
  gl_FragColor=vec4(col,1.);
}
