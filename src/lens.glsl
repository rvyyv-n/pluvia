varying vec2 uv0;
uniform sampler2D picture, depth;
uniform vec2 pixel;
uniform float focus, time;

void main() {
  vec2 p=uv0;
  float z=.1/(1.-texture2D(depth,p).x*.998);
  float coc=clamp((abs(z-focus)-.77)*.0043,0.,.022);
  float radius=(z>45.)?0.:coc;
  vec3 c=texture2D(picture,p).rgb;
  vec3 glow=vec3(0.);
  vec2 dir=vec2(1.,0.);
  float sum=1.;
  for(int i=0;i<12;i++) {
    dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
    vec2 v=dir*sqrt((float(i)+1.)/12.)*vec2(pixel.x/pixel.y,1.);
    vec3 s=texture2D(picture,p+v*max(radius,.006)).rgb;
    float lum=dot(s,vec3(.3,.5,.2));
    glow+=s*s*s*s;
    float w=smoothstep(.0001,.0017,radius)*(1.+lum*lum*2.);
    c+=w*s;
    sum+=w;
  }
  c=c/sum+glow*.009;
  vec2 q=p-.5;
  c*=1.-dot(q,q)*.78;
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*12.),vec2(.06711,.005837))));
  gl_FragColor=vec4(c+(grain-.5)*.031,1.);
}
