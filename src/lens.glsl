varying vec2 uv0;
uniform sampler2D picture, depth, soft, noiseMap;
uniform vec3 moon;
uniform float home;
uniform vec2 pixel;
uniform float focus, time;

void main() {
  vec2 p=uv0;
  float z=.1/(1.-texture2D(depth,p).x*.998);
  float coc=smoothstep(.79,2.7,abs(z-focus));
  float radius=(z>45.)?0.:coc;
  vec3 c=texture2D(picture,p).rgb;
  vec3 a=texture2D(picture,p+pixel*vec2(.67,.34)).rgb;
  vec3 side=texture2D(picture,p-pixel*vec2(.67,.34)).rgb;
  vec3 up=texture2D(picture,p+pixel*vec2(-.34,.67)).rgb;
  vec3 down=texture2D(picture,p-pixel*vec2(-.34,.67)).rgb;
  vec3 aa=(a+side+up+down)*.25;
  c=mix(c,aa,.62*smoothstep(.04,.41,length(c-aa)));
  vec4 b=texture2D(soft,p);
  vec2 d=pixel*4.;
  b+=texture2D(soft,p+d)+texture2D(soft,p-d);
  d.x*=-1.;
  b=(b+texture2D(soft,p+d)+texture2D(soft,p-d))*.2;
  c=mix(c,b.rgb,max(smoothstep(.015,.4,b.a),radius*.86));
  vec3 light=texture2D(picture,p+pixel*2.).rgb;
  c+=light*light*light*light*.063;
  vec2 lunar=(p-moon.xy)*vec2(pixel.y/pixel.x,1.)/moon.z;
  float r=length(lunar);
  vec3 amber=vec3(1.,.68,.25);
  float eclipse=length(lunar-vec2(.44,.27)*(1.-home));
  float phase=smoothstep(.919-home,.98-home,eclipse);
  float halo=exp(-length(lunar+vec2(.42,.4)*(1.-home))*.7);
  c+=amber*(.28*exp(-abs(r-1.)*1.8)*smoothstep(.42,1.6,eclipse+home)+.53*halo);
  if(r<1.03){
    float dust=texture2D(noiseMap,lunar*.023+.5).r*.58
              +texture2D(noiseMap,lunar*.065).r*.27
              +texture2D(noiseMap,lunar*.19).r*.15;
    vec3 gold=mix(vec3(.96,.75,.42),vec3(1.,.99,.89),dust*1.28+.08);
    gold+=.24*smoothstep(.75,1.,r);
    gold=mix(c,gold,phase);
    c=mix(c,gold,1.-smoothstep(.966,1.025,r));
  }
  vec2 q=p-.5;
  c*=1.-dot(q,q)*.94;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*12.),vec2(.06711,.005837))));
  gl_FragColor=vec4(c+(grain-.5)*.031,1.);
}
