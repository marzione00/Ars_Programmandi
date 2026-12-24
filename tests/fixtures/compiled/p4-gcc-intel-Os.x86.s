	.file	"a4.c"
	.intel_syntax noprefix
	.text
	.type	esci, @function
esci:
.LFB27:
	.cfi_startproc
	push	r15
	.cfi_def_cfa_offset 16
	.cfi_offset 15, -16
	movsx	r15, esi
	mov	eax, edx
	push	r14
	.cfi_def_cfa_offset 24
	.cfi_offset 14, -24
	push	r13
	.cfi_def_cfa_offset 32
	.cfi_offset 13, -32
	push	r12
	.cfi_def_cfa_offset 40
	.cfi_offset 12, -40
	movsx	r12, edi
	imul	rcx, r12, 10
	push	rbp
	.cfi_def_cfa_offset 48
	.cfi_offset 6, -48
	lea	rbp, griglia[rip]
	push	rbx
	.cfi_def_cfa_offset 56
	.cfi_offset 3, -56
	add	rcx, rbp
	add	rcx, r15
	sub	rsp, 24
	.cfi_def_cfa_offset 80
	mov	sil, BYTE PTR [rcx]
	cmp	sil, 69
	je	.L1
	cmp	sil, 46
	jne	.L3
	lea	eax, 1[rdx]
	mov	BYTE PTR [rcx], 111
	lea	rcx, d.0[rip]
	mov	r13, r12
	mov	DWORD PTR 4[rsp], eax
	mov	r14, r15
	lea	rbx, 32[rcx]
.L4:
	mov	esi, DWORD PTR 4[rcx]
	mov	edi, DWORD PTR [rcx]
	mov	QWORD PTR 8[rsp], rcx
	mov	edx, DWORD PTR 4[rsp]
	add	esi, r14d
	add	edi, r13d
	call	esci
	test	eax, eax
	jns	.L1
	mov	rcx, QWORD PTR 8[rsp]
	add	rcx, 8
	cmp	rcx, rbx
	jne	.L4
	imul	r12, r12, 10
	add	rbp, r12
	mov	BYTE PTR 0[rbp+r15], 32
.L3:
	or	eax, -1
.L1:
	add	rsp, 24
	.cfi_def_cfa_offset 56
	pop	rbx
	.cfi_def_cfa_offset 48
	pop	rbp
	.cfi_def_cfa_offset 40
	pop	r12
	.cfi_def_cfa_offset 32
	pop	r13
	.cfi_def_cfa_offset 24
	pop	r14
	.cfi_def_cfa_offset 16
	pop	r15
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE27:
	.size	esci, .-esci
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC0:
	.string	"123456789"
.LC1:
	.string	"passi %d\n"
.LC2:
	.string	"primi %d\n"
.LC3:
	.string	"%08x\n"
.LC4:
	.string	"%d %p %5d|%-5d|%05d|%x|%X|%o\n"
.LC5:
	.string	"sx"
.LC6:
	.string	"dx"
.LC7:
	.string	"duetre"
.LC8:
	.string	"uno"
.LC9:
	.string	"%s %.3s %10s|%-10s|\n"
.LC10:
	.string	"%d %d %d\n"
	.section	.text.startup,"ax",@progbits
	.globl	main
	.type	main, @function
main:
.LFB31:
	.cfi_startproc
	endbr64
	push	r13
	.cfi_def_cfa_offset 16
	.cfi_offset 13, -16
	xor	edx, edx
	mov	esi, 1
	mov	edi, 1
	push	r12
	.cfi_def_cfa_offset 24
	.cfi_offset 12, -24
	push	rbp
	.cfi_def_cfa_offset 32
	.cfi_offset 6, -32
	push	rbx
	.cfi_def_cfa_offset 40
	.cfi_offset 3, -40
	lea	rbx, griglia[rip]
	lea	rbp, 90[rbx]
	sub	rsp, 40
	.cfi_def_cfa_offset 80
	call	esci
	lea	rsi, .LC1[rip]
	mov	edi, 2
	mov	edx, eax
	xor	eax, eax
	call	__printf_chk@PLT
.L10:
	mov	rdi, rbx
	add	rbx, 10
	call	puts@PLT
	cmp	rbx, rbp
	jne	.L10
	xor	ebx, ebx
	xor	ecx, ecx
	xor	edx, edx
.L11:
	inc	ecx
	add	ebx, edx
	cmp	ecx, 500
	je	.L35
	xor	edx, edx
	mov	esi, 2
	cmp	ecx, 1
	je	.L11
.L13:
	mov	eax, esi
	imul	eax, esi
	cmp	ecx, eax
	jl	.L36
	mov	eax, ecx
	cdq
	idiv	esi
	test	edx, edx
	je	.L11
	inc	esi
	jmp	.L13
.L36:
	mov	edx, 1
	jmp	.L11
.L35:
	mov	edx, ebx
	lea	rsi, .LC2[rip]
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
	lea	rbp, 1[rsp]
	movabs	rax, 8387237877119152705
	movabs	rdx, 7450471248790975860
	mov	QWORD PTR 9[rsp], rdx
	mov	rdi, rbp
	movabs	rdx, 29680695574098543
	mov	QWORD PTR 1[rsp], rax
	movabs	rax, 7089066332610194535
	mov	QWORD PTR 24[rsp], rdx
	mov	QWORD PTR 16[rsp], rax
	call	strlen@PLT
	mov	rdx, rbp
	lea	rcx, 0[rbp+rax]
	sar	eax
	cdqe
	add	rax, rbp
.L16:
	dec	rcx
	cmp	rax, rdx
	je	.L37
	mov	sil, BYTE PTR [rdx]
	mov	dil, BYTE PTR [rcx]
	inc	rdx
	mov	BYTE PTR -1[rdx], dil
	mov	BYTE PTR [rcx], sil
	jmp	.L16
.L37:
	mov	rdi, rbp
	mov	r13, rbp
	call	puts@PLT
.L18:
	movsx	r12, BYTE PTR 0[r13]
	test	r12b, r12b
	je	.L38
	call	__ctype_b_loc@PLT
	mov	rax, QWORD PTR [rax]
	test	BYTE PTR 1[rax+r12*2], 1
	je	.L19
	call	__ctype_tolower_loc@PLT
	jmp	.L34
.L19:
	call	__ctype_toupper_loc@PLT
.L34:
	mov	rax, QWORD PTR [rax]
	inc	r13
	mov	al, BYTE PTR [rax+r12*4]
	mov	BYTE PTR -1[r13], al
	jmp	.L18
.L38:
	mov	rdi, rbp
	call	puts@PLT
	lea	rax, .LC0[rip]
	or	edx, -1
	lea	rsi, 9[rax]
.L23:
	movzx	ecx, BYTE PTR [rax]
	inc	rax
	xor	edx, ecx
	mov	ecx, 8
.L22:
	mov	edi, edx
	and	edx, 1
	neg	edx
	shr	edi
	and	edx, -306674912
	xor	edx, edi
	dec	ecx
	jne	.L22
	cmp	rax, rsi
	jne	.L23
	not	edx
	lea	rsi, .LC3[rip]
	mov	edi, 2
	xor	eax, eax
	call	__printf_chk@PLT
	mov	eax, 11
	mov	ecx, 1024
	xor	edx, edx
.L24:
	add	edx, ecx
	sar	ecx
	dec	eax
	jne	.L24
	push	8
	.cfi_def_cfa_offset 88
	mov	r9d, 42
	mov	r8d, 42
	xor	ecx, ecx
	push	255
	.cfi_def_cfa_offset 96
	lea	rsi, .LC4[rip]
	mov	edi, 2
	xor	eax, eax
	push	255
	.cfi_def_cfa_offset 104
	push	42
	.cfi_def_cfa_offset 112
	call	__printf_chk@PLT
	add	rsp, 32
	.cfi_def_cfa_offset 80
	xor	eax, eax
	lea	r9, .LC5[rip]
	lea	r8, .LC6[rip]
	lea	rcx, .LC7[rip]
	mov	edi, 2
	lea	rdx, .LC8[rip]
	lea	rsi, .LC9[rip]
	call	__printf_chk@PLT
	mov	r8d, 4
	xor	eax, eax
	mov	ecx, 127
	mov	edx, -32768
	lea	rsi, .LC10[rip]
	mov	edi, 2
	call	__printf_chk@PLT
	add	rsp, 40
	.cfi_def_cfa_offset 40
	mov	eax, ebx
	and	eax, 127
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
.LFE31:
	.size	main, .-main
	.section	.rodata
	.align 32
	.type	d.0, @object
	.size	d.0, 32
d.0:
	.long	0
	.long	1
	.long	1
	.long	0
	.long	0
	.long	-1
	.long	-1
	.long	0
	.data
	.align 32
	.type	griglia, @object
	.size	griglia, 90
griglia:
	.string	"#########"
	.string	"#..#....#"
	.string	"#.##.##.#"
	.string	"#....#..#"
	.string	"####.#.##"
	.string	"#....#..#"
	.string	"#.####.##"
	.string	"#......E#"
	.string	"#########"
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
