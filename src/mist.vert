attribute vec4 seed;
uniform float time,night,dusk,shade;
varying vec2 q;
varying vec4 light;
varying float kind;
void main(){
  q=position.xy;
  vec3 p=vec3((seed.x-.5)*14.,seed.y*5.6,seed.z*12.-8.);
  vec2 size;
  float f=seed.w;
  kind=0.;
  if(gl_InstanceID<1800){
    p.y=mod(p.y-time*(2.6+f*2.1),5.6);
    p.x+=p.y*(.064+.08*night)+sin(time*.45)*.09;
    size=vec2(.0026+abs(p.z)*.0015,.06+f*.093+.085*night);
    light=vec4(.84,.92,.87,(.054+f*.15+night*.12)*smoothstep(0.,.24,p.y));
    light.a*=1.-smoothstep(.42+.58*night-.35*dusk,.49+.58*night-.35*dusk,fract(seed.x*775.));
    light.a*=.74+.21*night;
  } else {
    kind=1.;
    p.y+=.21*dusk*sin(time+seed.y*6.);
    float pulse=.62+.38*sin(time*(.46+f)+seed.x*27.);
    if(gl_InstanceID<1910){
      p=vec3((seed.x-.5)*3.1,.21+seed.y*.89,(seed.z-.39)*.86);
      size=vec2(.042+.15*pow(f,4.));
      light=vec4(1.,.56,.14,pulse*shade);
    } else {
      p.y=mod(p.y*.84+time*.039,4.);
      p.x+=.19*sin(p.y+time*.42+f*42.);
      size=vec2(.011+.044*f+abs(p.z)*.023);
      light=vec4(1.,.73,.32,pulse*(.11+.32*f));
      if(f>.86 && p.z< -2.)kind=2.;
    }
  }
  if(light.a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 mv=viewMatrix*vec4(p,1.);
  mv.xy+=q*size;
  if(kind==0.)mv.x+=q.y*size.y*(.064+.08*night);
  gl_Position=projectionMatrix*mv;
}
