	.file	"a3.c"
	.text
	.type	piu, @function
piu:
.LFB53:
	.cfi_startproc
	endbr64
	leal	(%rdi,%rsi), %eax
	ret
	.cfi_endproc
.LFE53:
	.size	piu, .-piu
	.type	meno, @function
meno:
.LFB54:
	.cfi_startproc
	endbr64
	movl	%edi, %eax
	subl	%esi, %eax
	ret
	.cfi_endproc
.LFE54:
	.size	meno, .-meno
	.type	per, @function
per:
.LFB55:
	.cfi_startproc
	endbr64
	movl	%edi, %eax
	imull	%esi, %eax
	ret
	.cfi_endproc
.LFE55:
	.size	per, .-per
	.type	ordina, @function
ordina:
.LFB59:
	.cfi_startproc
	cmpl	%edx, %esi
	jge	.L22
	pushq	%r12
	.cfi_def_cfa_offset 16
	.cfi_offset 12, -16
	pushq	%rbp
	.cfi_def_cfa_offset 24
	.cfi_offset 6, -24
	pushq	%rbx
	.cfi_def_cfa_offset 32
	.cfi_offset 3, -32
	movq	%rdi, %rbp
	movl	%esi, %r10d
	movl	%edx, %r12d
	leal	(%rsi,%rdx), %edx
	movl	%edx, %eax
	shrl	$31, %eax
	addl	%edx, %eax
	sarl	%eax
	cltq
	movl	(%rdi,%rax,4), %esi
	movl	%r12d, %edx
	movl	%r10d, %ebx
	jmp	.L10
.L15:
	subl	$1, %edx
	addl	$1, %ebx
	movl	%edi, (%r9)
	movl	%ecx, (%r8)
	jmp	.L10
.L11:
	movl	%r10d, %esi
	movq	%rbp, %rdi
	call	ordina
	movl	%r12d, %edx
	movl	%ebx, %esi
	movq	%rbp, %rdi
	call	ordina
	popq	%rbx
	.cfi_remember_state
	.cfi_def_cfa_offset 24
	popq	%rbp
	.cfi_def_cfa_offset 16
	popq	%r12
	.cfi_def_cfa_offset 8
	ret
.L25:
	.cfi_restore_state
	movslq	%edx, %rax
	leaq	0(%rbp,%rax,4), %r8
	movl	(%r8), %edi
	cmpl	%edi, %esi
	jge	.L15
.L14:
	movslq	%edx, %rax
	leaq	-4(%rbp,%rax,4), %rax
.L9:
	subl	$1, %edx
	movq	%rax, %r8
	subq	$4, %rax
	movl	4(%rax), %edi
	cmpl	%esi, %edi
	jg	.L9
.L8:
	cmpl	%ebx, %edx
	jge	.L15
.L10:
	cmpl	%edx, %ebx
	jg	.L11
	movslq	%ebx, %rax
	salq	$2, %rax
	leaq	0(%rbp,%rax), %r9
	movl	(%r9), %ecx
	leaq	4(%rbp,%rax), %rax
	cmpl	%ecx, %esi
	jle	.L25
.L7:
	addl	$1, %ebx
	movq	%rax, %rdi
	addq	$4, %rax
	movl	-4(%rax), %ecx
	cmpl	%esi, %ecx
	jl	.L7
	movq	%rdi, %r9
	movslq	%edx, %rax
	leaq	0(%rbp,%rax,4), %r8
	movl	(%r8), %edi
	cmpl	%edi, %esi
	jl	.L14
	jmp	.L8
.L22:
	.cfi_def_cfa_offset 8
	.cfi_restore 3
	.cfi_restore 6
	.cfi_restore 12
	ret
	.cfi_endproc
.LFE59:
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
	.string	"%lx %lu %d\n"
.LC14:
	.string	"%d %d %d %u %d\n"
.LC15:
	.string	"%lld\n"
.LC16:
	.string	"%d %zu %zu\n"
.LC18:
	.string	"%c %hd %d %ld %.1f\n"
	.text
	.globl	main
	.type	main, @function
main:
.LFB60:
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
	subq	$112, %rsp
	.cfi_def_cfa_offset 160
	leaq	piu(%rip), %rax
	movq	%rax, 80(%rsp)
	leaq	meno(%rip), %rax
	movq	%rax, 88(%rsp)
	leaq	per(%rip), %rax
	movq	%rax, 96(%rsp)
	leaq	80(%rsp), %rbx
	leaq	104(%rsp), %r12
	leaq	.LC1(%rip), %rbp
.L27:
	movl	$5, %esi
	movl	$12, %edi
	call	*(%rbx)
	movl	%eax, %edx
	movq	%rbp, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addq	$8, %rbx
	cmpq	%rbx, %r12
	jne	.L27
	leaq	.LC2(%rip), %rbp
	movq	%rbp, %rdx
	leaq	.LC3(%rip), %rbx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC4(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC5(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC6(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC7(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC8(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC9(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	leaq	.LC10(%rip), %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movq	%rbp, %rdx
	movq	%rbx, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	$0, %ebx
	leaq	.LC1(%rip), %r12
	movl	$-1, %r13d
	leaq	.L30(%rip), %rbp
	movl	$41, %r14d
	jmp	.L37
.L33:
	movl	$37, %edx
	jmp	.L32
.L31:
	movl	$58, %edx
.L32:
	movq	%r12, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addl	$1, %ebx
.L37:
	cmpl	$9, %ebx
	ja	.L28
	movl	%ebx, %eax
	movslq	0(%rbp,%rax,4), %rax
	addq	%rbp, %rax
	notrack jmp	*%rax
	.section	.rodata
	.align 4
	.align 4
.L30:
	.long	.L28-.L30
	.long	.L35-.L30
	.long	.L44-.L30
	.long	.L33-.L30
	.long	.L45-.L30
	.long	.L31-.L30
	.long	.L28-.L30
	.long	.L28-.L30
	.long	.L28-.L30
	.long	.L29-.L30
	.text
.L29:
	movl	$90, %edx
	jmp	.L32
.L28:
	movl	%r13d, %edx
.L34:
	movq	%r12, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addl	$1, %ebx
	cmpl	$11, %ebx
	jne	.L37
	leaq	.LC11(%rip), %rdi
	call	puts@PLT
	movq	%rsp, %rcx
	leaq	80(%rsp), %rsi
	movl	$12345, %edx
.L38:
	imull	$1103515245, %edx, %edx
	addl	$12345, %edx
	movl	%edx, %eax
	shrl	$16, %eax
	andl	$1023, %eax
	subl	$500, %eax
	movl	%eax, (%rcx)
	addq	$4, %rcx
	cmpq	%rcx, %rsi
	jne	.L38
	movq	%rsp, %rdi
	movl	$19, %edx
	movl	$0, %esi
	call	ordina
	movl	$0, %ebx
	leaq	.LC12(%rip), %rbp
	jmp	.L40
.L44:
	movl	$22, %edx
	jmp	.L34
.L53:
	movl	(%rsp,%rbx,4), %edx
	movl	$32, %ecx
	movq	%rbp, %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addq	$1, %rbx
.L40:
	cmpq	$19, %rbx
	jne	.L53
	movl	$10, %ecx
	movl	76(%rsp), %edx
	leaq	.LC12(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	$4, %r8d
	movl	$24, %ecx
	movl	$4, %edx
	leaq	.LC16(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movsd	.LC17(%rip), %xmm0
	movabsq	$-5000000000, %r9
	movl	$100001, %r8d
	movl	$-3, %ecx
	movl	$97, %edx
	leaq	.LC18(%rip), %rsi
	movl	$2, %edi
	movl	$1, %eax
	call	__printf_chk@PLT
	leaq	.LC0(%rip), %rax
	movabsq	$-3750763034362895579, %rsi
	movl	$105, %ecx
	movabsq	$1099511628211, %rdx
.L41:
	movzbl	%cl, %ecx
	xorq	%rsi, %rcx
	movq	%rcx, %rsi
	imulq	%rdx, %rsi
	addq	$1, %rax
	movzbl	(%rax), %ecx
	testb	%cl, %cl
	jne	.L41
	movabsq	$896011011859258473, %rdx
	movq	%rsi, %rax
	mulq	%rdx
	movq	%rsi, %rax
	subq	%rdx, %rax
	shrq	%rax
	addq	%rax, %rdx
	shrq	$19, %rdx
	imulq	$1000003, %rdx, %rax
	movq	%rsi, %rcx
	subq	%rax, %rcx
	movq	%rsi, %r8
	shrq	$60, %r8
	movq	%rsi, %rdx
	leaq	.LC13(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	subq	$8, %rsp
	.cfi_def_cfa_offset 168
	pushq	$16
	.cfi_def_cfa_offset 176
	movl	$15, %r9d
	movl	$-5, %r8d
	movl	$-1, %ecx
	movl	$-4, %edx
	leaq	.LC14(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	addq	$16, %rsp
	.cfi_def_cfa_offset 160
	movl	$62, %esi
	movl	$1, %edx
	movabsq	$-8543223828751151131, %rdi
.L42:
	leaq	(%rdx,%rdx,2), %rcx
	movq	%rcx, %rax
	imulq	%rdi
	addq	%rcx, %rdx
	sarq	$29, %rdx
	movq	%rcx, %rax
	sarq	$63, %rax
	subq	%rax, %rdx
	imulq	$1000000007, %rdx, %rax
	subq	%rax, %rcx
	movq	%rcx, %rdx
	subl	$1, %esi
	jne	.L42
	leaq	.LC15(%rip), %rsi
	movl	$2, %edi
	movl	$0, %eax
	call	__printf_chk@PLT
	movl	$3, %eax
	addq	$112, %rsp
	.cfi_remember_state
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
.L35:
	.cfi_restore_state
	movl	$10, %edx
	jmp	.L32
.L45:
	movl	%r14d, %edx
	jmp	.L32
	.cfi_endproc
.LFE60:
	.size	main, .-main
	.section	.rodata.cst8,"aM",@progbits,8
	.align 8
.LC17:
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
