varying vec4 light;
varying float kind;
varying vec2 q;
uniform float night,dusk;
void main(){
  float d=length(q);
  float a=kind<.5 ? (1.-abs(q.x))*(1.-q.y*q.y) : exp(-d*4.)+.94*exp(-d*19.);
  if(kind>1.5)a=.47*(1.-smoothstep(.37,.5,d))+.2*exp(-d*4.);
  gl_FragColor=vec4(mix(light.rgb+vec3(.0,.11,.19)*dusk,vec3(.28,.72,1.),night),light.a*a);
}
