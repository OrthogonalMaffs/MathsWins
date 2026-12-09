/* Exact equity of each of the 169 starting hands against one random hand.
 * For every five-card board (2,598,960) it ranks all 1,081 two-card hands and
 * counts, for each, the hands it beats and ties among the 990 that share no card
 * with it. `./rank cats` checks the evaluator against the known counts of
 * seven-card hands. `./rank N` does the boards whose lowest card is N (0-47);
 * sum the 48 outputs (wins, deals) per hand. See ../poker-ranking.md.
 * Build: gcc -O2 -o rank rank.c
 */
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
int main(int argc,char**argv){
  if(argc>1 && !strcmp(argv[1],"cats")){ u64 k[9]={0}; int c[7];
    for(c[0]=0;c[0]<52;c[0]++)for(c[1]=c[0]+1;c[1]<52;c[1]++)for(c[2]=c[1]+1;c[2]<52;c[2]++)for(c[3]=c[2]+1;c[3]<52;c[3]++)for(c[4]=c[3]+1;c[4]<52;c[4]++)for(c[5]=c[4]+1;c[5]<52;c[5]++)for(c[6]=c[5]+1;c[6]<52;c[6]++) k[eval7(c)>>26]++;
    for(int i=8;i>=0;i--) printf("%d %llu\n",i,k[i]); return 0; }
  int first=atoi(argv[1]);  // boards whose lowest card is `first`
  int b[5]; b[0]=first;
  for(b[1]=b[0]+1;b[1]<52;b[1]++)for(b[2]=b[1]+1;b[2]<52;b[2]++)for(b[3]=b[2]+1;b[3]<52;b[3]++)for(b[4]=b[3]+1;b[4]<52;b[4]++){
    int live[47],n=0,used[52]={0}; for(int i=0;i<5;i++)used[b[i]]=1; for(int i=0;i<52;i++) if(!used[i]) live[n++]=i;
    static u32 v[47][47], allv[1081], per[47][46]; int m=0; int h[7]; memcpy(h,b,sizeof b);
    for(int i=0;i<47;i++) for(int j=i+1;j<47;j++){ h[5]=live[i];h[6]=live[j]; u32 e=eval7(h); v[i][j]=v[j][i]=e; allv[m++]=e; }
    qsort(allv,1081,sizeof(u32),cmpu);
    for(int i=0;i<47;i++){ int k=0; for(int j=0;j<47;j++) if(j!=i) per[i][k++]=v[i][j]; qsort(per[i],46,sizeof(u32),cmpu); }
    for(int i=0;i<47;i++) for(int j=i+1;j<47;j++){ u32 e=v[i][j];
      int less=lower(allv,1081,e), eq=upper(allv,1081,e)-less-1;
      int ls=lower(per[i],46,e)+lower(per[j],46,e);
      int es=(upper(per[i],46,e)-lower(per[i],46,e)-1)+(upper(per[j],46,e)-lower(per[j],46,e)-1);
      int r1=live[i]>>2,r2=live[j]>>2,hi=r1>r2?r1:r2,lo=r1>r2?r2:r1,suited=(live[i]&3)==(live[j]&3);
      int cls= hi==lo? hi : suited? 13+hi*13+lo : 13+169+hi*13+lo;   // index into a sparse table
      static double W[13+169*2]; static u64 T[13+169*2];
      W[cls]+= (less-ls) + 0.5*(eq-es); T[cls]+=990;
      if(i==45&&j==46&&b[1]==48&&b[2]==49&&b[3]==50&&b[4]==51){ /* last board for this first card: print */
        const char*R="23456789TJQKA"; for(int c=0;c<13+169*2;c++) if(T[c]){ if(c<13) printf("%c%c %.1f %llu\n",R[c],R[c],W[c],T[c]); else { int s=c<13+169, x=(c-13)%169; printf("%c%c%c %.1f %llu\n",R[x/13],R[x%13],s?'s':'o',W[c],T[c]); } }
      }
    }
  }
  return 0;
}
