// Procedural ceramic load terrain. X = hour, Z = date, Y = normalized net load.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
using R=float;
constexpr R pi=3.14159265359f;
R cut(R a){return min(1.f,max(a,0.f));}
R sm(R v){R a=cut(v);return a*a*(3-2*a);}
R ramp(R a,R b,R x){return sm((x-a)/(b-a));}
R sq(R x){return x*x;}
R bell(R a,R w=1){return expf(-sq(a/w));}
struct V{
 R x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(R k)const{return {k*x,k*y,k*z};}
 V operator*(V b)const{return {x*b.x,y*b.y,z*b.z};}
};
V blend(V a,V b,R t){return a+(b-a)*cut(t);}
R dot(V x,V y){return x.x*y.x+x.y*y.y+x.z*y.z;}
V norm(V x){return x*(1.f/sqrtf(dot(x,x)+1e-15f));}
const V snow={248,249,245}, edge={252,253,249},jade={44,133,105},coral={219,101,67},ink={41,68,64};
struct Pixel{R x,y,z;V color;};
int width,height,SS;
vector<uint8_t> image;
vector<R> depth;
R az,el,dist,scalePixel,baseY;
V right,up,nz,eye,focus;
void camera(R t,bool alt){
 R k=alt?ramp(.08,13.45,t):ramp(-.23,7.55,t);
 az=alt?(-.39f+.94f*k):(.68f-1.07f*k);
 el=alt?.485f+.35f*sinf(k*pi)-.008f*k:1.014f-.529f*ramp(.2,6.95,t);
 dist=alt?54.f-5*sinf(pi*k):55.f-2*k;
 R c=cosf(az),s=sinf(az),ce=cosf(el),se=sinf(el);
 right={c,0,-s}; up={-se*s,ce,-se*c};nz={s*ce,se,c*ce};
 focus={0,alt?3.28f:(1.05f+2.23f*ramp(.45f,3.72f,t)),0};
 eye=focus+nz*dist;
 R maxSide=0;
 for(int i:{-1,1})for(int j:{-1,1}){
  V rel=V{13.42f*i,.75f,9.16f*j}-focus;
  maxSide+=expf(1.8f*(abs(dot(rel,right))*dist/(dist-dot(rel,nz))-16));
 }
 maxSide=16+logf(maxSide)/1.8f;
  scalePixel=(alt?483.f+14.f*sinf(pi*k):462.f+21.f*k)/maxSide;
 baseY=(alt?938.f:875.f+63.f*ramp(.42f,3.2f,t));
}
Pixel proj(V pos,V color){
 V p=pos-focus;
 R z=dot(nz,p),f=scalePixel*dist/(dist-z);
 return {(540+dot(p,right)*f)*SS,(baseY-dot(p,up)*f)*SS,10000.f/(dist-z),color};
}
void init(){
 for(int y=0;y<height;y++){
  R a=y*1.f/SS;
  R u=bell(a-987,575);
  R t=ramp(0,1900,a);
  V left=blend({241,244,240},{217,226,222},t)+V{7,7,7}*u;
  V mid=blend({244,246,242},{233,238,234},t)+V{7,6,7}*u;
  V end=blend({224,233,230},{216,226,221},t)+V{13,13,13}*u;
  for(int x=0;x<width;x++){
   R v=x*1.f/width;
   V col=blend(blend(left,mid,sm(v*2)),end,sm(2*v-1));
   int i=y*width+x;
   image[3*i]=col.x;image[3*i+1]=col.y;image[3*i+2]=col.z;
  }
 }
 fill(depth.begin(),depth.end(),-1e6f);
}
void tri(Pixel a,Pixel b,Pixel c){
 R ex=b.x-a.x,ey=b.y-a.y,hx=c.x-a.x,hy=c.y-a.y;
 R det=ex*hy-ey*hx;
 if(abs(det)<.0001f)return;
 R iu=hy/det,iv=-ey/det,ju=-hx/det,jv=ex/det;
 int x0=max(0,(int)floorf(min({a.x,b.x,c.x}))),x1=min(width-1,(int)max({a.x,b.x,c.x}));
 int y0=max(0,(int)floorf(min({a.y,b.y,c.y}))),y1=min(height-1,(int)max({a.y,b.y,c.y}));
 V du=b.color-a.color,dv=c.color-a.color;
 R dz1=b.z-a.z,dz2=c.z-a.z;
 for(int y=y0;y<=y1;y++){
  R dy=y+.5f-a.y,dx=x0+.5f-a.x,tu=iu*dx+ju*dy,tv=iv*dx+jv*dy;
  int idx=y*width+x0;
  for(int x=x0;x<=x1;x++,idx++,tu+=iu,tv+=iv){
   if(tu<-.0002f||tv<-.0002f||tu+tv>1.0002f)continue;
   R z=a.z+dz1*tu+dz2*tv;
   if(z<depth[idx])continue;
   depth[idx]=z;
   V clr=a.color+du*tu+dv*tv;
   image[idx*3]=(uint8_t)clamp(clr.x,0.f,255.f); image[idx*3+1]=(uint8_t)clamp(clr.y,0.f,255.f);image[idx*3+2]=(uint8_t)clamp(clr.z,0.f,255.f);
  }
 }
}
void q(Pixel a,Pixel b,Pixel c,Pixel d){tri(a,b,c);tri(c,d,a);}
void plane(R x,R z,R sx,R sz,R ht,V co){
 q(proj({x,ht,z},co),proj({x+sx,ht,z},co),proj({x+sx,ht,z+sz},co),proj({x,ht,z+sz},co));
}
// Actual vector tick marks on the front and left-hand edge of the stage.
void glyph(char c,R x,R z,R sz,bool vertical=false){
 auto vertex=[&](R a,R b){
  return proj({x+sz*(vertical?b:a),.033f,z+sz*(vertical?-a:b)},ink);
 };
 auto stroke=[&](R a,R b,R u,R v){
  R dx=u-a,dy=v-b,m=1.f/sqrtf(dx*dx+dy*dy+1.e-6f);
  R kx=-.44f*dy*m,ky=.44f*dx*m;
  R h=.13f*m;
  q(vertex(a+kx-h*dx,b+ky-h*dy),vertex(a-kx-h*dx,b-ky-h*dy),vertex(u-kx+h*dx,v-ky+h*dy),vertex(u+kx+h*dx,v+ky+h*dy));
 };
 auto arc=[&](R a,R b,R w,R h,R f,R l){
  for(int j=0;j<12;j++){
   R r=f+(l-f)*j/12,e=r+(l-f)/12;
   stroke(a+w*cosf(r),b+h*sinf(r),a+w*cosf(e),b+h*sinf(e));
  }
 };
 if(c=='0'){stroke(-1.85,-1.1,-1.85,1.1);stroke(1.85,-1.1,1.85,1.1);arc(0,-1.1,1.85,1.97,pi,2*pi);arc(0,1.1,1.85,1.97,0,pi);}
 if(c=='1'){stroke(-1.42,-1.66,.20,-3.04);stroke(.2,-3.04,.2,3.28);}
 if(c=='2'){arc(0,-1.47,1.72,1.71,pi,2.24*pi);stroke(1.31,-.36,-1.75,3.03);stroke(-1.86,3.03,1.88,3.03);}
 if(c=='4'){stroke(.72,-3.16,-1.99,1.38);stroke(-2.1,1.38,2.11,1.38);stroke(.98,-.6,.98,3.27);}
 if(c=='5'){stroke(-1.58,-3.,1.65,-3.);stroke(-1.58,-3.,-1.63,-.19);arc(0,1.,1.83,2.04,1.16*pi,2.89*pi);}
 if(c=='6'){arc(0,1.,1.84,2.06,0,2*pi);stroke(-1.72,.36,.42,-3.26);}
 if(c=='8'){arc(0,-1.64,1.55,1.54,0,2*pi);arc(0,1.49,1.84,1.68,0,2*pi);}
 if(c=='D'){stroke(-1.8,-3,-1.8,3);stroke(-1.8,-3,0,-3);stroke(-1.8,3,0,3);arc(0,0,2.12,3,-pi/2,pi/2);}
 if(c=='h'){stroke(-1.63,-3.35,-1.63,3.11);stroke(1.63,.25,1.63,3.11);arc(0,.25,1.63,1.66,pi,2*pi);}
}
void axes(){
 plane(-12,8.36f,24,.041f,.032f,{73,105,98});
 plane(-12.39f,-7.86f,.042f,15.75f,.032f,{87,116,110});
 for(int i=0;i<=24;i++){
  plane(i-12.024f,8.36f,.046f,i%6==0?.26f:.117f,.034f,ink);
  if(i%6==0){
   R x=(i-12)*.974f;
   glyph('0'+i/10,x-.51f,9.06f,.083f);
   glyph('0'+i%10,x,9.06f,.083f);glyph('h',x+.52f,9.06f,.079f);
  }
 }
 for(int j=0;j<10;j++){
  R z=(4.5f-j)*1.59f;
  plane(-12.57f,z,.18f,.046f,.033f,ink);
  if(j==0||j==4||j==9){
   glyph('D',-13.02f,z+.51f,.078f,true);glyph('0'+(j+1)/10,-13.02f,z,.078f,true);
   glyph('0'+(j+1)%10,-13.02f,z-.52f,.078f,true);
  }
 }
}
const V light=norm({-.62f,.98f,.58f}),rim=norm({1.f,.76f,-.7f});
struct Bar{R H,heat,fire,playing;V paint;};
Bar panel[10][24];
R neighbor(int d,int i){return d<0||d>=10||i<0||i>=24?0:panel[d][i].H;}
R profiles[10][24],scenes[3][10][24];
void load(){
 for(int d=0;d<10;d++)for(int i=0;i<24;i++)
 if(scanf("%f %f %f %f",&profiles[d][i],&scenes[0][d][i],&scenes[1][d][i],&scenes[2][d][i])!=4)exit(4);
}
void animate(R t,bool alt){
 for(int d=0;d<10;d++){
  R lag=.062f*d;
  R a=alt?ramp(.51f+lag,2.62f+lag,t):0.f;
  R b=alt?ramp(2.53f+lag,5.08f+lag,t):0.f;
  R c=alt?ramp(5.50f+lag,8.76f+lag,t):0.f;
  for(int i=0;i<24;i++){
   R initial=profiles[d][i];
   R u=initial+(scenes[0][d][i]-initial)*a+(scenes[1][d][i]-scenes[0][d][i])*b+(scenes[2][d][i]-scenes[1][d][i])*c;
   R delay=.62f+.062f*i+.038f*d;
   R grow=alt?1:ramp(delay,delay+1.39f,t);
   R height=.16f+(8.72f*u-.16f)*grow;
   R cool=ramp(.49,.10,u),hot=ramp(.70,1.02,u);
   if(i<7)cool*=.36f;
   V co=blend(blend({214,223,218},{229,219,209},ramp(.35,.72,u)),jade,cool);
   co=blend(co,coral,hot);
   R pulse=alt?(bell(t-1.33f-lag,.47f)*bell(i-12,2.3f)+bell(t-3.91f-lag,.69f)*bell(i-16,3.5f)+bell(t-7.92f-lag,.56f)*bell(i-18,2.6f)):
        bell(i-(-3+22*ramp(.27f,3.65f,t)),1.38f)*(1-ramp(3.52f,4.64f,t));
   V finalC=blend({114,183,156},{179,216,195},ramp(.40,.70,u));
   co=blend(co,finalC,.86f*c);
   panel[d][i]={height,hot,cool,pulse,co};
  }
 }
}
// Layered diffuse body and clear-coat softboxes. Occlusion uses the actual heights of adjacent columns.
V shade(V p,V n,const Bar &bar,R ao,R local,R g,R high){
 V eyeDir=norm(eye-p);
 V halfL=norm(light+eyeDir),halfR=norm(rim+eyeDir);
 R Y=cut(n.y);
 R diff=.783f+.082f*Y+.178f*cut(dot(n,light))+.084f*cut(dot(n,rim))+.047f*local;
 diff*=1-.25f*ao;
 V color=bar.paint*diff;
 color=color+V{-.9f,1.f,2.7f}*(1-cut(dot(n,light)));
 R fres=powf(1-cut(dot(n,eyeDir)),3);
 R k=powf(cut(dot(n,halfL)),32)*.56f+powf(cut(dot(n,halfR)),37)*.35f;
 V refl=n*(2*dot(eyeDir,n))-eyeDir;
 R lx=(refl.x-.52f)+.008f*p.x,ly=refl.y,lz=refl.z;
 k+=.48f*bell(lx,.102f)*ramp(-.5f,.06f,ly);
 k+=.50f*bell(refl.x+.71f,.09f)*ramp(-.3f,.19f,ly);
 k+=.52f*bell(ly-.44f,.17f)*ramp(-.38f,.2f,-lz);
 k+=(.27f+.05f*bar.playing)*fres;
 k+=g*.18f+high*.057f+bar.playing*(.26f+.16f*Y);
 k+=Y*.075f*(1+cosf(p.x*.42f+2*p.z/3-4*az));
 color=blend(color,edge,k*(1-.60f*ao));
 return color;
}
constexpr int D=5,M=D*4;
R ca[M],sa[M];
void prepare(){
 for(int i=0;i<M;i++){
  R a=(i/D+(i%D)*1.f/(D-1))*(pi/2);
  ca[i]=cosf(a);sa[i]=sinf(a);
 }
}
void column(int d,int i){
 R cx=i-11.5f,cz=(4.5f-d)*1.59f;
 auto bar=panel[d][i];R h=bar.H;
 R rx=.431f,rz=.661f,rad=.153f;
 R H=min(h*.46f,.175f),X[2]={neighbor(d,i-1),neighbor(d,i+1)},Z[2]={neighbor(d+1,i),neighbor(d-1,i)};
 Pixel ring[2][M];
 int m=0;
 auto add=[&](R y,R r,R b,R ny,R highlight=0.f){
  int id=m&1;
  for(int k=0;k<M;k++){
   bool right=(k/D==0||k/D==3),front=k/D<2;
   R u=ca[k],w=sa[k];
   V p={cx+(right?1:-1)*(rx-rad)+r*u,y,cz+(front?1:-1)*(rz-rad)+r*w};
   V n={u*b,ny,w*b};
   R F=y-.05f;
   R AoX=ramp(-1.48f,.70f,X[right]-F),AoZ=ramp(-1.68f,.76f,Z[front]-F);
   R ao=(.54f+.26f*(1-ny))*(AoX*(.13f+.72f*u*u)+AoZ*(.11f+.76f*w*w));
   ao=ao*(1-.52f*ny)+(.46f+.31f*(1-ny))*bell(y,.49f);
   ao=ao*(.72f+.28f*ramp(.06f,1.5f,h));
   ring[id][k]=proj(p,shade(p,n,bar,cut(ao),y/h,highlight,ny));
  }
  if(m)for(int k=0;k<M;k++){int l=(k+1)%M;
   q(ring[1-id][k],ring[1-id][l],ring[id][l],ring[id][k]);}
  m++;
 };
 add(0,rad,1,0);
 add((h-H)*.17f,rad,1,0);
 add((h-H)*.48f,rad,1,0);
 add((h-H)*.77f,rad,1,0);
 add(h-H,rad,1,0);
 for(int v=1;v<=4;v++){
  R phi=v*pi/8,si=sinf(phi),co=cosf(phi);
  add(h-H+H*si,rad*co,co,si,si*(1-si)*4);
 }
 V center={cx,h,cz};Pixel cap=proj(center,shade(center,{0,1,0},bar,.012f,1,0,1));
 for(int k=0;k<M;k++)tri(cap,ring[0][k],ring[0][(k+1)%M]);
}
void platform(){
 // Soft-edged shadow catcher under a bevelled porcelain plinth.
 auto shadeAt=[](R x,R z){
   V center={x,-.26f,z};Pixel p=proj(center,snow);
   R dx=max(0.f,abs(x-.26f)-13.48f),dz=max(0.f,abs(z+.09f)-9.56f);
   R c=dx*dx+dz*dz;
   R edge=1-ramp(.6f,11.f,c);
   R w=.20f*expf(-c*1.85f)+.093f*expf(-c*.23f);
   V bg={238,242,238};
   int px=int(p.x),py=int(p.y);
   if(px>=0&&px<width&&py>=0&&py<height){
     int idx=(py*width+px)*3;
     bg=V{(R)image[idx],(R)image[idx+1],(R)image[idx+2]};
   }
   p.color=blend(bg,{78,107,101},w*edge);return p;
 };
 Pixel lines[2][93];for(int j=0;j<=70;j++){
   for(int i=0;i<=92;i++)lines[j%2][i]=shadeAt((i-46)*.39f,(j-35)*.39f);
   if(j)for(int i=1;i<=92;i++)q(lines[j%2][i-1],lines[j%2][i],lines[1-j%2][i],lines[1-j%2][i-1]);
 }
 Pixel band[2][M];int m=0;
 auto tier=[&](R y,R rr,V col){
   int b=m%2;
   for(int k=0;k<M;k++){
    bool right=k/D==0||k/D==3,front=k/D<2;
    auto color=col+V{1,1,1}*(3*ca[k]+4*sa[k]);
    band[b][k]=proj({(right?1:-1)*13.22f+rr*ca[k],y,(front?1:-1)*9.27f+rr*sa[k]},color);
   }
   if(m)for(int k=0;k<M;k++){int l=(k+1)%M;q(band[1-b][k],band[1-b][l],band[b][l],band[b][k]);}
   m++;
 };
 tier(-.245f,.411f,{156,176,166});tier(-.213f,.461f,{191,203,196});
 tier(-.048f,.461f,{218,226,218});tier(-.01f,.415f,{249,252,248});tier(0,.35f,{245,248,241});
 auto ctr=proj({0,0,0},{242,248,243});
 for(int k=0;k<M;k++)tri(ctr,band[0][k],band[0][(k+1)%M]);
 // Two scales of ambient occlusion on the ground, driven by the pillars' footprint.
 for(int d=0;d<10;d++)for(int i=0;i<24;i++){
   R x=i-11.5f,z=(4.5f-d)*1.59f;
   auto bar=panel[d][i];R w=ramp(.02f,1.1f,bar.H);
   Pixel a[2][4];
   for(int j=0;j<3;j++){
    R wx[]={.62f,.46f,.33f},wz[]={.91f,.73f,.53f};
    V cc=blend({239,244,238},blend({80,92,82},bar.paint,.19f),(.19f*j+.052f)*(w*.61f+.39f));
    for(int k=0;k<4;k++)a[j%2][k]=proj({x+((k==1||k==2)?wx[j]:-wx[j])+.055f*(2-j),.008f,z+(k>=2?wz[j]:-wz[j])-.038f*(2-j)},cc);
    if(j)for(int k=0;k<4;k++){int l=(k+1)%4;q(a[1-j%2][k],a[1-j%2][l],a[j%2][l],a[j%2][k]);}
   }
  }
 axes();
}
void output(){
 if(SS==1){fwrite(image.data(),1,image.size(),stdout);return;}
 static vector<unsigned char> out(1080*1920*3);
 for(int y=0;y<1920;y++)for(int x=0;x<1080;x++){
  int p=(y*2*width+2*x)*3,r=width*3;
  for(int i=0;i<3;i++)out[(y*1080+x)*3+i]=(image[p+i]+image[p+3+i]+image[p+r+i]+image[p+3+r+i]+2)>>2;
 }
 if(fwrite(out.data(),1,out.size(),stdout)!=out.size())exit(3);
}
int main(int argc,char **argv){
 if(argc<5)return 2;
 bool alt=atoi(argv[1]);int first=atoi(argv[2]),N=atoi(argv[3]);SS=atoi(argv[4]);
 width=SS*1080;height=SS*1920;image.resize(width*height*3);depth.resize(width*height);
 load();prepare();init();auto bg=image;
 for(int frame=first;frame<first+N;frame++){
  image=bg;fill(depth.begin(),depth.end(),-1e6f);
  R t=frame/60.f;camera(t,alt);animate(t,alt);platform();
  for(int d=9;d>=0;d--)for(int i=0;i<24;i++)column(d,i);
  output();
 }
}
