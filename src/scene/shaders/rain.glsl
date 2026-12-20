attribute vec4 seed;
uniform float time, night, dusk;
varying vec2 q;

// The air and water passes sample the same drop, even when the camera moves.
struct Drop {
  vec2 point;
  float age;
  float mass;
  float weight;
};
Drop rainfall(){
  float period=1.72+.42*seed.y;
  float tick=time/period+seed.z;
  float cycle=floor(tick);
  vec2 jitter=fract((seed.xy+cycle)*vec2(.754878,.56984)+seed.zw*17.);
  vec2 point=(jitter-.5)*vec2(15.,14.)-vec2(0.,2.);
  float mass=fract(dot(jitter,vec2(87.7,59.4)));
  float gust=sin(time*1.1+point.y*.65)*.06;
  float density=.2+.73*night-.18*dusk;
  float weight=1.-smoothstep(density*.8,density*1.2,seed.w+gust*density);
  return Drop(point,(fract(tick)-.45)*period,mass,weight);
}
