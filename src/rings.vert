varying vec3 wave;
void main(){
  Drop drop=rainfall();
  float age=drop.age;
  float life=.46+.46*drop.mass;
  if(gl_InstanceID>=DROPS || age<0. || age>life || drop.weight==0.){
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  float radius=(.54+.18*drop.mass)*age;
  float size=radius+.065;
  q=position.xy*size;
  wave=vec3(radius,drop.weight*(.24+.76*drop.mass)*(1.-smoothstep(.01,life,age)),age);
  gl_Position=vec4((drop.point+q+vec2(0.,2.))/8.,0.,1.);
}
