	.text
	.file	"a1.c"
	.globl	main                            // -- Begin function main
	.p2align	2
	.type	main,@function
main:                                   // @main
	.cfi_startproc
// %bb.0:
	sub	sp, sp, #112
	.cfi_def_cfa_offset 112
	stp	x29, x30, [sp, #64]             // 16-byte Folded Spill
	stp	x22, x21, [sp, #80]             // 16-byte Folded Spill
	stp	x20, x19, [sp, #96]             // 16-byte Folded Spill
	add	x29, sp, #64
	.cfi_def_cfa w29, 48
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w21, -24
	.cfi_offset w22, -32
	.cfi_offset w30, -40
	.cfi_offset w29, -48
	mov	x0, xzr
	mov	w19, wzr
.LBB0_1:                                // =>This Inner Loop Header: Depth=1
	mov	x21, x0
	mov	w0, #16                         // =0x10
	mul	w20, w19, w19
	bl	malloc
	add	w19, w19, #1
	str	w20, [x0]
	cmp	w19, #8
	str	x21, [x0, #8]
	b.ne	.LBB0_1
// %bb.2:
	mov	w19, wzr
	adrp	x20, .L.str
	add	x20, x20, :lo12:.L.str
	mov	x21, x0
	mov	x22, x0
.LBB0_3:                                // =>This Inner Loop Header: Depth=1
	ldr	w1, [x22]
	mov	x0, x20
	bl	printf
	ldr	w8, [x22]
	ldr	x22, [x22, #8]
	add	w19, w8, w19
	cbnz	x22, .LBB0_3
// %bb.4:
	mov	w0, #15                         // =0xf
	bl	fatt
	mov	x20, x0
	mov	w0, #17                         // =0x11
	bl	fib
	mov	w3, w0
	mov	w4, wzr
	adrp	x8, .L.str.2
	add	x8, x8, :lo12:.L.str.2
	b	.LBB0_7
.LBB0_5:                                //   in Loop: Header=BB0_7 Depth=1
	add	w4, w4, #1
.LBB0_6:                                //   in Loop: Header=BB0_7 Depth=1
	add	x8, x8, #1
.LBB0_7:                                // =>This Inner Loop Header: Depth=1
	ldrb	w9, [x8]
	cmp	w9, #97
	b.eq	.LBB0_5
// %bb.8:                               //   in Loop: Header=BB0_7 Depth=1
	cbnz	w9, .LBB0_6
// %bb.9:
	adrp	x0, .L.str.1
	add	x0, x0, :lo12:.L.str.1
	mov	w1, w19
	mov	x2, x20
	bl	printf
	mov	x0, x21
.LBB0_10:                               // =>This Inner Loop Header: Depth=1
	ldr	x20, [x0, #8]
	bl	free
	mov	x0, x20
	cbnz	x20, .LBB0_10
// %bb.11:
	mov	w8, #26979                      // =0x6963
	mov	x0, sp
	strb	wzr, [sp, #4]
	movk	w8, #28513, lsl #16
	mov	x20, sp
	str	w8, [sp]
	bl	strlen
	mov	w8, #27936                      // =0x6d20
	mov	w10, #25710                     // =0x646e
	add	x9, x20, x0
	movk	w8, #28271, lsl #16
	movk	w10, #111, lsl #16
	mov	x0, sp
	str	w8, [x9]
	stur	w10, [x9, #3]
	bl	strlen
	mov	x2, x0
	adrp	x0, .L.str.5
	add	x0, x0, :lo12:.L.str.5
	mov	x1, sp
	mov	w3, #-1                         // =0xffffffff
	bl	printf
	and	w0, w19, #0x3f
	.cfi_def_cfa wsp, 112
	ldp	x20, x19, [sp, #96]             // 16-byte Folded Reload
	ldp	x22, x21, [sp, #80]             // 16-byte Folded Reload
	ldp	x29, x30, [sp, #64]             // 16-byte Folded Reload
	add	sp, sp, #112
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w20
	.cfi_restore w21
	.cfi_restore w22
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end0:
	.size	main, .Lfunc_end0-main
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function fatt
	.type	fatt,@function
fatt:                                   // @fatt
	.cfi_startproc
// %bb.0:
	mov	w8, w0
	mov	w0, #1                          // =0x1
	mov	w8, w8
	cmp	w8, #2
	b.lt	.LBB1_2
.LBB1_1:                                // =>This Inner Loop Header: Depth=1
	mul	x0, x0, x8
	sub	x8, x8, #1
	cmp	w8, #2
	b.ge	.LBB1_1
.LBB1_2:
	ret
.Lfunc_end1:
	.size	fatt, .Lfunc_end1-fatt
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function fib
	.type	fib,@function
fib:                                    // @fib
	.cfi_startproc
// %bb.0:
	stp	x29, x30, [sp, #-32]!           // 16-byte Folded Spill
	.cfi_def_cfa_offset 32
	stp	x20, x19, [sp, #16]             // 16-byte Folded Spill
	mov	x29, sp
	.cfi_def_cfa w29, 32
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w30, -24
	.cfi_offset w29, -32
	mov	w19, wzr
	subs	w20, w0, #2
	b.lt	.LBB2_2
.LBB2_1:                                // =>This Inner Loop Header: Depth=1
	sub	w0, w0, #1
	bl	fib
	mov	w8, w0
	mov	w0, w20
	add	w19, w19, w8
	subs	w20, w0, #2
	b.ge	.LBB2_1
.LBB2_2:
	add	w0, w0, w19
	.cfi_def_cfa wsp, 32
	ldp	x20, x19, [sp, #16]             // 16-byte Folded Reload
	ldp	x29, x30, [sp], #32             // 16-byte Folded Reload
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w20
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end2:
	.size	fib, .Lfunc_end2-fib
	.cfi_endproc
                                        // -- End function
	.type	.L.str,@object                  // @.str
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str:
	.asciz	"%d "
	.size	.L.str, 4

	.type	.L.str.1,@object                // @.str.1
.L.str.1:
	.asciz	"\nsomma %d fatt %ld fib %d conta %d\n"
	.size	.L.str.1, 36

	.type	.L.str.2,@object                // @.str.2
.L.str.2:
	.asciz	"abracadabra"
	.size	.L.str.2, 12

	.type	.L.str.3,@object                // @.str.3
.L.str.3:
	.asciz	"ciao"
	.size	.L.str.3, 5

	.type	.L.str.4,@object                // @.str.4
.L.str.4:
	.asciz	" mondo"
	.size	.L.str.4, 7

	.type	.L.str.5,@object                // @.str.5
.L.str.5:
	.asciz	"%s %zu %d\n"
	.size	.L.str.5, 11

	.ident	"Ubuntu clang version 18.1.3 (1ubuntu1)"
	.section	".note.GNU-stack","",@progbits
	.addrsig
