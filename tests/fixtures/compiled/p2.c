#include <stdio.h>
#include <math.h>
#define N 12
static double a[N][N],b[N][N],c[N][N];
static float media(const float*v,int n){float s=0;for(int i=0;i<n;i++)s+=v[i];return s/n;}
static double radice(double x){double r=x;for(int i=0;i<30;i++)r=(r+x/r)/2;return r;}
int main(void){for(int i=0;i<N;i++)for(int j=0;j<N;j++){a[i][j]=i+j*0.5;b[i][j]=i==j?2:1.0/(i+j+1);}
for(int i=0;i<N;i++)for(int j=0;j<N;j++){double s=0;for(int k=0;k<N;k++)s+=a[i][k]*b[k][j];c[i][j]=s;}
double t=0;for(int i=0;i<N;i++)t+=c[i][i];printf("traccia %.10f %g %e\n",t,c[3][4],c[11][11]);
float v[7]={1.5f,2.25f,-3,4,5.125f,0.1f,7};printf("media %f %.3f\n",media(v,7),radice(2));
printf("%.6f %.6f %.6f\n",sqrt(10.0),pow(2,0.5),floor(-2.5));int k=(int)3.99;unsigned u=(unsigned)4000000000.0;printf("%d %u %ld\n",k,u,(long)-7.9);
double m=-1e300;for(int i=0;i<7;i++)if(v[i]>m)m=v[i];printf("max %.2f %d\n",m,(0.1+0.2)==0.3);return 0;}
