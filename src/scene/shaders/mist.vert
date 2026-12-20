uniform float shade,focus;
uniform vec4 boatPose;
varying vec4 light;
varying float kind;
void main(){
  q=position.xy;
  vec3 p=vec3((seed.x-.5)*14.,seed.y*5.6,seed.z*12.-8.);
  vec2 size;
  float f=seed.w;
  float slope=0.;
  kind=0.;
  if(gl_InstanceID<DROPS){
    Drop drop=rainfall();
    float m=drop.mass;
    float age=drop.age;
    float wind=.07+.047*sin(time*.96+drop.point.y*.35)+.08*night;
    p.xz=drop.point;
    float intensity=drop.weight*(.55+.45*m);
    if(age<0.){
      float speed=6.2+5.8*m;
      p.y=-age*speed;
      slope=wind+.031*(seed.y-.5);
      p.x+=p.y*slope;
      p.z+=p.y*.038;
      float blur=abs(length(cameraPosition-p)-focus);
      float spread=1.+.44*blur;
      size=vec2((.003+.003*m)*spread,min(p.y,.5*speed*(.012+.009*seed.x+.006*night)));
      float lit=.68+.32*sin(4.*p.y+22.*m);
      light=vec4(.72,.86,1.,intensity*lit*(.4+.21*night)/sqrt(spread));
    } else {
      kind=3.;
      float duration=.064+.127*m;
      float t=age/duration;
      if(t>=1. || m<.32){gl_Position=vec4(2.,2.,2.,1.);return;}
      p.y=.005+(.12+.33*m)*t*(1.-t);
      p.xz+=vec2(cos(64.*seed.x),sin(64.*seed.x))*t*.11;
      size=vec2(.009+.011*m)*vec2(1.,1.65-t);
      light=vec4(.83,.94,1.,intensity*(1.-t)*1.45);
    }
  } else {
    kind=1.;
    float pulse=.56+.44*sin(time*(.46+f)+seed.x*27.);
    if(gl_InstanceID<DROPS+110){
      p=boatPose.xyz+boatPose.w*vec3((seed.x-.5)*3.1,.21+seed.y*.89,(seed.z-.39)*.86);
      size=vec2((.042+.15*pow(f,4.))*boatPose.w);
      light=vec4(1.,.56,.14,pulse*shade);
    } else {
      p.y=mod(p.y*.84+time*.039,4.);
      p.x+=.19*sin(p.y+time*.42+f*42.);
      size=vec2(.011+.044*f+abs(p.z)*.016);
      light=vec4(1.,.71,.26,pulse*(.08+.28*f));
      if(f>.86 && p.z< -2.)kind=2.;
    }
  }
  if(light.a<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec4 mv=viewMatrix*vec4(p,1.);
  mv.xy+=q*size;
  mv.x+=q.y*size.y*slope;
  gl_Position=projectionMatrix*mv;
}
