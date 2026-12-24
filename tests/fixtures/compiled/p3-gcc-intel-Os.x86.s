	.file	"a3.c"
	.intel_syntax noprefix
	.text
	.type	piu, @function
piu:
.LFB38:
	.cfi_startproc
	endbr64
	lea	eax, [rdi+rsi]
	ret
	.cfi_endproc
.LFE38:
	.size	piu, .-piu
	.type	meno, @function
meno:
.LFB39:
	.cfi_startproc
	endbr64
	mov	eax, edi
	sub	eax, esi
	ret
	.cfi_endproc
.LFE39:
	.size	meno, .-meno
	.type	per, @function
per:
.LFB40:
	.cfi_startproc
	endbr64
	mov	eax, edi
	imul	eax, esi
	ret
	.cfi_endproc
.LFE40:
	.size	per, .-per
	.type	ordina, @function
ordina:
.LFB44:
	.cfi_startproc
	push	r13
	.cfi_def_cfa_offset 16
	.cfi_offset 13, -16
	mov	r13d, edx
	push	r12
	.cfi_def_cfa_offset 24
	.cfi_offset 12, -24
	mov	r12d, 2
	push	rbp
	.cfi_def_cfa_offset 32
	.cfi_offset 6, -32
	mov	rbp, rdi
	push	rbx
	.cfi_def_cfa_offset 40
	.cfi_offset 3, -40
	push	rcx
	.cfi_def_cfa_offset 48
.L11:
	cmp	esi, r13d
	jge	.L14
	lea	eax, [rsi+r13]
	mov	ebx, esi
	cdq
	idiv	r12d
	mov	edx, r13d
	cdqe
	mov	edi, DWORD PTR 0[rbp+rax*4]
.L6:
	cmp	ebx, edx
	jg	.L10
	movsx	rbx, ebx
.L7:
	mov	rax, rbx
	lea	rbx, 1[rbx]
	mov	r8d, DWORD PTR -4[rbp+rbx*4]
	cmp	r8d, edi
	jl	.L7
	movsx	rdx, edx
.L8:
	mov	rcx, rdx
	dec	rdx
	mov	r9d, DWORD PTR 4[rbp+rdx*4]
	cmp	r9d, edi
	jg	.L8
	mov	ebx, eax
	mov	edx, ecx
	cmp	eax, ecx
	jg	.L10
	mov	DWORD PTR 0[rbp+rax*4], r9d
	lea	edx, -1[rcx]
	lea	ebx, 1[rax]
	mov	DWORD PTR 0[rbp+rcx*4], r8d
	jmp	.L6
.L10:
	mov	rdi, rbp
	call	ordina
	mov	esi, ebx
	jmp	.L11
.L14:
	pop	rax
	.cfi_def_cfa_offset 40
	pop	rbx
	.cfi_def_cfa_offset 32
	pop	rbp
	.cfi_def_cfa_offset 24
	pop	r12
	.cfi_def_cfa_offset 16
	pop	r13
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE44:
	.size	ordina, .-ordina
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC0:
	.string	"impronta"
.LC1:
	.string	"%d "
.LC2:
	.string	"?"
.LC3:
	.string	"%s "
.LC4:
	.string	"lunedi"
.LC5:
	.string	"martedi"
.LC6:
	.string	"mercoledi"
.LC7:
	.string	"giovedi"
.LC8:
	.string	"venerdi"
.LC9:
	.string	"sabato"
.LC10:
	.string	"domenica"
.LC11:
	.string	""
.LC12:
	.string	"%d%c"
.LC13:
	.string	"%d %zu %zu\n"
.LC15:
	.string	"%c %hd %d %ld %.1f\n"
.LC16:
	.string	"%lx %lu %d\n"
.LC17:
	.string	"%d %d %d %u %d\n"
.LC18:
	.string	"%lld\n"
	.section	.text.startup,"ax",@progbits
	.globl	main
	.type	main, @function
main:
.LFB45:
	.cfi_startproc
	endbr64
	push	r12
	.cfi_def_cfa_offset 16
	.cfi_offset 12, -16
	lea	rax, piu[rip]
	push	rbp
	.cfi_def_cfa_offset 24
	.cfi_offset 6, -24
	lea	rbp, .LC1[rip]
	push	rbx
	.cfi_def_cfa_offset 32
	.cfi_offset 3, -32
	xor	ebx, ebx
	sub	rsp, 112
	.cfi_def_cfa_offset 144
	mov	QWORD PTR 8[rsp], rax
	lea	rax, meno[rip]
	mov	QWORD PTR 16[rsp], rax
	lea	rax, per[rip]
	mov	QWORD PTR 24[rsp], rax
.L18:
	mov	esi, 5
	mov	edi, 12
	call	[QWORD PTR 8[rsp+rbx*8]]
	mov	rsi, rbp
	mov	edi, 2
	inc	rbx
	mov	edx, eax
	xor	eax, eax
	call	__printf_chk@PLT
	cmp	rbx, 3
	jne	.L18
	lea	rbx, .LC3[rip]
	lea	r12, .LC2[rip]
	mov	edi, 2
	xor	eax, eax
	mov	rdx, r12
	mov	rsi, rbx
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC4[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC5[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC6[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC7[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC8[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC9[rip]
	call	__printf_chk@PLT
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	lea	rdx, .LC10[rip]
	call	__printf_chk@PLT
	mov	rdx, r12
	mov	rsi, rbx
	mov	edi, 2
	xor	eax, eax
	or	ebx, -1
	lea	r12, CSWTCH.10[rip]
	call	__printf_chk@PLT
	or	edx, -1
.L19:
	mov	rsi, rbp
	mov	edi, 2
	xor	eax, eax
	inc	ebx
	call	__printf_chk@PLT
	cmp	ebx, 10
	je	.L36
	or	edx, -1
	cmp	ebx, 9
	je	.L19
	mov	eax, ebx
	movsx	edx, BYTE PTR [r12+rax]
	jmp	.L19
.L36:
	lea	rdi, .LC11[rip]
	lea	rbp, 32[rsp]
	call	puts@PLT
	xor	ecx, ecx
	mov	edx, 12345
.L22:
	imul	edx, edx, 1103515245
	add	edx, 12345
	mov	eax, edx
	shr	eax, 16
	and	eax, 1023
	sub	eax, 500
	mov	DWORD PTR 0[rbp+rcx*4], eax
	inc	rcx
	cmp	rcx, 20
	jne	.L22
	mov	edx, 19
	xor	esi, esi
	mov	rdi, rbp
	xor	ebx, ebx
	call	ordina
	lea	r12, .LC12[rip]
.L24:
	cmp	rbx, 19
	mov	eax, 10
	mov	edx, DWORD PTR 0[rbp+rbx*4]
	mov	rsi, r12
	mov	ecx, 32
	mov	edi, 2
	cmove	ecx, eax
	xor	eax, eax
	inc	rbx
	call	__printf_chk@PLT
	cmp	rbx, 20
	jne	.L24
	mov	r8d, 4
	mov	ecx, 24
	xor	eax, eax
	mov	edx, 4
	lea	rsi, .LC13[rip]
	mov	edi, 2
	call	__printf_chk@PLT
	movsd	xmm0, QWORD PTR .LC14[rip]
	mov	al, 1
	mov	ecx, -3
	mov	edx, 97
	lea	rsi, .LC15[rip]
	mov	edi, 2
	movabs	r9, -5000000000
	mov	r8d, 100001
	call	__printf_chk@PLT
	lea	rdx, .LC0[rip]
	movabs	rsi, -3750763034362895579
	movabs	rcx, 1099511628211
.L25:
	movzx	eax, BYTE PTR [rdx]
	test	al, al
	je	.L37
	xor	rsi, rax
	inc	rdx
	imul	rsi, rcx
	jmp	.L25
.L37:
	mov	edi, 1000003
	mov	rax, rsi
	xor	edx, edx
	mov	r8, rsi
	div	rdi
	shr	r8, 60
	mov	edi, 2
	xor	eax, eax
	mov	rcx, rdx
	mov	rdx, rsi
	lea	rsi, .LC16[rip]
	call	__printf_chk@PLT
	or	ecx, -1
	mov	edx, -4
	lea	rsi, .LC17[rip]
	push	rax
	.cfi_def_cfa_offset 152
	mov	r9d, 15
	mov	r8d, -5
	xor	eax, eax
	push	16
	.cfi_def_cfa_offset 160
	mov	edi, 2
	call	__printf_chk@PLT
	pop	rdx
	.cfi_def_cfa_offset 152
	mov	esi, 1000000007
	pop	rcx
	.cfi_def_cfa_offset 144
	mov	edx, 1
	mov	ecx, 62
.L27:
	lea	rax, [rdx+rdx*2]
	cqo
	idiv	rsi
	dec	ecx
	jne	.L27
	lea	rsi, .LC18[rip]
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
	add	rsp, 112
	.cfi_def_cfa_offset 32
	mov	eax, 3
	pop	rbx
	.cfi_def_cfa_offset 24
	pop	rbp
	.cfi_def_cfa_offset 16
	pop	r12
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE45:
	.size	main, .-main
	.section	.rodata
	.align 8
	.type	CSWTCH.10, @object
	.size	CSWTCH.10, 9
CSWTCH.10:
	.byte	10
	.byte	22
	.byte	37
	.byte	41
	.byte	58
	.byte	-1
	.byte	-1
	.byte	-1
	.byte	90
	.section	.rodata.cst8,"aM",@progbits,8
	.align 8
.LC14:
	.long	0
	.long	1074003968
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
