	.file	"a1.c"
	.intel_syntax noprefix
	.text
	.type	fib, @function
fib:
.LFB40:
	.cfi_startproc
	push	r12
	.cfi_def_cfa_offset 16
	.cfi_offset 12, -16
	xor	r12d, r12d
	push	rbp
	.cfi_def_cfa_offset 24
	.cfi_offset 6, -24
	mov	ebp, edi
	push	rbx
	.cfi_def_cfa_offset 32
	.cfi_offset 3, -32
	mov	ebx, edi
.L3:
	cmp	ebp, 1
	jle	.L2
	lea	edi, -1[rbp]
	sub	ebp, 2
	call	fib
	add	r12d, eax
	jmp	.L3
.L2:
	mov	eax, ebx
	shr	eax
	imul	eax, eax, -2
	add	eax, ebx
	pop	rbx
	.cfi_def_cfa_offset 24
	pop	rbp
	.cfi_def_cfa_offset 16
	add	eax, r12d
	pop	r12
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE40:
	.size	fib, .-fib
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC0:
	.string	"abracadabra"
.LC1:
	.string	"%d "
.LC2:
	.string	"\nsomma %d fatt %ld fib %d conta %d\n"
.LC3:
	.string	" mondo"
.LC4:
	.string	"%s %zu %d\n"
	.section	.text.startup,"ax",@progbits
	.globl	main
	.type	main, @function
main:
.LFB42:
	.cfi_startproc
	endbr64
	push	r13
	.cfi_def_cfa_offset 16
	.cfi_offset 13, -16
	push	r12
	.cfi_def_cfa_offset 24
	.cfi_offset 12, -24
	push	rbp
	.cfi_def_cfa_offset 32
	.cfi_offset 6, -32
	xor	ebp, ebp
	push	rbx
	.cfi_def_cfa_offset 40
	.cfi_offset 3, -40
	xor	ebx, ebx
	sub	rsp, 72
	.cfi_def_cfa_offset 112
.L7:
	mov	edi, 16
	mov	r12, rbx
	call	malloc@PLT
	mov	rbx, rax
	mov	eax, ebp
	imul	eax, ebp
	inc	ebp
	mov	QWORD PTR 8[rbx], r12
	mov	DWORD PTR [rbx], eax
	cmp	ebp, 8
	jne	.L7
	mov	r12, rbx
	xor	ebp, ebp
	lea	r13, .LC1[rip]
.L8:
	test	r12, r12
	je	.L19
	mov	edx, DWORD PTR [r12]
	mov	rsi, r13
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
	add	ebp, DWORD PTR [r12]
	mov	r12, QWORD PTR 8[r12]
	jmp	.L8
.L19:
	xor	r9d, r9d
	lea	rax, .LC0[rip]
.L10:
	mov	dl, BYTE PTR [rax]
	test	dl, dl
	je	.L20
	cmp	dl, 97
	jne	.L11
	inc	r9d
.L11:
	inc	rax
	jmp	.L10
.L20:
	mov	edi, 17
	mov	edx, 15
	mov	ecx, 1
	call	fib
	mov	r8d, eax
.L13:
	imul	rcx, rdx
	dec	rdx
	cmp	rdx, 1
	jne	.L13
	mov	edx, ebp
	lea	rsi, .LC2[rip]
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
.L14:
	test	rbx, rbx
	je	.L21
	mov	r12, QWORD PTR 8[rbx]
	mov	rdi, rbx
	call	free@PLT
	mov	rbx, r12
	jmp	.L14
.L21:
	mov	rbx, rsp
	mov	edx, 64
	lea	rsi, .LC3[rip]
	mov	DWORD PTR [rsp], 1868654947
	mov	rdi, rbx
	mov	BYTE PTR 4[rsp], 0
	call	__strcat_chk@PLT
	mov	rdi, rbx
	call	strlen@PLT
	mov	rdx, rbx
	or	r8d, -1
	lea	rsi, .LC4[rip]
	mov	rcx, rax
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
	add	rsp, 72
	.cfi_def_cfa_offset 40
	mov	eax, ebp
	pop	rbx
	.cfi_def_cfa_offset 32
	and	eax, 63
	pop	rbp
	.cfi_def_cfa_offset 24
	pop	r12
	.cfi_def_cfa_offset 16
	pop	r13
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE42:
	.size	main, .-main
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
