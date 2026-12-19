varying vec2 q;
varying vec3 wave;
void main(){
  float d=length(q);
  float x=d-wave.x;
  float width=.024+wave.z*.024;
  float crest=exp(-abs(x)/width)+.46*exp(-abs(x+.072)/width);
  float slope=cos(x*95.)*crest*wave.y*smoothstep(0.,.036,wave.z);
  vec2 n=q/(d+.002)*slope*.58;
  // Split signs so overlapping waves can accumulate in an RGBA8 target.
  gl_FragColor=max(vec4(n,-n),0.);
}
