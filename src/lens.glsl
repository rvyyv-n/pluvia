varying vec2 uv0;
uniform sampler2D picture, depth, soft;
uniform vec2 pixel;
uniform float focus, time;

void main() {
  vec2 p=uv0;
  float z=.1/(1.-texture2D(depth,p).x*.998);
  float coc=smoothstep(.79,2.7,abs(z-focus));
  float radius=(z>45.)?0.:coc;
  vec3 c=texture2D(picture,p).rgb;
  vec4 b=texture2D(soft,p);
  vec2 d=pixel*4.;
  b+=texture2D(soft,p+d)+texture2D(soft,p-d);
  d.x*=-1.;
  b=(b+texture2D(soft,p+d)+texture2D(soft,p-d))*.2;
  c=mix(c,b.rgb,max(smoothstep(.015,.4,b.a),radius*.86));
  vec3 light=texture2D(picture,p+pixel*2.).rgb;
  c+=light*light*light*light*.077;
  vec2 q=p-.5;
  c*=1.-dot(q,q)*.94;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*12.),vec2(.06711,.005837))));
  gl_FragColor=vec4(c+(grain-.5)*.031,1.);
}
