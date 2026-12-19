uniform vec3 pigment;
uniform float night, dusk;
uniform sampler2D noiseMap;
varying vec3 pos, local, norm;

void main(){
  if(pos.y<0.) discard;
  vec3 n=normalize(norm);
  if(!gl_FrontFacing)n=-n;
  vec3 light=normalize(vec3(.65,.85,.57));
  float warm=max(0.,dot(n,light));
  float edge=pow(1.-abs(n.z),3.);
  float sheen=pow(max(0.,dot(n,normalize(light+vec3(0.,0.,1.)))),38.);
  vec2 uv=local.xy+local.z*vec2(.45,.86);
  float fibre=texture2D(noiseMap,uv*vec2(.13,.57)).x-.5;
  float grain=texture2D(noiseMap,uv*.61).y-.5;
  vec3 shade=mix(vec3(.55,.56,.63),vec3(.37,.47,.68),night);
  vec3 base=pigment*(shade+warm*vec3(.73,.58,.35)+.15*fibre+.1*grain);
  base+=edge*vec3(.24,.24,.2)+sheen*vec3(.54,.44,.31);
  base+=max(n.y,0.)*.12*vec3(.93,.8,.56);
  base+=vec3(.14,.075,.04)*dusk;
  base*=.65+.35*smoothstep(0.,.46,pos.y);
  gl_FragColor=vec4(base,1.);
}
