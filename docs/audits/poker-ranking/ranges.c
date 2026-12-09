/* Uses the exact ranking (order.txt, strongest first) for Module 21's figures.
 *   ./ranges count 40            combinations in the top 40%
 *   ./ranges hv 48 29 40         exact equity of two cards (rank*4+suit, 2=0 .. A=12) against the top 40%
 *   ./ranges rr 40 t20 40000000  shover top 40% v caller top 20%: fold share exact, equity simulated
 *   ./ranges rr 40 QQ,KK,AA,AKs,AKo 40000000
 * Build: gcc -O2 -o ranges ranges.c -lm
 */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef unsigned int u32; typedef unsigned long long u64;
static inline int straight(u32 m){ for(int hi=12;hi>=4;hi--) if(((m>>(hi-4))&0x1F)==0x1F) return hi; if((m&0x100F)==0x100F) return 3; return -1; }
static inline u32 topn(u32 m,int n){ u32 r=0; for(int i=12;i>=0&&n;i--) if(m&(1u<<i)){r|=1u<<i;n--;} return r; }
static inline int hib(u32 m){ return 31-__builtin_clz(m); }
static u32 eval7(const int *c){ // card = rank*4+suit, rank 0..12 (2..A)
  u32 sm[4]={0,0,0,0}; int cnt[13]={0};
  for(int i=0;i<7;i++){ sm[c[i]&3]|=1u<<(c[i]>>2); cnt[c[i]>>2]++; }
  for(int s=0;s<4;s++) if(__builtin_popcount(sm[s])>=5){ int st=straight(sm[s]); if(st>=0) return (8u<<26)|st; return (5u<<26)|topn(sm[s],5); }
  u32 q=0,t=0,p=0,s1=0,all=0;
  for(int r=0;r<13;r++){ if(cnt[r]){ all|=1u<<r; if(cnt[r]==4)q|=1u<<r; else if(cnt[r]==3)t|=1u<<r; else if(cnt[r]==2)p|=1u<<r; else s1|=1u<<r; } }
  if(q){ int qr=hib(q); return (7u<<26)|(qr<<13)|(1u<<hib(all&~(1u<<qr))); }
  if(t){ int tr=hib(t); u32 rest=(t&~(1u<<tr))|p; if(rest) return (6u<<26)|(tr<<13)|(1u<<hib(rest)); }
  int st=straight(all); if(st>=0) return (4u<<26)|st;
  if(t){ int tr=hib(t); return (3u<<26)|(tr<<13)|topn(all&~(1u<<tr),2); }
  if(__builtin_popcount(p)>=2){ u32 two=topn(p,2); return (2u<<26)|(two<<13)|(1u<<hib(all&~two)); }
  if(p){ int pr=hib(p); return (1u<<26)|(pr<<13)|topn(all&~(1u<<pr),3); }
  return topn(all,5);
}
static int cmpu(const void*a,const void*b){ u32 x=*(const u32*)a,y=*(const u32*)b; return x<y?-1:x>y; }
static inline int lower(const u32*a,int n,u32 v){ int lo=0,hi=n; while(lo<hi){int m=(lo+hi)/2; if(a[m]<v)lo=m+1; else hi=m;} return lo; }
static inline int upper(const u32*a,int n,u32 v){ int lo=0,hi=n; while(lo<hi){int m=(lo+hi)/2; if(a[m]<=v)lo=m+1; else hi=m;} return lo; }

static int kinds_n; static char kinds[169][4];
static int parse(char c){ const char*R="23456789TJQKA"; return (int)(strchr(R,c)-R); }
static int build(const char names[][4], int n, int (*out)[2]){ int m=0; for(int k=0;k<n;k++){ int a=parse(names[k][0]), b=parse(names[k][1]); char t=names[k][2];
  for(int s1=0;s1<4;s1++)for(int s2=0;s2<4;s2++){ if(a==b){ if(s1>=s2) continue; } else if(t=='s'){ if(s1!=s2) continue; } else { if(s1==s2) continue; }
    out[m][0]=a*4+s1; out[m][1]=b*4+s2; m++; } } return m; }
static int toprange(double pct, int (*out)[2]){ char sel[169][4]; int n=0; double got=0; for(int k=0;k<kinds_n && got<pct/100*1326-1e-9;k++){ strcpy(sel[n++],kinds[k]); got+= strlen(kinds[k])==2?6: kinds[k][2]=='s'?4:12; } return build(sel,n,out); }
static int namedrange(const char*list, int (*out)[2]){ char sel[169][4]; int n=0; char buf[400]; strcpy(buf,list); for(char*t=strtok(buf,",");t;t=strtok(NULL,",")) strcpy(sel[n++],t); return build(sel,n,out); }
static u64 rs=88172645463325252ULL; static inline u64 rnd(void){ rs^=rs<<13; rs^=rs>>7; rs^=rs<<17; return rs; }
int main(int argc,char**argv){
  FILE*f=fopen("order.txt","r"); kinds_n=0; while(fscanf(f,"%3s",kinds[kinds_n])==1) kinds_n++; fclose(f);
  static int A[1326][2], B[1326][2];
  if(!strcmp(argv[1],"count")){ printf("%d\n", toprange(atof(argv[2]),A)); return 0; }
  if(!strcmp(argv[1],"hv")){ // exact: hero two cards against top pct
    int h0=atoi(argv[2]),h1=atoi(argv[3]); int n=toprange(atof(argv[4]),A); double w=0; u64 t=0; int c[7];
    for(int k=0;k<n;k++){ int o0=A[k][0],o1=A[k][1]; if(o0==h0||o0==h1||o1==h0||o1==h1) continue; int d[7];
      for(c[0]=0;c[0]<52;c[0]++){ if(c[0]==h0||c[0]==h1||c[0]==o0||c[0]==o1)continue; for(c[1]=c[0]+1;c[1]<52;c[1]++){ if(c[1]==h0||c[1]==h1||c[1]==o0||c[1]==o1)continue; for(c[2]=c[1]+1;c[2]<52;c[2]++){ if(c[2]==h0||c[2]==h1||c[2]==o0||c[2]==o1)continue; for(c[3]=c[2]+1;c[3]<52;c[3]++){ if(c[3]==h0||c[3]==h1||c[3]==o0||c[3]==o1)continue; for(c[4]=c[3]+1;c[4]<52;c[4]++){ if(c[4]==h0||c[4]==h1||c[4]==o0||c[4]==o1)continue;
        memcpy(d,c,5*sizeof(int)); d[5]=h0;d[6]=h1; u32 x=eval7(d); d[5]=o0;d[6]=o1; u32 y=eval7(d); w+= x>y?1: x==y?0.5:0; t++; }}}}} }
    printf("%.4f %llu combos_in_range %d\n",100*w/t,t,n); return 0; }
  if(!strcmp(argv[1],"rr")){ // shover top pct against a caller range: fold share exact, equity simulated
    int n=toprange(atof(argv[2]),A); int m= argv[3][0]=='t'? toprange(atof(argv[3]+1),B) : namedrange(argv[3],B); u64 N=strtoull(argv[4],0,10);
    u64 pairs=0; for(int i=0;i<n;i++)for(int j=0;j<m;j++) if(A[i][0]!=B[j][0]&&A[i][0]!=B[j][1]&&A[i][1]!=B[j][0]&&A[i][1]!=B[j][1]) pairs++;
    double call=(double)pairs/((double)n*1225); double w=0; u64 t=0; double w2=0;
    while(t<N){ int i=rnd()%n, j=rnd()%m; int s0=A[i][0],s1=A[i][1],c0=B[j][0],c1=B[j][1]; if(s0==c0||s0==c1||s1==c0||s1==c1) continue;
      int d[7],k=0; u64 used=(1ULL<<s0)|(1ULL<<s1)|(1ULL<<c0)|(1ULL<<c1); while(k<5){ int x=rnd()%52; if(used>>x&1) continue; used|=1ULL<<x; d[k++]=x; }
      d[5]=s0;d[6]=s1; u32 x=eval7(d); d[5]=c0;d[6]=c1; u32 y=eval7(d); double r= x>y?1: x==y?0.5:0; w+=r; w2+=r*r; t++; }
    double mean=w/t, sd=sqrt((w2/t-mean*mean)/t);
    printf("shover %d combos, caller %d combos; fold %.4f%%; shover equity when called %.4f%% (sd %.4f)\n",n,m,100*(1-call),100*mean,100*sd); return 0; }
  return 1;
}
