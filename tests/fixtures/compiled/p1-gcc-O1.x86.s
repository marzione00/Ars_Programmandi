	.file	"a1.c"
	.text
	.type	fatt, @function
fatt:
.LFB54:
	.cfi_startproc
	movl	$1, %eax
	cmpl	$1, %edi
	jg	.L8
	ret
.L8:
	pushq	%rbx
	.cfi_def_cfa_offset 16
	.cfi_offset 3, -16
	movl	%edi, %ebx
	leal	-1(%rdi), %edi
	call	fatt
	movq	%rax, %rdx
	movslq	%ebx, %rax
	imulq	%rdx, %rax
	popq	%rbx
	.cfi_def_cfa_offset 8
	ret
	.cfi_endproc
.LFE54:
	.size	fatt, .-fatt
	.type	fib, @function
fib:
.LFB55:
	.cfi_startproc
	pushq	%rbp
	.cfi_def_cfa_offset 16
	.cfi_offset 6, -16
	pushq	%rbx
	.cfi_def_cfa_offset 24
	.cfi_offset 3, -24
	subq	$8, %rsp
	.cfi_def_cfa_offset 32
	movl	%edi, %ebx
	cmpl	$1, %edi
	jg	.L12
.L10:
	movl	%ebx, %eax
	addq	$8, %rsp
	.cfi_remember_state
	.cfi_def_cfa_offset 24
	popq	%rbx
	.cfi_def_cfa_offset 16
	popq	%rbp
	.cfi_def_cfa_offset 8
	ret
.L12:
	.cfi_restore_state
	leal	-1(%rdi), %edi
	call	fib
	movl	%eax, %ebp
	leal	-2(%rbx), %edi
	call	fib
	leal	0(%rbp,%rax), %ebx
	jmp	.L10
	.cfi_endproc
.LFE55:
	.size	fib, .-fib
	.section	.rodata.str1.1,"aMS",@progbits,1
.LC0:
	.string	"abracadabra"
.LC1:
	.string	"%d "
	.section	.rodata.str1.8,"aMS",@progbits,1
	.align 8
.LC2:
	.string	"\nsomma %d fatt %ld fib %d conta %d\n"
	.section	.rodata.str1.1
.LC3:
	.string	" mondo"
.LC4:
	.string	"%s %zu %d\n"
	.text
	.globl	main
	.type	main, @function
main:
.LFB57:
	.cfi_startproc
	endbr64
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
	subq	$64, %rsp
	.cfi_def_cfa_offset 112
	movl	$0, %ebp
	movl	$0, %ebx
.L14:
	movq	%rbx, %r12
	movl	$16, %edi
	call	malloc@PLT
	movq	%rax, %rbx
	movl	%ebp, %eax
	imull	%ebp, %eax
	movl	%eax, (%rbx)
	movq	%r12, 8(%rbx)
	addl	$1, %ebp
	cmpl	$8, %ebp
	jne	.L14
	movq	%rbx, %rbp
	movl	$0, %r13d
	leaq	.LC1(%rip), %r14
.L15:
	movl	0(%rbp), %edx
	movq	%r14, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addl	0(%rbp), %r13d
	movl	%r13d, %r12d
	movq	8(%rbp), %rbp
	testq	%rbp, %rbp
	jne	.L15
	leaq	.LC0(%rip), %rdx
	movl	$97, %eax
.L17:
	cmpb	$97, %al
	sete	%al
	movzbl	%al, %eax
	addl	%eax, %ebp
	addq	$1, %rdx
	movzbl	(%rdx), %eax
	testb	%al, %al
	jne	.L17
	movl	$17, %edi
	call	fib
	movl	%eax, %r13d
	movl	$15, %edi
	call	fatt
	movq	%rax, %rcx
	movl	%ebp, %r9d
	movl	%r13d, %r8d
	movl	%r12d, %edx
	leaq	.LC2(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
.L18:
	movq	%rbx, %rdi
	movq	8(%rbx), %rbx
	call	free@PLT
	testq	%rbx, %rbx
	jne	.L18
	movq	%rsp, %rbx
	movl	$1868654947, (%rsp)
	movb	$0, 4(%rsp)
	movl	$64, %edx
	leaq	.LC3(%rip), %rsi
	movq	%rbx, %rdi
	call	__strcat_chk@PLT
	movq	%rbx, %rdi
	call	strlen@PLT
	movq	%rax, %rcx
	movl	$-1, %r8d
	movq	%rbx, %rdx
	leaq	.LC4(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	%r12d, %eax
	andl	$63, %eax
	addq	$64, %rsp
	.cfi_def_cfa_offset 48
	popq	%rbx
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
	.cfi_endproc
.LFE57:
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
