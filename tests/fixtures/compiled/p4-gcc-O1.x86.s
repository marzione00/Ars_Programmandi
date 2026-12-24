	.file	"a4.c"
	.text
	.type	esci, @function
esci:
.LFB39:
	.cfi_startproc
	pushq	%r14
	.cfi_def_cfa_offset 16
	.cfi_offset 14, -16
	pushq	%r13
	.cfi_def_cfa_offset 24
	.cfi_offset 13, -24
	pushq	%r12
	.cfi_def_cfa_offset 32
	.cfi_offset 12, -32
	pushq	%rbp
	.cfi_def_cfa_offset 40
	.cfi_offset 6, -40
	pushq	%rbx
	.cfi_def_cfa_offset 48
	.cfi_offset 3, -48
	movl	%edx, %r13d
	movslq	%esi, %rdx
	movslq	%edi, %rax
	leaq	(%rax,%rax,4), %rcx
	leaq	griglia(%rip), %rax
	leaq	(%rax,%rcx,2), %rax
	movzbl	(%rax,%rdx), %edx
	movl	%r13d, %eax
	cmpb	$69, %dl
	je	.L1
	movl	%edi, %ebp
	movl	%esi, %r12d
	cmpb	$46, %dl
	jne	.L5
	movslq	%esi, %rax
	leaq	griglia(%rip), %rdx
	leaq	(%rdx,%rcx,2), %rdx
	movb	$111, (%rdx,%rax)
	leaq	d.0(%rip), %rbx
	leaq	32(%rbx), %r14
	addl	$1, %r13d
	jmp	.L3
.L9:
	addq	$8, %rbx
	cmpq	%r14, %rbx
	je	.L8
.L3:
	movl	%r12d, %esi
	addl	4(%rbx), %esi
	movl	%ebp, %edi
	addl	(%rbx), %edi
	movl	%r13d, %edx
	call	esci
	testl	%eax, %eax
	js	.L9
	jmp	.L1
.L8:
	movslq	%r12d, %r12
	movslq	%ebp, %rbp
	leaq	0(%rbp,%rbp,4), %rdx
	leaq	griglia(%rip), %rax
	leaq	(%rax,%rdx,2), %rax
	movb	$32, (%rax,%r12)
	movl	$-1, %eax
.L1:
	popq	%rbx
	.cfi_remember_state
	.cfi_def_cfa_offset 40
	popq	%rbp
	.cfi_def_cfa_offset 32
	popq	%r12
	.cfi_def_cfa_offset 24
	popq	%r13
	.cfi_def_cfa_offset 16
	popq	%r14
	.cfi_def_cfa_offset 8
	ret
.L5:
	.cfi_restore_state
	movl	$-1, %eax
	jmp	.L1
	.cfi_endproc
.LFE39:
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
	.text
	.globl	main
	.type	main, @function
main:
.LFB43:
	.cfi_startproc
	endbr64
	pushq	%r13
	.cfi_def_cfa_offset 16
	.cfi_offset 13, -16
	pushq	%r12
	.cfi_def_cfa_offset 24
	.cfi_offset 12, -24
	pushq	%rbp
	.cfi_def_cfa_offset 32
	.cfi_offset 6, -32
	pushq	%rbx
	.cfi_def_cfa_offset 40
	.cfi_offset 3, -40
	subq	$40, %rsp
	.cfi_def_cfa_offset 80
	movl	$0, %edx
	movl	$1, %esi
	movl	$1, %edi
	call	esci
	movl	%eax, %edx
	leaq	.LC1(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	griglia(%rip), %rbx
	leaq	90(%rbx), %rbp
.L11:
	movq	%rbx, %rdi
	call	puts@PLT
	addq	$10, %rbx
	cmpq	%rbx, %rbp
	jne	.L11
	movl	$0, %ebx
	movl	$0, %esi
	movl	$0, %r8d
	movl	$1, %r9d
	jmp	.L17
.L13:
	addl	%edi, %ebx
	addl	$1, %esi
	cmpl	$500, %esi
	je	.L40
.L17:
	cmpl	$1, %esi
	jle	.L28
	cmpl	$3, %esi
	jle	.L29
	movl	%esi, %edi
	andl	$1, %edi
	je	.L13
	movl	$2, %ecx
.L14:
	addl	$1, %ecx
	movl	%ecx, %eax
	imull	%ecx, %eax
	cmpl	%esi, %eax
	jg	.L13
	movl	%esi, %eax
	cltd
	idivl	%ecx
	testl	%edx, %edx
	jne	.L14
	movl	%edx, %edi
	jmp	.L13
.L40:
	movl	%ebx, %edx
	leaq	.LC2(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movabsq	$8387237877119152705, %rax
	movabsq	$7450471248790975860, %rdx
	movq	%rax, (%rsp)
	movq	%rdx, 8(%rsp)
	movabsq	$7089066332610194535, %rax
	movabsq	$29680695574098543, %rdx
	movq	%rax, 15(%rsp)
	movq	%rdx, 23(%rsp)
	movq	%rsp, %rdi
	call	strlen@PLT
	movl	%eax, %r8d
	shrl	$31, %r8d
	addl	%eax, %r8d
	sarl	%r8d
	cmpl	$1, %eax
	jle	.L18
	movq	%rsp, %rdx
	cltq
	addq	%rdx, %rax
	movl	$0, %ecx
.L19:
	movzbl	(%rdx), %esi
	movzbl	-1(%rax), %edi
	movb	%dil, (%rdx)
	movb	%sil, -1(%rax)
	addl	$1, %ecx
	addq	$1, %rdx
	subq	$1, %rax
	cmpl	%r8d, %ecx
	jl	.L19
.L18:
	movq	%rsp, %rdi
	call	puts@PLT
	movzbl	(%rsp), %ebp
	testb	%bpl, %bpl
	je	.L20
	call	__ctype_b_loc@PLT
	movq	(%rax), %r13
	movq	%rsp, %r12
	jmp	.L23
.L21:
	call	__ctype_toupper_loc@PLT
	movq	(%rax), %rax
	movzbl	(%rax,%rbp,4), %eax
.L22:
	movb	%al, (%r12)
	addq	$1, %r12
	movzbl	(%r12), %ebp
	testb	%bpl, %bpl
	je	.L20
.L23:
	movsbq	%bpl, %rbp
	testb	$1, 1(%r13,%rbp,2)
	je	.L21
	call	__ctype_tolower_loc@PLT
	movq	(%rax), %rax
	movzbl	(%rax,%rbp,4), %eax
	jmp	.L22
.L20:
	movq	%rsp, %rdi
	call	puts@PLT
	movl	$-1, %eax
	leaq	.LC0(%rip), %rsi
	leaq	9(%rsi), %rdi
	jmp	.L25
.L42:
	cmpq	%rdi, %rsi
	je	.L41
.L25:
	addq	$1, %rsi
	movzbl	-1(%rsi), %edx
	xorl	%edx, %eax
	movl	$8, %edx
.L24:
	movl	%eax, %ecx
	shrl	%ecx
	andl	$1, %eax
	negl	%eax
	andl	$-306674912, %eax
	xorl	%ecx, %eax
	subl	$1, %edx
	jne	.L24
	jmp	.L42
.L41:
	notl	%eax
	movl	%eax, %edx
	leaq	.LC3(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	$11, %edx
	movl	$1024, %eax
	movl	$0, %esi
.L26:
	addl	%eax, %esi
	sarl	%eax
	subl	$1, %edx
	jne	.L26
	pushq	$8
	.cfi_def_cfa_offset 88
	pushq	$255
	.cfi_def_cfa_offset 96
	pushq	$255
	.cfi_def_cfa_offset 104
	pushq	$42
	.cfi_def_cfa_offset 112
	movl	$42, %r9d
	movl	$42, %r8d
	movl	$0, %ecx
	movl	%esi, %edx
	leaq	.LC4(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addq	$32, %rsp
	.cfi_def_cfa_offset 80
	leaq	.LC5(%rip), %r9
	leaq	.LC6(%rip), %r8
	leaq	.LC7(%rip), %rcx
	leaq	.LC8(%rip), %rdx
	leaq	.LC9(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	$4, %r8d
	movl	$127, %ecx
	movl	$-32768, %edx
	leaq	.LC10(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	%ebx, %eax
	andl	$127, %eax
	addq	$40, %rsp
	.cfi_remember_state
	.cfi_def_cfa_offset 40
	popq	%rbx
	.cfi_def_cfa_offset 32
	popq	%rbp
	.cfi_def_cfa_offset 24
	popq	%r12
	.cfi_def_cfa_offset 16
	popq	%r13
	.cfi_def_cfa_offset 8
	ret
.L28:
	.cfi_restore_state
	movl	%r8d, %eax
.L12:
	addl	%eax, %ebx
	addl	$1, %esi
	jmp	.L17
.L29:
	movl	%r9d, %eax
	jmp	.L12
	.cfi_endproc
.LFE43:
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
