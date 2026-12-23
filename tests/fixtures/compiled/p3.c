#include <stdio.h>
#include <stdlib.h>
#include <string.h>
typedef int(*op)(int,int);
static int piu(int a,int b){return a+b;}static int meno(int a,int b){return a-b;}static int per(int a,int b){return a*b;}
static const char*nome(int g){switch(g){case 0:return"lunedi";case 1:return"martedi";case 2:return"mercoledi";case 3:return"giovedi";case 4:return"venerdi";case 5:return"sabato";case 6:return"domenica";default:return"?";}}
static int valore(int x){switch(x){case 1:return 10;case 2:return 22;case 3:return 37;case 4:return 41;case 5:return 58;case 9:return 90;default:return -1;}}
static void scambia(int*a,int*b){int t=*a;*a=*b;*b=t;}
static void ordina(int*v,int s,int d){if(s>=d)return;int p=v[(s+d)/2],i=s,j=d;while(i<=j){while(v[i]<p)i++;while(v[j]>p)j--;if(i<=j)scambia(&v[i++],&v[j--]);}ordina(v,s,j);ordina(v,i,d);}
union u{unsigned i;unsigned char b[4];};struct p{char c;short s;int i;long l;double d;};
int main(void){op f[3]={piu,meno,per};for(int i=0;i<3;i++)printf("%d ",f[i](12,5));for(int i=-1;i<8;i++)printf("%s ",nome(i));for(int i=0;i<11;i++)printf("%d ",valore(i));puts("");
int v[20];unsigned r=12345;for(int i=0;i<20;i++){r=r*1103515245u+12345u;v[i]=(int)(r>>16&1023)-500;}ordina(v,0,19);for(int i=0;i<20;i++)printf("%d%c",v[i],i==19?'\n':' ');
union u x;x.i=0x01020304;printf("%d %zu %zu\n",x.b[0],sizeof(struct p),sizeof x);struct p q={'a',-3,100000,-5000000000L,2.5},w=q;w.i++;printf("%c %hd %d %ld %.1f\n",w.c,w.s,w.i,w.l,w.d);
unsigned long h=14695981039346656037UL;for(const char*s="impronta";*s;s++)h=(h^(unsigned char)*s)*1099511628211UL;printf("%lx %lu %d\n",h,h%1000003,(int)(h>>60));
int neg=-17;printf("%d %d %d %u %d\n",neg/4,neg%4,neg>>2,(unsigned)neg>>28,~neg);long long z=1;for(int i=0;i<62;i++)z=z*3%1000000007;printf("%lld\n",z);return 3;}
