varying vec3 pos,norm,tint,st,local;
uniform float time, night,dusk,loss,motion,reflected,bend;
uniform sampler2D noiseMap;

void main(){
  if(pos.y<-.012) discard;
  if(motion==5. && abs(local.x)<bend*bend*.14*smoothstep(-1.,.69,local.y))discard;
  if(loss>0.){
    float noise=texture2D(noiseMap,local.xy*.09+local.z*.058).r;
    if(motion==6.)noise=.45*noise+.55*(1.-smoothstep(.1,2.4,abs(local.x)));
    if(noise<loss)discard;
  }
  vec3 n=normalize(norm);
  vec3 v=normalize(cameraPosition-pos);
  if(dot(n,v)<0.)n=-n;
  vec3 l=normalize(vec3(.62,.84,-.5));
  float rim=pow(1.-abs(dot(n,v)),2.);
  float spec=max(0.,dot(n,normalize(l+v)));
  float light=dot(n,l)*.5+.5;
  float type=st.z;
  vec3 col=tint*(.48+.64*light);
  if(type==1. || type==2.) {
    float leaf=step(1.5,type);
    float vein=abs(st.x-.5);
    float veinlet=sin((st.y-vein*.67)*55.);
    float rib=sin((st.x-.5)*42.+sin(st.y*5.));
    col=tint*(.54+.46*light+.12*abs(dot(l,n))+.016*rib);
    col*=mix(vec3(.72,.41,.35),vec3(1.),smoothstep(.0,.82,st.y));
    col+=vec3(.13,.09,.06)*rim+.17*pow(spec,19.);
    if(leaf>.5){
      col=tint*(.58+light*.62+.052*veinlet+.24*exp(-vein*77.));
      col+=vec3(.35,.34,.21)*(pow(spec,32.)+.21*rim);
    }
  }
  if(type==5.){
    if(dusk<.05)discard;
    float fuzz=texture2D(noiseMap,local.xz*.48).r;
    col=col*(.55+.86*fuzz)+.39*pow(spec,21.);
  }
  if(type==3.) {
    float f=sin(n.y*11.+n.x*5.+.55);
    col=tint*(.63+.36*f+rim*.4)+pow(spec,14.)+.5*pow(abs(f),12.);
  }
  if(type==4.)col=tint*(1.32+.22*sin(time*1.7+pos.x*15.));
  if(motion==1.)col*=.72+.28*smoothstep(.06,.8,pos.y);
  if(motion==2.) {
    col*=.57+.45*(1.-smoothstep(-4.,2.,pos.z));
    col=mix(col,vec3(.62,.72,.59),smoothstep(1.,8.,-pos.z)*.75);
  }
  vec3 silver=col*vec3(.55,.67,.94)+vec3(.02,.044,.131);
  if(type==3.)silver=vec3(.55,.76,.9)*col.r;
  if(type==4.)silver=vec3(1.,.75,.34)*(1.+.12*sin(time*4.+pos.y*8.));
  if(type==1.) {
    silver+=vec3(.03,.19,.35)*(rim+smoothstep(.83,1.,st.y));
    col=mix(col,vec3(col.r*.93,col.g*.88,col.b*1.08),dusk);
  }
  if(type==2.)col+=vec3(.11,.084,-.03)*dusk;
  if(motion==2.)silver*=.62;
  col=mix(col,silver,night);
  gl_FragColor=vec4(col,1.);
}
