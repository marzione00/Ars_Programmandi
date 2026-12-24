#include <stdio.h>
#include <string.h>
#include <stdlib.h>
struct nodo{int valore;struct nodo*prossimo;};
static struct nodo*aggiungi(struct nodo*t,int v){struct nodo*n=malloc(sizeof*n);n->valore=v;n->prossimo=t;return n;}
static long fatt(int n){return n<2?1:n*fatt(n-1);}
static int fib(int n){return n<2?n:fib(n-1)+fib(n-2);}
static int conta(const char*s,char c){int n=0;for(;*s;s++)if(*s==c)n++;return n;}
int main(void){struct nodo*l=NULL;for(int i=0;i<8;i++)l=aggiungi(l,i*i);int s=0;for(struct nodo*p=l;p;p=p->prossimo){printf("%d ",p->valore);s+=p->valore;}
printf("\nsomma %d fatt %ld fib %d conta %d\n",s,fatt(15),fib(17),conta("abracadabra",'a'));while(l){struct nodo*p=l->prossimo;free(l);l=p;}
char b[64];strcpy(b,"ciao");strcat(b," mondo");printf("%s %zu %d\n",b,strlen(b),strcmp("a","b"));return s&63;}
