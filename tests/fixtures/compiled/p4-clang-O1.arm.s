	.text
	.file	"a4.c"
	.globl	main                            // -- Begin function main
	.p2align	2
	.type	main,@function
main:                                   // @main
	.cfi_startproc
// %bb.0:
	sub	sp, sp, #96
	.cfi_def_cfa_offset 96
	stp	x29, x30, [sp, #48]             // 16-byte Folded Spill
	stp	x22, x21, [sp, #64]             // 16-byte Folded Spill
	stp	x20, x19, [sp, #80]             // 16-byte Folded Spill
	add	x29, sp, #48
	.cfi_def_cfa w29, 48
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w21, -24
	.cfi_offset w22, -32
	.cfi_offset w30, -40
	.cfi_offset w29, -48
	mov	w0, #1                          // =0x1
	mov	w1, #1                          // =0x1
	mov	w2, wzr
	bl	esci
	mov	w1, w0
	adrp	x0, .L.str
	add	x0, x0, :lo12:.L.str
	bl	printf
	mov	x19, xzr
	adrp	x20, griglia
	add	x20, x20, :lo12:griglia
.LBB0_1:                                // =>This Inner Loop Header: Depth=1
	add	x0, x20, x19
	bl	puts
	add	x19, x19, #10
	cmp	x19, #90
	b.ne	.LBB0_1
// %bb.2:
	mov	w19, wzr
	mov	w8, wzr
	b	.LBB0_5
.LBB0_3:                                //   in Loop: Header=BB0_5 Depth=1
	mov	w9, wzr
.LBB0_4:                                //   in Loop: Header=BB0_5 Depth=1
	add	w8, w8, #1
	add	w19, w9, w19
	cmp	w8, #500
	b.eq	.LBB0_11
.LBB0_5:                                // =>This Loop Header: Depth=1
                                        //     Child Loop BB0_9 Depth 2
	cmp	w8, #2
	b.lo	.LBB0_3
// %bb.6:                               //   in Loop: Header=BB0_5 Depth=1
	cmp	w8, #4
	cset	w9, lo
	b.lo	.LBB0_4
// %bb.7:                               //   in Loop: Header=BB0_5 Depth=1
	tbz	w8, #0, .LBB0_4
// %bb.8:                               //   in Loop: Header=BB0_5 Depth=1
	mov	w10, #3                         // =0x3
.LBB0_9:                                //   Parent Loop BB0_5 Depth=1
                                        // =>  This Inner Loop Header: Depth=2
	mul	w9, w10, w10
	cmp	w9, w8
	cset	w9, hi
	b.hi	.LBB0_4
// %bb.10:                              //   in Loop: Header=BB0_9 Depth=2
	udiv	w11, w8, w10
	msub	w11, w11, w10, w8
	add	w10, w10, #1
	cbnz	w11, .LBB0_9
	b	.LBB0_4
.LBB0_11:
	adrp	x0, .L.str.1
	add	x0, x0, :lo12:.L.str.1
	mov	w1, w19
	bl	printf
	adrp	x8, .L__const.main.s
	add	x8, x8, :lo12:.L__const.main.s
	add	x0, sp, #16
	ldr	q0, [x8]
	ldur	q1, [x8, #15]
	add	x20, sp, #16
	str	q0, [sp, #16]
	stur	q1, [sp, #31]
	bl	strlen
	cmp	w0, #2
	b.lt	.LBB0_14
// %bb.12:
	add	x9, x20, w0, uxtw
	ubfx	x8, x0, #1, #31
	sub	x9, x9, #1
.LBB0_13:                               // =>This Inner Loop Header: Depth=1
	ldrb	w10, [x9]
	ldrb	w11, [x20]
	subs	x8, x8, #1
	strb	w10, [x20], #1
	strb	w11, [x9], #-1
	b.ne	.LBB0_13
.LBB0_14:
	add	x0, sp, #16
	add	x22, sp, #16
	bl	puts
	ldrb	w20, [sp, #16]
	cbz	w20, .LBB0_20
// %bb.15:
	bl	__ctype_b_loc
	ldr	x21, [x0]
	orr	x22, x22, #0x1
	b	.LBB0_18
.LBB0_16:                               //   in Loop: Header=BB0_18 Depth=1
	bl	__ctype_toupper_loc
.LBB0_17:                               //   in Loop: Header=BB0_18 Depth=1
	ldr	x8, [x0]
	ldr	w8, [x8, w20, uxtw #2]
	ldrb	w20, [x22]
	sturb	w8, [x22, #-1]
	add	x22, x22, #1
	cbz	w20, .LBB0_20
.LBB0_18:                               // =>This Inner Loop Header: Depth=1
	ldrh	w8, [x21, w20, uxtw #1]
	tbz	w8, #8, .LBB0_16
// %bb.19:                              //   in Loop: Header=BB0_18 Depth=1
	bl	__ctype_tolower_loc
	b	.LBB0_17
.LBB0_20:
	add	x0, sp, #16
	bl	puts
	mov	w10, #33568                     // =0x8320
	adrp	x9, .L.str.4
	add	x9, x9, :lo12:.L.str.4
	mov	w8, #-1                         // =0xffffffff
	mov	w12, #8                         // =0x8
	movk	w10, #60856, lsl #16
.LBB0_21:                               // =>This Loop Header: Depth=1
                                        //     Child Loop BB0_22 Depth 2
	ldrb	w13, [x9]
	mov	w11, w12
	mov	w12, #8                         // =0x8
	eor	w8, w8, w13
.LBB0_22:                               //   Parent Loop BB0_21 Depth=1
                                        // =>  This Inner Loop Header: Depth=2
	sbfx	w13, w8, #0, #1
	subs	w12, w12, #1
	and	w13, w13, w10
	eor	w8, w13, w8, lsr #1
	b.ne	.LBB0_22
// %bb.23:                              //   in Loop: Header=BB0_21 Depth=1
	add	x9, x9, #1
	sub	w12, w11, #1
	cbnz	w11, .LBB0_21
// %bb.24:
	adrp	x0, .L.str.3
	add	x0, x0, :lo12:.L.str.3
	mvn	w1, w8
	bl	printf
	adrp	x0, .L.str.5
	add	x0, x0, :lo12:.L.str.5
	mov	w8, #8                          // =0x8
	mov	w1, #2047                       // =0x7ff
	mov	x2, xzr
	mov	w3, #42                         // =0x2a
	mov	w4, #42                         // =0x2a
	mov	w5, #42                         // =0x2a
	mov	w6, #255                        // =0xff
	mov	w7, #255                        // =0xff
	str	w8, [sp]
	bl	printf
	adrp	x0, .L.str.6
	add	x0, x0, :lo12:.L.str.6
	adrp	x1, .L.str.7
	add	x1, x1, :lo12:.L.str.7
	adrp	x2, .L.str.8
	add	x2, x2, :lo12:.L.str.8
	adrp	x3, .L.str.9
	add	x3, x3, :lo12:.L.str.9
	adrp	x4, .L.str.10
	add	x4, x4, :lo12:.L.str.10
	bl	printf
	adrp	x0, .L.str.11
	add	x0, x0, :lo12:.L.str.11
	mov	w1, #-32768                     // =0xffff8000
	mov	w2, #127                        // =0x7f
	mov	w3, #4                          // =0x4
	bl	printf
	and	w0, w19, #0x7f
	.cfi_def_cfa wsp, 96
	ldp	x20, x19, [sp, #80]             // 16-byte Folded Reload
	ldp	x22, x21, [sp, #64]             // 16-byte Folded Reload
	ldp	x29, x30, [sp, #48]             // 16-byte Folded Reload
	add	sp, sp, #96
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
	.p2align	2                               // -- Begin function esci
	.type	esci,@function
esci:                                   // @esci
	.cfi_startproc
// %bb.0:
	stp	x29, x30, [sp, #-80]!           // 16-byte Folded Spill
	.cfi_def_cfa_offset 80
	str	x25, [sp, #16]                  // 8-byte Folded Spill
	stp	x24, x23, [sp, #32]             // 16-byte Folded Spill
	stp	x22, x21, [sp, #48]             // 16-byte Folded Spill
	stp	x20, x19, [sp, #64]             // 16-byte Folded Spill
	mov	x29, sp
	.cfi_def_cfa w29, 80
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w21, -24
	.cfi_offset w22, -32
	.cfi_offset w23, -40
	.cfi_offset w24, -48
	.cfi_offset w25, -64
	.cfi_offset w30, -72
	.cfi_offset w29, -80
	mov	w8, #10                         // =0xa
	adrp	x9, griglia
	add	x9, x9, :lo12:griglia
	smaddl	x23, w0, w8, x9
	mov	w20, w2
	ldrb	w8, [x23, w1, sxtw]
	cmp	w8, #46
	b.eq	.LBB1_2
// %bb.1:
	cmp	w8, #69
	b.eq	.LBB1_10
	b	.LBB1_9
.LBB1_2:
	mov	w19, w1
	mov	w8, #111                        // =0x6f
	strb	w8, [x23, w1, sxtw]
	add	w1, w1, #1
	add	w2, w20, #1
	mov	w21, w0
	bl	esci
	mov	w22, w0
	tbnz	w0, #31, .LBB1_4
// %bb.3:
	mov	w8, wzr
	mov	w20, w22
	cbnz	w8, .LBB1_8
	b	.LBB1_10
.LBB1_4:
	mov	x8, xzr
	adrp	x24, esci.d+12
	add	x24, x24, :lo12:esci.d+12
.LBB1_5:                                // =>This Inner Loop Header: Depth=1
	mov	x25, x8
	cmp	x8, #3
	b.eq	.LBB1_7
// %bb.6:                               //   in Loop: Header=BB1_5 Depth=1
	ldp	w8, w9, [x24, #-4]
	add	w2, w20, #1
	add	w0, w8, w21
	add	w1, w9, w19
	bl	esci
	cmp	w0, #0
	add	x24, x24, #8
	add	x8, x25, #1
	csel	w22, w22, w0, lt
	tbnz	w0, #31, .LBB1_5
.LBB1_7:
	cmp	x25, #2
	cset	w8, hi
	mov	w20, w22
	cbz	w8, .LBB1_10
.LBB1_8:
	mov	w8, #32                         // =0x20
	strb	w8, [x23, w19, sxtw]
.LBB1_9:
	mov	w20, #-1                        // =0xffffffff
.LBB1_10:
	mov	w0, w20
	.cfi_def_cfa wsp, 80
	ldp	x20, x19, [sp, #64]             // 16-byte Folded Reload
	ldr	x25, [sp, #16]                  // 8-byte Folded Reload
	ldp	x22, x21, [sp, #48]             // 16-byte Folded Reload
	ldp	x24, x23, [sp, #32]             // 16-byte Folded Reload
	ldp	x29, x30, [sp], #80             // 16-byte Folded Reload
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w20
	.cfi_restore w21
	.cfi_restore w22
	.cfi_restore w23
	.cfi_restore w24
	.cfi_restore w25
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end1:
	.size	esci, .Lfunc_end1-esci
	.cfi_endproc
                                        // -- End function
	.type	.L.str,@object                  // @.str
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str:
	.asciz	"passi %d\n"
	.size	.L.str, 10

	.type	griglia,@object                 // @griglia
	.data
griglia:
	.asciz	"#########"
	.asciz	"#..#....#"
	.asciz	"#.##.##.#"
	.asciz	"#....#..#"
	.asciz	"####.#.##"
	.asciz	"#....#..#"
	.asciz	"#.####.##"
	.asciz	"#......E#"
	.asciz	"#########"
	.size	griglia, 90

	.type	.L.str.1,@object                // @.str.1
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str.1:
	.asciz	"primi %d\n"
	.size	.L.str.1, 10

	.type	.L__const.main.s,@object        // @__const.main.s
.L__const.main.s:
	.asciz	"Architettura degli Elaboratori"
	.size	.L__const.main.s, 31

	.type	.L.str.3,@object                // @.str.3
.L.str.3:
	.asciz	"%08x\n"
	.size	.L.str.3, 6

	.type	.L.str.4,@object                // @.str.4
.L.str.4:
	.asciz	"123456789"
	.size	.L.str.4, 10

	.type	.L.str.5,@object                // @.str.5
.L.str.5:
	.asciz	"%d %p %5d|%-5d|%05d|%x|%X|%o\n"
	.size	.L.str.5, 30

	.type	.L.str.6,@object                // @.str.6
.L.str.6:
	.asciz	"%s %.3s %10s|%-10s|\n"
	.size	.L.str.6, 21

	.type	.L.str.7,@object                // @.str.7
.L.str.7:
	.asciz	"uno"
	.size	.L.str.7, 4

	.type	.L.str.8,@object                // @.str.8
.L.str.8:
	.asciz	"duetre"
	.size	.L.str.8, 7

	.type	.L.str.9,@object                // @.str.9
.L.str.9:
	.asciz	"dx"
	.size	.L.str.9, 3

	.type	.L.str.10,@object               // @.str.10
.L.str.10:
	.asciz	"sx"
	.size	.L.str.10, 3

	.type	.L.str.11,@object               // @.str.11
.L.str.11:
	.asciz	"%d %d %d\n"
	.size	.L.str.11, 10

	.type	esci.d,@object                  // @esci.d
	.section	.rodata.cst32,"aM",@progbits,32
	.p2align	2, 0x0
esci.d:
	.word	0                               // 0x0
	.word	1                               // 0x1
	.word	1                               // 0x1
	.word	0                               // 0x0
	.word	0                               // 0x0
	.word	4294967295                      // 0xffffffff
	.word	4294967295                      // 0xffffffff
	.word	0                               // 0x0
	.size	esci.d, 32

	.ident	"Ubuntu clang version 18.1.3 (1ubuntu1)"
	.section	".note.GNU-stack","",@progbits
	.addrsig
	.addrsig_sym griglia
