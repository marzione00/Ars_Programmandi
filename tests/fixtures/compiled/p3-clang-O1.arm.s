	.text
	.file	"a3.c"
	.globl	main                            // -- Begin function main
	.p2align	2
	.type	main,@function
main:                                   // @main
	.cfi_startproc
// %bb.0:
	sub	sp, sp, #144
	.cfi_def_cfa_offset 144
	stp	x29, x30, [sp, #80]             // 16-byte Folded Spill
	str	x23, [sp, #96]                  // 8-byte Folded Spill
	stp	x22, x21, [sp, #112]            // 16-byte Folded Spill
	stp	x20, x19, [sp, #128]            // 16-byte Folded Spill
	add	x29, sp, #80
	.cfi_def_cfa w29, 64
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w21, -24
	.cfi_offset w22, -32
	.cfi_offset w23, -48
	.cfi_offset w30, -56
	.cfi_offset w29, -64
	mov	x20, xzr
	adrp	x21, .L__const.main.f
	add	x21, x21, :lo12:.L__const.main.f
	adrp	x19, .L.str
	add	x19, x19, :lo12:.L.str
.LBB0_1:                                // =>This Inner Loop Header: Depth=1
	ldr	x8, [x21, x20]
	mov	w0, #12                         // =0xc
	mov	w1, #5                          // =0x5
	blr	x8
	mov	w1, w0
	mov	x0, x19
	bl	printf
	add	x20, x20, #8
	cmp	x20, #24
	b.ne	.LBB0_1
// %bb.2:
	adrp	x20, .L.str.17
	add	x20, x20, :lo12:.L.str.17
	adrp	x21, .Lreltable.main
	add	x21, x21, :lo12:.Lreltable.main
	mov	w22, #-1                        // =0xffffffff
	adrp	x19, .L.str.1
	add	x19, x19, :lo12:.L.str.1
	b	.LBB0_4
.LBB0_3:                                //   in Loop: Header=BB0_4 Depth=1
	mov	x0, x19
	bl	printf
	add	w22, w22, #1
	cmp	w22, #8
	b.eq	.LBB0_6
.LBB0_4:                                // =>This Inner Loop Header: Depth=1
	cmp	w22, #6
	mov	x1, x20
	b.hi	.LBB0_3
// %bb.5:                               //   in Loop: Header=BB0_4 Depth=1
	ldrsw	x8, [x21, w22, uxtw #2]
	add	x1, x21, x8
	b	.LBB0_3
.LBB0_6:
	adrp	x20, .Lswitch.table.main.18
	add	x20, x20, :lo12:.Lswitch.table.main.18
	mov	w21, #-1                        // =0xffffffff
	adrp	x19, .L.str
	add	x19, x19, :lo12:.L.str
	b	.LBB0_9
.LBB0_7:                                //   in Loop: Header=BB0_9 Depth=1
	ldr	w1, [x20, w21, uxtw #2]
.LBB0_8:                                //   in Loop: Header=BB0_9 Depth=1
	mov	x0, x19
	bl	printf
	add	w21, w21, #1
	cmp	w21, #10
	b.eq	.LBB0_11
.LBB0_9:                                // =>This Inner Loop Header: Depth=1
	cmp	w21, #8
	b.ls	.LBB0_7
// %bb.10:                              //   in Loop: Header=BB0_9 Depth=1
	mov	w1, #-1                         // =0xffffffff
	b	.LBB0_8
.LBB0_11:
	mov	w0, #10                         // =0xa
	bl	putchar
	mov	w10, #20077                     // =0x4e6d
	mov	x8, xzr
	mov	w9, #12345                      // =0x3039
	movk	w10, #16838, lsl #16
	mov	x11, sp
	mov	w12, #12345                     // =0x3039
.LBB0_12:                               // =>This Inner Loop Header: Depth=1
	madd	w12, w12, w10, w9
	ubfx	w13, w12, #16, #10
	sub	w13, w13, #500
	str	w13, [x11, x8]
	add	x8, x8, #4
	cmp	x8, #80
	b.ne	.LBB0_12
// %bb.13:
	mov	x0, sp
	mov	w1, wzr
	mov	w2, #19                         // =0x13
	mov	x20, sp
	bl	ordina
	mov	x21, xzr
	mov	w22, #32                        // =0x20
	mov	w23, #10                        // =0xa
	adrp	x19, .L.str.3
	add	x19, x19, :lo12:.L.str.3
.LBB0_14:                               // =>This Inner Loop Header: Depth=1
	ldr	w1, [x20, x21]
	cmp	x21, #76
	mov	x0, x19
	csel	w2, w23, w22, eq
	bl	printf
	add	x21, x21, #4
	cmp	x21, #80
	b.ne	.LBB0_14
// %bb.15:
	adrp	x0, .L.str.4
	add	x0, x0, :lo12:.L.str.4
	mov	w1, #4                          // =0x4
	mov	w2, #24                         // =0x18
	mov	w3, #4                          // =0x4
	bl	printf
	fmov	d0, #2.50000000
	mov	x4, #-61952                     // =0xffffffffffff0e00
	mov	w3, #34465                      // =0x86a1
	movk	x4, #54778, lsl #16
	adrp	x0, .L.str.5
	add	x0, x0, :lo12:.L.str.5
	movk	x4, #65534, lsl #32
	mov	w1, #97                         // =0x61
	mov	w2, #-3                         // =0xfffffffd
	movk	w3, #1, lsl #16
	bl	printf
	mov	x1, #11699                      // =0x2db3
	adrp	x0, .L.str.7
	add	x0, x0, :lo12:.L.str.7
	movk	x1, #1025, lsl #16
	mov	w2, #30799                      // =0x784f
	mov	w3, #9                          // =0x9
	movk	x1, #46220, lsl #32
	movk	x1, #39617, lsl #48
	bl	printf
	adrp	x0, .L.str.8
	add	x0, x0, :lo12:.L.str.8
	mov	w1, #-4                         // =0xfffffffc
	mov	w2, #-1                         // =0xffffffff
	mov	w3, #-5                         // =0xfffffffb
	mov	w4, #15                         // =0xf
	mov	w5, #16                         // =0x10
	bl	printf
	mov	w1, #18433                      // =0x4801
	adrp	x0, .L.str.9
	add	x0, x0, :lo12:.L.str.9
	movk	w1, #8083, lsl #16
	bl	printf
	mov	w0, #3                          // =0x3
	.cfi_def_cfa wsp, 144
	ldp	x20, x19, [sp, #128]            // 16-byte Folded Reload
	ldr	x23, [sp, #96]                  // 8-byte Folded Reload
	ldp	x22, x21, [sp, #112]            // 16-byte Folded Reload
	ldp	x29, x30, [sp, #80]             // 16-byte Folded Reload
	add	sp, sp, #144
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w20
	.cfi_restore w21
	.cfi_restore w22
	.cfi_restore w23
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end0:
	.size	main, .Lfunc_end0-main
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function piu
	.type	piu,@function
piu:                                    // @piu
	.cfi_startproc
// %bb.0:
	add	w0, w1, w0
	ret
.Lfunc_end1:
	.size	piu, .Lfunc_end1-piu
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function meno
	.type	meno,@function
meno:                                   // @meno
	.cfi_startproc
// %bb.0:
	sub	w0, w0, w1
	ret
.Lfunc_end2:
	.size	meno, .Lfunc_end2-meno
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function per
	.type	per,@function
per:                                    // @per
	.cfi_startproc
// %bb.0:
	mul	w0, w1, w0
	ret
.Lfunc_end3:
	.size	per, .Lfunc_end3-per
	.cfi_endproc
                                        // -- End function
	.p2align	2                               // -- Begin function ordina
	.type	ordina,@function
ordina:                                 // @ordina
	.cfi_startproc
// %bb.0:
	stp	x29, x30, [sp, #-48]!           // 16-byte Folded Spill
	.cfi_def_cfa_offset 48
	stp	x22, x21, [sp, #16]             // 16-byte Folded Spill
	stp	x20, x19, [sp, #32]             // 16-byte Folded Spill
	mov	x29, sp
	.cfi_def_cfa w29, 48
	.cfi_offset w19, -8
	.cfi_offset w20, -16
	.cfi_offset w21, -24
	.cfi_offset w22, -32
	.cfi_offset w30, -40
	.cfi_offset w29, -48
	mov	w19, w2
	mov	x20, x0
	add	x21, x0, #4
	b	.LBB4_2
.LBB4_1:                                //   in Loop: Header=BB4_2 Depth=1
	mov	x0, x20
	bl	ordina
	mov	w1, w22
.LBB4_2:                                // =>This Loop Header: Depth=1
                                        //     Child Loop BB4_5 Depth 2
                                        //       Child Loop BB4_6 Depth 3
                                        //       Child Loop BB4_8 Depth 3
	cmp	w1, w19
	b.ge	.LBB4_11
// %bb.3:                               //   in Loop: Header=BB4_2 Depth=1
	adds	w8, w19, w1
	mov	w2, w19
	mov	w22, w1
	cinc	w8, w8, lt
	asr	w8, w8, #1
	ldr	w8, [x20, w8, sxtw #2]
	b	.LBB4_5
.LBB4_4:                                //   in Loop: Header=BB4_5 Depth=2
	cmp	w22, w2
	b.gt	.LBB4_1
.LBB4_5:                                //   Parent Loop BB4_2 Depth=1
                                        // =>  This Loop Header: Depth=2
                                        //       Child Loop BB4_6 Depth 3
                                        //       Child Loop BB4_8 Depth 3
	add	x10, x20, w22, sxtw #2
	mov	w9, w22
.LBB4_6:                                //   Parent Loop BB4_2 Depth=1
                                        //     Parent Loop BB4_5 Depth=2
                                        // =>    This Inner Loop Header: Depth=3
	ldr	w11, [x10], #4
	add	w9, w9, #1
	cmp	w11, w8
	b.lt	.LBB4_6
// %bb.7:                               //   in Loop: Header=BB4_5 Depth=2
	add	x12, x21, w2, sxtw #2
	sub	w22, w9, #1
	mov	w13, w2
.LBB4_8:                                //   Parent Loop BB4_2 Depth=1
                                        //     Parent Loop BB4_5 Depth=2
                                        // =>    This Inner Loop Header: Depth=3
	ldr	w14, [x12, #-4]!
	sub	w13, w13, #1
	cmp	w14, w8
	b.gt	.LBB4_8
// %bb.9:                               //   in Loop: Header=BB4_5 Depth=2
	add	w2, w13, #1
	cmp	w22, w2
	b.gt	.LBB4_4
// %bb.10:                              //   in Loop: Header=BB4_5 Depth=2
	mov	w22, w9
	mov	w2, w13
	stur	w14, [x10, #-4]
	str	w11, [x12]
	b	.LBB4_4
.LBB4_11:
	.cfi_def_cfa wsp, 48
	ldp	x20, x19, [sp, #32]             // 16-byte Folded Reload
	ldp	x22, x21, [sp, #16]             // 16-byte Folded Reload
	ldp	x29, x30, [sp], #48             // 16-byte Folded Reload
	.cfi_def_cfa_offset 0
	.cfi_restore w19
	.cfi_restore w20
	.cfi_restore w21
	.cfi_restore w22
	.cfi_restore w30
	.cfi_restore w29
	ret
.Lfunc_end4:
	.size	ordina, .Lfunc_end4-ordina
	.cfi_endproc
                                        // -- End function
	.type	.L__const.main.f,@object        // @__const.main.f
	.section	.data.rel.ro,"aw",@progbits
	.p2align	3, 0x0
.L__const.main.f:
	.xword	piu
	.xword	meno
	.xword	per
	.size	.L__const.main.f, 24

	.type	.L.str,@object                  // @.str
	.section	.rodata.str1.1,"aMS",@progbits,1
.L.str:
	.asciz	"%d "
	.size	.L.str, 4

	.type	.L.str.1,@object                // @.str.1
.L.str.1:
	.asciz	"%s "
	.size	.L.str.1, 4

	.type	.L.str.3,@object                // @.str.3
.L.str.3:
	.asciz	"%d%c"
	.size	.L.str.3, 5

	.type	.L.str.4,@object                // @.str.4
.L.str.4:
	.asciz	"%d %zu %zu\n"
	.size	.L.str.4, 12

	.type	.L.str.5,@object                // @.str.5
.L.str.5:
	.asciz	"%c %hd %d %ld %.1f\n"
	.size	.L.str.5, 20

	.type	.L.str.7,@object                // @.str.7
.L.str.7:
	.asciz	"%lx %lu %d\n"
	.size	.L.str.7, 12

	.type	.L.str.8,@object                // @.str.8
.L.str.8:
	.asciz	"%d %d %d %u %d\n"
	.size	.L.str.8, 16

	.type	.L.str.9,@object                // @.str.9
.L.str.9:
	.asciz	"%lld\n"
	.size	.L.str.9, 6

	.type	.L.str.10,@object               // @.str.10
.L.str.10:
	.asciz	"lunedi"
	.size	.L.str.10, 7

	.type	.L.str.11,@object               // @.str.11
.L.str.11:
	.asciz	"martedi"
	.size	.L.str.11, 8

	.type	.L.str.12,@object               // @.str.12
.L.str.12:
	.asciz	"mercoledi"
	.size	.L.str.12, 10

	.type	.L.str.13,@object               // @.str.13
.L.str.13:
	.asciz	"giovedi"
	.size	.L.str.13, 8

	.type	.L.str.14,@object               // @.str.14
.L.str.14:
	.asciz	"venerdi"
	.size	.L.str.14, 8

	.type	.L.str.15,@object               // @.str.15
.L.str.15:
	.asciz	"sabato"
	.size	.L.str.15, 7

	.type	.L.str.16,@object               // @.str.16
.L.str.16:
	.asciz	"domenica"
	.size	.L.str.16, 9

	.type	.L.str.17,@object               // @.str.17
.L.str.17:
	.asciz	"?"
	.size	.L.str.17, 2

	.type	.Lreltable.main,@object         // @reltable.main
	.section	.rodata,"a",@progbits
	.p2align	2, 0x0
.Lreltable.main:
	.word	.L.str.10-.Lreltable.main
	.word	.L.str.11-.Lreltable.main
	.word	.L.str.12-.Lreltable.main
	.word	.L.str.13-.Lreltable.main
	.word	.L.str.14-.Lreltable.main
	.word	.L.str.15-.Lreltable.main
	.word	.L.str.16-.Lreltable.main
	.size	.Lreltable.main, 28

	.type	.Lswitch.table.main.18,@object  // @switch.table.main.18
	.p2align	2, 0x0
.Lswitch.table.main.18:
	.word	10                              // 0xa
	.word	22                              // 0x16
	.word	37                              // 0x25
	.word	41                              // 0x29
	.word	58                              // 0x3a
	.word	4294967295                      // 0xffffffff
	.word	4294967295                      // 0xffffffff
	.word	4294967295                      // 0xffffffff
	.word	90                              // 0x5a
	.size	.Lswitch.table.main.18, 36

	.ident	"Ubuntu clang version 18.1.3 (1ubuntu1)"
	.section	".note.GNU-stack","",@progbits
	.addrsig
	.addrsig_sym piu
	.addrsig_sym meno
	.addrsig_sym per
