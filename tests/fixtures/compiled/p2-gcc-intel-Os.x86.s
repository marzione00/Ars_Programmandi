	.file	"a2.c"
	.intel_syntax noprefix
	.text
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC6:
	.string	"traccia %.10f %g %e\n"
.LC8:
	.string	"media %f %.3f\n"
.LC12:
	.string	"%.6f %.6f %.6f\n"
.LC13:
	.string	"%d %u %ld\n"
.LC14:
	.string	"max %.2f %d\n"
	.section	.text.startup,"ax",@progbits
	.globl	main
	.type	main, @function
main:
.LFB15:
	.cfi_startproc
	endbr64
	push	rbx
	.cfi_def_cfa_offset 16
	.cfi_offset 3, -16
	xor	ecx, ecx
	lea	rdi, a[rip]
	lea	r8, b[rip]
	sub	rsp, 32
	.cfi_def_cfa_offset 48
	movsd	xmm2, QWORD PTR .LC5[rip]
.L2:
	cvtsi2sd	xmm1, ecx
	mov	eax, ecx
	xor	edx, edx
	imul	rsi, rcx, 96
	inc	eax
.L4:
	cvtsi2sd	xmm0, edx
	mulsd	xmm0, QWORD PTR .LC4[rip]
	addsd	xmm0, xmm1
	movsd	QWORD PTR [rdi+rsi], xmm0
	movsd	xmm0, QWORD PTR .LC0[rip]
	cmp	edx, ecx
	je	.L3
	lea	r9d, [rax+rdx]
	movaps	xmm0, xmm2
	cvtsi2sd	xmm3, r9d
	divsd	xmm0, xmm3
.L3:
	inc	edx
	movsd	QWORD PTR [r8+rsi], xmm0
	add	rsi, 8
	cmp	edx, 12
	jne	.L4
	inc	rcx
	cmp	rcx, 12
	jne	.L2
	xor	edx, edx
.L5:
	xor	ecx, ecx
	lea	r9, [rdi+rdx]
.L9:
	lea	rsi, [r8+rcx]
	xor	eax, eax
	xorps	xmm0, xmm0
.L6:
	movsd	xmm1, QWORD PTR [r9+rax*8]
	mulsd	xmm1, QWORD PTR [rsi]
	inc	rax
	add	rsi, 96
	addsd	xmm0, xmm1
	cmp	rax, 12
	jne	.L6
	lea	rax, c[rip]
	lea	rsi, [rdx+rax]
	movsd	QWORD PTR [rsi+rcx], xmm0
	add	rcx, 8
	cmp	rcx, 96
	jne	.L9
	add	rdx, 96
	cmp	rdx, 1152
	jne	.L5
	lea	rdx, c[rip+1248]
	xorps	xmm0, xmm0
.L10:
	addsd	xmm0, QWORD PTR [rax]
	add	rax, 104
	cmp	rdx, rax
	jne	.L10
	movsd	xmm2, QWORD PTR c[rip+1144]
	movsd	xmm1, QWORD PTR c[rip+320]
	lea	rsi, .LC6[rip]
	mov	al, 3
	mov	edi, 2
	call	__printf_chk@PLT
	movss	xmm2, DWORD PTR .LC7[rip]
	movabs	rax, 4616189619124305920
	movsd	xmm1, QWORD PTR .LC0[rip]
	mov	QWORD PTR 4[rsp], rax
	movabs	rax, 4647714818671771648
	mov	QWORD PTR 12[rsp], rax
	movaps	xmm3, xmm1
	movabs	rax, 4453159313487429632
	mov	QWORD PTR 20[rsp], rax
	mov	eax, 30
	movss	DWORD PTR 28[rsp], xmm2
.L11:
	movaps	xmm0, xmm3
	divsd	xmm0, xmm1
	addsd	xmm1, xmm0
	mulsd	xmm1, QWORD PTR .LC4[rip]
	dec	eax
	jne	.L11
	xor	eax, eax
	xorps	xmm0, xmm0
	lea	rbx, 4[rsp]
.L12:
	addss	xmm0, DWORD PTR [rbx+rax*4]
	inc	rax
	cmp	rax, 7
	jne	.L12
	divss	xmm0, xmm2
	lea	rsi, .LC8[rip]
	mov	edi, 2
	mov	al, 2
	cvtss2sd	xmm0, xmm0
	call	__printf_chk@PLT
	mov	edi, 2
	mov	al, 3
	movsd	xmm0, QWORD PTR .LC11[rip]
	movsd	xmm2, QWORD PTR .LC9[rip]
	lea	rsi, .LC12[rip]
	movsd	xmm1, QWORD PTR .LC10[rip]
	call	__printf_chk@PLT
	mov	r8, -7
	xor	eax, eax
	mov	ecx, -294967296
	mov	edx, 3
	lea	rsi, .LC13[rip]
	mov	edi, 2
	call	__printf_chk@PLT
	movsd	xmm0, QWORD PTR .LC3[rip]
	xor	eax, eax
.L14:
	cvtss2sd	xmm1, DWORD PTR [rbx+rax*4]
	maxsd	xmm1, xmm0
	inc	rax
	movaps	xmm0, xmm1
	cmp	rax, 7
	jne	.L14
	xor	edx, edx
	lea	rsi, .LC14[rip]
	mov	edi, 2
	mov	al, 1
	call	__printf_chk@PLT
	add	rsp, 32
	.cfi_def_cfa_offset 16
	xor	eax, eax
	pop	rbx
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE15:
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
.LC7:
	.long	1088421888
	.section	.rodata.cst8
	.align 8
.LC9:
	.long	0
	.long	-1073217536
	.align 8
.LC10:
	.long	1719614413
	.long	1073127582
	.align 8
.LC11:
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
