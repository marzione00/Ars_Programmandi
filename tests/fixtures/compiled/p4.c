#include <stdio.h>
#include <string.h>
#include <ctype.h>
static char griglia[9][10]={"#########","#..#....#","#.##.##.#","#....#..#","####.#.##","#....#..#","#.####.##","#......E#","#########"};
static int esci(int y,int x,int n){if(griglia[y][x]=='E')return n;if(griglia[y][x]!='.')return -1;griglia[y][x]='o';static const int d[4][2]={{0,1},{1,0},{0,-1},{-1,0}};for(int k=0;k<4;k++){int r=esci(y+d[k][0],x+d[k][1],n+1);if(r>=0)return r;}griglia[y][x]=' ';return -1;}
static int primo(int n){if(n<2)return 0;for(int i=2;i*i<=n;i++)if(n%i==0)return 0;return 1;}
static void rovescia(char*s){int n=strlen(s);for(int i=0;i<n/2;i++){char t=s[i];s[i]=s[n-1-i];s[n-1-i]=t;}}
static unsigned crc(const unsigned char*p,int n){unsigned c=~0u;while(n--){c^=*p++;for(int k=0;k<8;k++)c=c>>1^(0xedb88320u&-(c&1));}return ~c;}
int main(void){printf("passi %d\n",esci(1,1,0));for(int i=0;i<9;i++)puts(griglia[i]);int n=0;for(int i=0;i<500;i++)n+=primo(i);printf("primi %d\n",n);
char s[]="Architettura degli Elaboratori";rovescia(s);printf("%s\n",s);for(char*p=s;*p;p++)*p=isupper(*p)?tolower(*p):toupper(*p);puts(s);printf("%08x\n",crc((const unsigned char*)"123456789",9));
int torri=0;void*nulla=0;for(int m=1<<10;m;m>>=1)torri+=m;printf("%d %p %5d|%-5d|%05d|%x|%X|%o\n",torri,nulla,42,42,42,255,255,8);printf("%s %.3s %10s|%-10s|\n","uno","duetre","dx","sx");
short a=32767;a++;signed char b=-128;b--;unsigned char c=250;c+=10;printf("%d %d %d\n",a,b,c);return n&127;}
