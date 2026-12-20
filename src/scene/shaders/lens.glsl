varying vec2 uv0;
uniform sampler2D picture, depth, soft;
uniform vec2 pixel;
uniform float focus, time, wide, night, dusk, depthOfField, filmGrain;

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
  vec4 b=vec4(aa,0.);
  if(wide<.999 && depthOfField>0.){
    vec2 d=pixel*4.;
    b=texture2D(soft,p)+texture2D(soft,p+d)+texture2D(soft,p-d);
    d.x*=-1.;
    b=(b+texture2D(soft,p+d)+texture2D(soft,p-d))*.2;
    float aperture=.09+.91*night+.53*dusk;
    c=mix(c,b.rgb,aperture*(1.-wide)*radius*mix(.86,1.,smoothstep(.015,.4,b.a)));
    b.rgb=mix(b.rgb,aa,wide);
  }
  vec3 light=texture2D(picture,p+pixel*2.).rgb;
  c+=light*light*light*light*.063;
  c+=.09*pow(b.rgb,vec3(3.));
  vec2 q=p-.5;
  c*=1.-dot(q,q)*.94;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*12.),vec2(.06711,.005837))));
  gl_FragColor=vec4(c+(grain-.5)*.031*filmGrain,1.);
}
