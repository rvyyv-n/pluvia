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
  if(type==8.){
    float grain=texture2D(noiseMap,local.xy*.56).r;
    float fiber=texture2D(noiseMap,local.xy*vec2(.086,.23)).r;
    float crease=min(st.x,min(st.y,1.-st.x-st.y));
    float y=local.y+local.x*.078+fiber*.004;
    float line=1.-smoothstep(.01,.055,abs(fract(y*8.)-.5));
    float margin=1.-smoothstep(.003,.012,abs(local.x+.72));
    vec3 paper=tint*(.74+.42*light+.073*(grain-.5)+.085*(fiber-.5));
    paper*=mix(vec3(.77,.79,.97),vec3(1.14,.99,.84),smoothstep(-1.,1.,local.x));
    vec3 notebook=paper-vec3(.17,.081,.022)*line-vec3(.015,.23,.24)*margin;
    vec2 ink=(local.xy-vec2(.77,.46))*vec2(1.,1.82);
    ink.y-=.11*ink.x;
    ink+=.031*(grain-.5)+.02*(fiber-.5);
    float fish=length(ink*vec2(.77,1.));
    float tail=max(abs(ink.y)-(.16-ink.x)*.57,abs(ink.x+.31)-.105);
    if((fish<.18 || tail<0.) && local.z>.33){
      notebook=mix(notebook,vec3(.82,.14,.037),.74+.29*grain);
      if(length(ink-vec2(.115,.035))<.032)notebook=vec3(.11,.08,.08);
    }
    float bubbles=min(abs(length(ink-vec2(.32,.12))-.038),abs(length(ink-vec2(.40,.25))-.062));
    if(bubbles<.018)notebook=vec3(.19,.45,.6);

    float staff=fract(y*1.85)-.5;
    // Average the ink when a staff line is thinner than a pixel.
    float footprint=max(.03,5.*fwidth(y*1.85));
    float bar=1.-smoothstep(.07-footprint,.07+footprint,abs(fract(staff*10.+.5)-.5));
    bar=mix(bar,.14,smoothstep(.12,.5,footprint))*step(abs(staff),.24);
    float noteX=local.x*4.6+1.3;
    float pitch=floor(3.*sin(floor(noteX)*2.2)+.5)*.05;
    vec2 delta=vec2(fract(noteX)-.5,staff-pitch);
    float note=1.-smoothstep(.16,.22,length(vec2(delta.x,delta.y*3.3+delta.x*.34)));
    float stem=max(.006,.5*fwidth(noteX));
    if(delta.y>0. && delta.y<.26)
      note=max(note,(1.-smoothstep(.026-stem,.026+stem,abs(delta.x-.149)))*min(1.,.052/stem));
    vec3 sheet=paper*(1.-.44*bar)*(1.-.79*note);
    vec3 kraft=paper*vec3(.84,.62,.42);
    float flower=length(ink)-.21-.055*cos(6.*atan(ink.y,ink.x));
    if(abs(flower)<.028 || length(ink)<.066)kraft=vec3(.51,.18,.098);
    paper=notebook*night+kraft*dusk+sheet*max(0.,1.-night-dusk);
    paper*=.78+.22*smoothstep(.46,.79,local.y);
    paper+=vec3(.22,.2,.15)*(1.-smoothstep(0.,.012,crease));
    paper*=.48+.52*smoothstep(-.12,.32,local.y);
    gl_FragColor=vec4(paper,1.);
    return;
  }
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
