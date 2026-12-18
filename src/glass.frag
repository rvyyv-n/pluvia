varying vec3 pos,norm,tint,st,local;
uniform float time,night,dusk,loss,motion,reflected,bend;
uniform sampler2D forest,under,noiseMap;
uniform vec2 pixel;

void main() {
  if(pos.y<-.012) discard;
  vec2 grain=texture2D(noiseMap,local.xy*.09+local.z*.058).rg;
  if(loss>0. && grain.r<loss) discard;
  vec3 v=normalize(cameraPosition-pos);
  vec3 n=normalize(norm);
  if(dot(n,v)<0.)n=-n;
  float edge=0.;
  if(st.z==1.){
    float d=min(min(st.x,st.y),1.-st.x-st.y);
    edge=1.-smoothstep(.0,.023,d);
    vec2 slope=vec2(dFdx(d),dFdy(d));
    n=normalize(n+vec3(slope,0.)*(edge*147.));
  }
  float fres=pow(1.-abs(dot(n,v)),3.);
  vec3 r=reflect(-v,n);
  vec2 e=vec2(.5+.44*r.x,.56+.43*r.y);
  vec3 env=texture2D(forest,e).rgb;
  vec2 uv=gl_FragCoord.xy*pixel;
  vec2 shift=(n.xy+v.xy*.45)*(.043+fres*.09)+.002*(grain-.5);
  vec3 back=env;
  if(reflected<.5){
    back=texture2D(under,uv-shift).rgb;
    back.r=texture2D(under,uv-shift*1.036).r;
    back.b=texture2D(under,uv-shift*.973).b;
  }
  float strip=abs(r.y-.29+r.x*.46);
  float shine=exp(-strip*28.)*.6+exp(-abs(r.x+.59)*64.)*.87+exp(-abs(r.y+.46)*62.);
  float caustic=pow(max(0.,dot(r,normalize(vec3(.48,.54,-.77)))),27.);
  vec3 col=mix(back*tint,env,.23+fres*.52);
  col+=tint*(.057+.2*fres)+shine+caustic*vec3(1.,.82,.54);
  col+=edge*(.4+.54*sin(r.y*13.+r.x*4.));
  if(st.z==2.){
    col=mix(col,env,.38)+pow(max(0.,dot(n,normalize(vec3(.4,.8,.38)))),22.)+fres*.32;
  }
  float fleck=texture2D(noiseMap,local.xy*.62+local.z*.14).r;
  col+=vec3(1.,.77,.39)*smoothstep(.943,1.,fleck)*.62;
  gl_FragColor=vec4(col,.86);
}
