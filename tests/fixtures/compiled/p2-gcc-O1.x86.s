	.file	"a2.c"
	.text
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC6:
	.string	"traccia %.10f %g %e\n"
.LC14:
	.string	"media %f %.3f\n"
.LC18:
	.string	"%.6f %.6f %.6f\n"
.LC19:
	.string	"%d %u %ld\n"
.LC20:
	.string	"max %.2f %d\n"
	.text
	.globl	main
	.type	main, @function
main:
.LFB25:
	.cfi_startproc
	endbr64
	pushq	%rbp
	.cfi_def_cfa_offset 16
	.cfi_offset 6, -16
	pushq	%rbx
	.cfi_def_cfa_offset 24
	.cfi_offset 3, -24
	subq	$40, %rsp
	.cfi_def_cfa_offset 64
	leaq	b(%rip), %r9
	leaq	a(%rip), %rdi
	movq	%rdi, %r8
	movq	%r9, %rsi
	movl	$0, %ecx
	movsd	.LC4(%rip), %xmm4
	movsd	.LC0(%rip), %xmm3
	movsd	.LC5(%rip), %xmm5
	jmp	.L2
.L3:
	movsd	%xmm0, (%rsi,%rax,8)
	addq	$1, %rax
	cmpq	$12, %rax
	je	.L25
.L4:
	pxor	%xmm0, %xmm0
	cvtsi2sdl	%eax, %xmm0
	mulsd	%xmm4, %xmm0
	addsd	%xmm2, %xmm0
	movsd	%xmm0, (%r8,%rax,8)
	movapd	%xmm3, %xmm0
	cmpl	%eax, %ecx
	je	.L3
	leal	(%r10,%rax), %edx
	pxor	%xmm1, %xmm1
	cvtsi2sdl	%edx, %xmm1
	movapd	%xmm5, %xmm0
	divsd	%xmm1, %xmm0
	jmp	.L3
.L25:
	addl	$1, %ecx
	addq	$96, %rsi
	addq	$96, %r8
	cmpl	$12, %ecx
	je	.L26
.L2:
	movl	$0, %eax
	pxor	%xmm2, %xmm2
	cvtsi2sdl	%ecx, %xmm2
	leal	1(%rcx), %r10d
	jmp	.L4
.L26:
	leaq	c(%rip), %r10
	leaq	1152+a(%rip), %rbx
	movq	%r10, %r11
	leaq	1248(%r9), %r8
.L5:
	leaq	1152(%r9), %rcx
	movq	%r11, %rsi
.L9:
	leaq	-1152(%rcx), %rax
	movq	%rdi, %rdx
	pxor	%xmm1, %xmm1
.L6:
	movsd	(%rdx), %xmm0
	mulsd	(%rax), %xmm0
	addsd	%xmm0, %xmm1
	addq	$8, %rdx
	addq	$96, %rax
	cmpq	%rcx, %rax
	jne	.L6
	movsd	%xmm1, (%rsi)
	addq	$8, %rsi
	addq	$8, %rcx
	cmpq	%r8, %rcx
	jne	.L9
	addq	$96, %rdi
	addq	$96, %r11
	cmpq	%rbx, %rdi
	jne	.L5
	leaq	1248+c(%rip), %rax
	pxor	%xmm0, %xmm0
.L10:
	addsd	(%r10), %xmm0
	addq	$104, %r10
	cmpq	%r10, %rax
	jne	.L10
	movsd	1144+c(%rip), %xmm2
	movsd	320+c(%rip), %xmm1
	leaq	.LC6(%rip), %rsi
	movl	$2, %edi
	movl	$3, %eax
	call	__printf_chk@PLT
	movl	$0x3fc00000, (%rsp)
	movl	$0x40100000, 4(%rsp)
	movl	$0xc0400000, 8(%rsp)
	movl	$0x40800000, 12(%rsp)
	movl	$0x40a40000, 16(%rsp)
	movl	$0x3dcccccd, 20(%rsp)
	movl	$0x40e00000, 24(%rsp)
	movl	$30, %eax
	movsd	.LC0(%rip), %xmm1
	movapd	%xmm1, %xmm3
	movsd	.LC4(%rip), %xmm2
.L11:
	movapd	%xmm3, %xmm0
	divsd	%xmm1, %xmm0
	addsd	%xmm0, %xmm1
	mulsd	%xmm2, %xmm1
	subl	$1, %eax
	jne	.L11
	movq	%rsp, %rbx
	leaq	28(%rsp), %rbp
	movq	%rbx, %rax
	pxor	%xmm0, %xmm0
.L12:
	addss	(%rax), %xmm0
	addq	$4, %rax
	cmpq	%rax, %rbp
	jne	.L12
	divss	.LC13(%rip), %xmm0
	cvtss2sd	%xmm0, %xmm0
	leaq	.LC14(%rip), %rsi
	movl	$2, %edi
	movl	$2, %eax
	call	__printf_chk@PLT
	movsd	.LC15(%rip), %xmm2
	movsd	.LC16(%rip), %xmm1
	movsd	.LC17(%rip), %xmm0
	leaq	.LC18(%rip), %rsi
	movl	$2, %edi
	movl	$3, %eax
	call	__printf_chk@PLT
	movq	$-7, %r8
	movl	$-294967296, %ecx
	movl	$3, %edx
	leaq	.LC19(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movsd	.LC3(%rip), %xmm0
.L14:
	pxor	%xmm1, %xmm1
	cvtss2sd	(%rbx), %xmm1
	maxsd	%xmm0, %xmm1
	movapd	%xmm1, %xmm0
	addq	$4, %rbx
	cmpq	%rbp, %rbx
	jne	.L14
	movl	$0, %edx
	leaq	.LC20(%rip), %rsi
	movl	$2, %edi
	movl	$1, %eax
	call	__printf_chk@PLT
	movl	$0, %eax
	addq	$40, %rsp
	.cfi_def_cfa_offset 24
	popq	%rbx
	.cfi_def_cfa_offset 16
	popq	%rbp
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE25:
	.size	main, .-main
	.local	c
	.comm	c,1152,32
	.local	b
	.comm	b,1152,32
	.local	a
	.comm	a,1152,32
	.section	.rodata.cst8,"aM",@progbits,8
	.align 8
.LC0:
	.long	0
	.long	1073741824
	.align 8
.LC3:
	.long	-2013235812
	.long	-29891524
	.align 8
.LC4:
	.long	0
	.long	1071644672
	.align 8
.LC5:
	.long	0
	.long	1072693248
	.section	.rodata.cst4,"aM",@progbits,4
	.align 4
.LC13:
	.long	1088421888
	.section	.rodata.cst8
	.align 8
.LC15:
	.long	0
	.long	-1073217536
	.align 8
.LC16:
	.long	1719614413
	.long	1073127582
	.align 8
.LC17:
	.long	987388755
	.long	1074351192
	.ident	"GCC: (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0"
	.section	.note.GNU-stack,"",@progbits
	.section	.note.gnu.property,"a"
	.align 8
	.long	1f - 0f
	.long	4f - 1f
	.long	5
0:
	.string	"GNU"
1:
	.align 8
	.long	0xc0000002
	.long	3f - 2f
2:
	.long	0x3
3:
	.align 8
4:
