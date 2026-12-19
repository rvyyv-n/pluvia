varying vec4 light;
varying float kind;
varying vec2 q;
void main(){
  float d=length(q);
  float a=exp(-d*4.)+.94*exp(-d*19.);
  if(kind<.5)a=exp(-q.x*q.x*4.)*(1.-q.y*q.y)*(.78-.22*q.y);
  else if(kind>2.5)a=exp(-d*d*3.8);
  else if(kind>1.5)a=.47*(1.-smoothstep(.37,.5,d))+.2*exp(-d*4.);
  gl_FragColor=vec4(light.rgb,light.a*a);
}
