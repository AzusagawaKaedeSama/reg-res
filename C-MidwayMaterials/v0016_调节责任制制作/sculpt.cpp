#include <cstdio>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cstdlib>
using namespace std;
using F=double;
F sat(F x){return clamp(x,0.,1.);}
F sm(F x){x=sat(x);return x*x*(3-2*x);}
F gauss(F x){return exp(-x*x);}
struct Col{
 F r,g,b;
 Col operator+(Col k)const{return {r+k.r,g+k.g,b+k.b};}
 Col operator*(F k)const{return {r*k,g*k,b*k};}
};
Col mix(Col a,Col b,F t){return a*(1-t)+b*t;}
struct P{F x,y;};
struct Proj {
 F a,b,c,d,f,h,D;
 P at(F x,F y,F z){
  F u=a*x-b*z,v=b*x+a*z,w=f/(D-v*c-y*d);
  return {540+u*w,h-((y-6.0)*c-v*d)*w};
 }
} cam;
const int S=2,W=1080*S,H=1110*S,top=398;
vector<unsigned char> pic(3*W*H);
void quad(P a,P b,P c,P d,Col low,Col high){
 P p[]={a,b,c,d,a};
 F m=1e6,M=-1e6;
 for(auto &q:p){q.x*=S;q.y=(q.y-top)*S;m=min(m,q.y);M=max(M,q.y);}
 for(int i=max(0,int(ceil(m-.5)));i<min(H,int(ceil(M-.5)));i++){
  F y=i+.5,x1=1e9,x2=-1e9;
  for(int k=0;k<4;k++)if((p[k].y<=y)!=(p[k+1].y<=y)){
    F x=p[k].x+(p[k+1].x-p[k].x)*(y-p[k].y)/(p[k+1].y-p[k].y);x1=min(x,x1);x2=max(x,x2);
  }
  Col j=mix(high,low,(y-m)/(M-m));int end=min(W,int(ceil(x2-.5)));
  unsigned char r=sat(j.r/255)*255,g=sat(j.g/255)*255,b1=sat(j.b/255)*255;
  for(int k=max(0,int(ceil(x1-.5)));k<end;k++){int idx=(i*W+k)*3;pic[idx]=r;pic[idx+1]=g;pic[idx+2]=b1;}
 }
}
void plane(F x,F z,F w,F l,Col k,F y=0){quad(cam.at(x,y,z),cam.at(x+w,y,z),cam.at(x+w,y,z+l),cam.at(x,y,z+l),k,k);}
struct Bar{int i,q;F x,z,h,tone,shine,dist;};
void block(Bar B,bool mirror){
 F x=B.x,z=B.z,h=B.h,s=B.shine,t=B.tone;
 Col steel={8,38,44},jade={22,203,159},bronze={250,106,38},milk={221,255,243},gold={255,231,145};
 F l=.17+.8*abs(t);
 Col base=mix({82,139,152},t<0?jade:bronze,l),rim=mix(milk,gold,sat(t*1.5));
 F fac=mirror?.16:1.;
 F glint=.45*gauss((x+4*z-17*cam.b)*.16)+.15*gauss((x-7+2*z)/6);
 Col face=mix(base,rim,s*.49+glint*.21)*fac;
 F wx=.421,wz=.92,Y=mirror?-h:h,bevel=mirror?-.11:.11;
 P low[4],up[4],lip[4];
 for(int k=0;k<4;k++){
  int u=(k==1||k==2)?1:-1,v=k>=2?1:-1;
  low[k]=cam.at(x+u*wx,0,z+v*wz);
  up[k]=cam.at(x+u*wx,Y-bevel,z+v*wz);
  lip[k]=cam.at(x+u*(wx-.075),Y,z+v*(wz-.085));
 }
 int L=cam.b>0?1:3,R=(L+1)%4;
 Col dark=mix(steel,base,.20);
 if(!mirror){
  quad(low[L],low[R],up[R],up[L],dark*.56,face*(.43+glint*.27));
  quad(low[2],low[3],up[3],up[2],dark*.69,face*(.72+glint*.44));
  quad(up[2],up[3],lip[3],lip[2],face,rim*(.68+s*.43));
  quad(up[L],up[R],lip[R],lip[L],face*.64,rim*.93);
  quad(lip[0],lip[1],lip[2],lip[3],mix(face,rim,.24+.20*s),mix(face,rim,.60+glint*.48));
  F off=cam.b>0?wx:-wx;
  quad(cam.at(x+off,.1,z+wz),cam.at(x+off*.91,.1,z+wz),cam.at(x+off*.91,Y-.09,z+wz),cam.at(x+off,Y-.09,z+wz),dark*.77,mix(face,rim,.62));
  if(B.q==8||B.i==47){
   F m=Y-.45;
   quad(cam.at(x-wx,m,z+wz),cam.at(x+wx,m,z+wz),cam.at(x+wx,m+.08,z+wz),cam.at(x-wx,m+.08,z+wz),face*.41,face*.66);
  }
 }else{
  quad(low[L],low[R],up[R],up[L],Col{4,21,28},face*.67+steel*.45);
  quad(low[2],low[3],up[3],up[2],Col{4,21,28},face+steel*.53);
 }
}
F values[48],green[48],amber[48];
int main(int argc,char**argv){
 bool shift=atoi(argv[1]);int start=atoi(argv[2]),n=atoi(argv[3]);F g=0,r=0;
 for(int i=0;i<48;i++){if(scanf("%lf",&values[i])!=1)return 1;F hr=(i+.5)/2; g+=(green[i]=gauss((hr-12.7)/1.88)); r+=(amber[i]=gauss((hr-18.5)/1.93));}
 for(int j=start;j<start+n;j++){
  F t=j/60.,u=sat(t/(shift?13.2:7.1)),a=shift?-.66+.97*sm(u*.87+.08):.73-.63*sm(.07+u*.86);
  F elev=shift?.37+.40*sm(u):.76-.32*sm(u);
  cam={cos(a),sin(a),cos(elev),sin(elev),shift?1580-276*sm(u):1560-245*sm(u),982,79};
  for(int i=0;i<H;i++){
   F y=i*1./S+top;
   Col k=mix({6,23,32},{13,54,61},gauss((y-882)/384.)*sm((y-398)/125)*sm((1507-y)/130));
   for(int x=0;x<W;x++){int idx=3*(i*W+x);pic[idx]=k.r;pic[idx+1]=k.g;pic[idx+2]=k.b;}
  }
  vector<Bar> zOrder;
  F amt=shift?.35*sm((t-.42)/1.9)+.38*sm((t-2.63)/2.3)+.27*sm((t-5.75)/2.45):0;
  for(int i=0;i<48;i++)for(int q=0;q<9;q++){
   F x=i-23.5,z=(q-4)*2.03,hr=(i+.5)/2;
   F f=green[i]-amber[i]*g/r;
   F shape=(values[i]-.75)*35+2;
   F ht=shape+4.68*f*amt;
   F pop=shift?1:.38+.62*sm((t+.48-i*.036-q*.035)/1.34);
   F tone=(amber[i]-green[i])*(1-.62*amt);
   F shine=gauss((hr-(shift?18.5-amt*6.4:5+sm(t/3.15)*13.65))/1.04)*(.91-.72*sm((u-.5)*2));
   zOrder.push_back({i,q,x,z,ht*pop,tone,shine,x*cam.b+z*cam.a});
  }
  sort(zOrder.begin(),zOrder.end(),[](Bar a,Bar b){return a.dist<b.dist;});
  for(auto &B:zOrder)block(B,true);
  for(int i=-8;i<=8;i++)plane(i*6,-28,.037,60,{35,72,77});
  for(int i=-5;i<=5;i++)plane(-47,i*5,94,.038,{29,66,72});
  plane(-24.7,-9.6,49.4,19.3,{5,25,29});
  for(int i=0;i<=48;i++)plane(i-24.03,9.63,.06,i%12==0?1.05:i%2==0?.59:.28,{120,184,177});
  for(auto &B:zOrder)block(B,false);
  for(int i=0;i<H;i++){
    F t=sm(min(i,H-1-i)*1./(S*100));
    if(t>=1)continue;
    for(int x=0;x<W;x++){int idx=3*(i*W+x);pic[idx]=6+(pic[idx]-6)*t;pic[idx+1]=23+(pic[idx+1]-23)*t;pic[idx+2]=32+(pic[idx+2]-32)*t;}
  }
  if(fwrite(pic.data(),1,pic.size(),stdout)!=pic.size())return 4;
 }
}
