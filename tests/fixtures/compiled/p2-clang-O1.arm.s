	.text
	.file	"a2.c"
	.section	.rodata.cst8,"aM",@progbits,8
	.p2align	3, 0x0                          // -- Begin function main
.LCPI0_0:
	.xword	0x40094c583ada5b53              // double 3.1622776601683795
.LCPI0_1:
	.xword	0x3ff6a09e667f3bcd              // double 1.4142135623730951
.LCPI0_2:
	.xword	0xfe37e43c8800759c              // double -1.0000000000000001E+300
	.text
	.globl	main
	.p2align	2
	.type	main,@function
main:                                   // @main
	.cfi_startproc
// %bb.0:
	stp	x29, x30, [sp, #-32]!           // 16-byte Folded Spill
	.cfi_def_cfa_offset 32
	str	x19, [sp, #16]                  // 8-byte Folded Spill
	mov	x29, sp
	.cfi_def_cfa w29, 32
	.cfi_offset w19, -16
	.cfi_offset w30, -24
	.cfi_offset w29, -32
	fmov	d0, #0.50000000
	fmov	d1, #1.00000000
	mov	x10, xzr
	adrp	x8, a
	add	x8, x8, :lo12:a
	adrp	x9, b
	add	x9, x9, :lo12:b
	b	.LBB0_2
.LBB0_1:                                //   in Loop: Header=BB0_2 Depth=1
	cmp	x11, #12
	add	x8, x8, #96
	add	x9, x9, #96
	mov	x10, x11
	b.eq	.LBB0_6
.LBB0_2:                                // =>This Loop Header: Depth=1
                                        //     Child Loop BB0_4 Depth 2
	scvtf	d2, w10
	mov	x12, xzr
	add	x11, x10, #1
	b	.LBB0_4
.LBB0_3:                                //   in Loop: Header=BB0_4 Depth=2
	str	d3, [x9, x12, lsl #3]
	add	x12, x12, #1
	cmp	x12, #12
	b.eq	.LBB0_1
.LBB0_4:                                //   Parent Loop BB0_2 Depth=1
                                        // =>  This Inner Loop Header: Depth=2
	scvtf	d3, w12
	cmp	x10, x12
	fmadd	d4, d3, d0, d2
	fmov	d3, #2.00000000
	str	d4, [x8, x12, lsl #3]
	b.eq	.LBB0_3
// %bb.5:                               //   in Loop: Header=BB0_4 Depth=2
	add	w13, w10, w12
	add	w13, w13, #1
	scvtf	d3, w13
	fdiv	d3, d1, d3
	b	.LBB0_3
.LBB0_6:
	mov	x9, xzr
	adrp	x10, a
	add	x10, x10, :lo12:a
	adrp	x11, b
	add	x11, x11, :lo12:b
	mov	w12, #96                        // =0x60
	adrp	x8, c
	add	x8, x8, :lo12:c
.LBB0_7:                                // =>This Loop Header: Depth=1
                                        //     Child Loop BB0_8 Depth 2
                                        //       Child Loop BB0_9 Depth 3
	madd	x14, x9, x12, x8
	mov	x13, xzr
	mov	x15, x11
.LBB0_8:                                //   Parent Loop BB0_7 Depth=1
                                        // =>  This Loop Header: Depth=2
                                        //       Child Loop BB0_9 Depth 3
	movi	d0, #0000000000000000
	mov	x16, xzr
	mov	x17, x15
.LBB0_9:                                //   Parent Loop BB0_7 Depth=1
                                        //     Parent Loop BB0_8 Depth=2
                                        // =>    This Inner Loop Header: Depth=3
	ldr	d1, [x10, x16]
	ldr	d2, [x17], #96
	add	x16, x16, #8
	fmadd	d0, d1, d2, d0
	cmp	x16, #96
	b.ne	.LBB0_9
// %bb.10:                              //   in Loop: Header=BB0_8 Depth=2
	str	d0, [x14, x13, lsl #3]
	add	x13, x13, #1
	add	x15, x15, #8
	cmp	x13, #12
	b.ne	.LBB0_8
// %bb.11:                              //   in Loop: Header=BB0_7 Depth=1
	add	x9, x9, #1
	add	x10, x10, #96
	cmp	x9, #12
	b.ne	.LBB0_7
// %bb.12:
	movi	d0, #0000000000000000
	mov	x9, xzr
.LBB0_13:                               // =>This Inner Loop Header: Depth=1
	ldr	d1, [x8, x9]
	add	x9, x9, #104
	cmp	x9, #1248
	fadd	d0, d0, d1
	b.ne	.LBB0_13
// %bb.14:
	adrp	x8, c+320
	add	x8, x8, :lo12:c+320
	adrp	x0, .L.str
	add	x0, x0, :lo12:.L.str
	ldr	d1, [x8]
	ldr	d2, [x8, #824]
	bl	printf
	movi	d0, #0000000000000000
	mov	x8, xzr
	adrp	x19, .L__const.main.v
	add	x19, x19, :lo12:.L__const.main.v
.LBB0_15:                               // =>This Inner Loop Header: Depth=1
	ldr	s1, [x19, x8]
	add	x8, x8, #4
	cmp	x8, #28
	fadd	s0, s0, s1
	b.ne	.LBB0_15
// %bb.16:
	fmov	s1, #7.00000000
	fmov	d2, #2.00000000
	mov	w8, #30                         // =0x1e
	fmov	d3, #0.50000000
	fdiv	s0, s0, s1
	fmov	d1, #2.00000000
.LBB0_17:                               // =>This Inner Loop Header: Depth=1
	fdiv	d4, d2, d1
	subs	w8, w8, #1
	fadd	d1, d1, d4
	fmul	d1, d1, d3
	b.ne	.LBB0_17
// %bb.18:
	fcvt	d0, s0
	adrp	x0, .L.str.1
	add	x0, x0, :lo12:.L.str.1
	bl	printf
	adrp	x8, .LCPI0_0
	adrp	x9, .LCPI0_1
	fmov	d2, #-3.00000000
	ldr	d0, [x8, :lo12:.LCPI0_0]
	ldr	d1, [x9, :lo12:.LCPI0_1]
	adrp	x0, .L.str.2
	add	x0, x0, :lo12:.L.str.2
	bl	printf
	mov	w2, #10240                      // =0x2800
	adrp	x0, .L.str.3
	add	x0, x0, :lo12:.L.str.3
	mov	w1, #3                          // =0x3
	movk	w2, #61035, lsl #16
	mov	x3, #-7                         // =0xfffffffffffffff9
	bl	printf
	adrp	x8, .LCPI0_2
	ldr	d0, [x8, :lo12:.LCPI0_2]
	mov	x8, xzr
.LBB0_19:                               // =>This Inner Loop Header: Depth=1
	ldr	s1, [x19, x8]
	add	x8, x8, #4
	fcvt	d1, s1
	fcmp	d0, d1
	fcsel	d0, d1, d0, mi
	cmp	x8, #28
	b.ne	.LBB0_19
// %bb.20:
	adrp	x0, .L.str.4
	add	x0, x0, :lo12:.L.str.4
	mov	w1, wzr
	bl	printf
	mov	w0, wzr
	.cfi_def_cfa wsp, 32
	ldr	x19, [sp, #16]                  // 8-byte Folded Reload
	ldp	x29, x30, [sp], #32             // 16-byte Folded Reload
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end0:
	.size	main, .Lfunc_end0-main
	.cfi_endproc
                                        // -- End function
	.type	a,@object                       // @a
	.local	a
	.comm	a,1152,8
	.type	b,@object                       // @b
	.local	b
	.comm	b,1152,8
	.type	c,@object                       // @c
	.local	c
	.comm	c,1152,8
	.type	.L.str,@object                  // @.str
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str:
	.asciz	"traccia %.10f %g %e\n"
	.size	.L.str, 21

	.type	.L__const.main.v,@object        // @__const.main.v
	.section	.rodata,"a",@progbits
	.p2align	2, 0x0
.L__const.main.v:
	.word	0x3fc00000                      // float 1.5
	.word	0x40100000                      // float 2.25
	.word	0xc0400000                      // float -3
	.word	0x40800000                      // float 4
	.word	0x40a40000                      // float 5.125
	.word	0x3dcccccd                      // float 0.100000001
	.word	0x40e00000                      // float 7
	.size	.L__const.main.v, 28

	.type	.L.str.1,@object                // @.str.1
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str.1:
	.asciz	"media %f %.3f\n"
	.size	.L.str.1, 15

	.type	.L.str.2,@object                // @.str.2
.L.str.2:
	.asciz	"%.6f %.6f %.6f\n"
	.size	.L.str.2, 16

	.type	.L.str.3,@object                // @.str.3
.L.str.3:
	.asciz	"%d %u %ld\n"
	.size	.L.str.3, 11

	.type	.L.str.4,@object                // @.str.4
.L.str.4:
	.asciz	"max %.2f %d\n"
	.size	.L.str.4, 13

	.ident	"Ubuntu clang version 18.1.3 (1ubuntu1)"
	.section	".note.GNU-stack","",@progbits
	.addrsig
