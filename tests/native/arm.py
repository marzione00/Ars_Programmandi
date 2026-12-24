"""Compares the ARM simulator with a reference assembler (Keystone, from LLVM) and emulator (Unicorn, from QEMU).

It needs `pip install keystone-engine unicorn` and Node, and is not part of the ordinary checks: those use the
sample that this program saves.

    python3 tests/native/arm.py [seed] [how many] [punto]     punto: numbers with the point
    python3 tests/native/arm.py --write      saves tests/fixtures/arm-real.json
"""

import json
import subprocess
import sys
from pathlib import Path

from keystone import KS_ARCH_ARM64, KS_MODE_LITTLE_ENDIAN, Ks, KsError
from unicorn import UC_ARCH_ARM64, UC_MODE_ARM, Uc, UcError
from unicorn import arm64_const as arm

HERE = Path(__file__).resolve().parent
REGISTERS = [arm.UC_ARM64_REG_X0 + r for r in range(29)] + [
    arm.UC_ARM64_REG_X29,
    arm.UC_ARM64_REG_X30,
    arm.UC_ARM64_REG_SP,
]
REGISTERS += [arm.UC_ARM64_REG_D0 + r for r in range(32)]
TEXT, DATA, MEMORY, STACK_TOP = 0x401000, 0x404000, 8192, 0x7FFFFFFFF000
RULE = bytes((k * 167 + (k >> 8) * 31 + 11) & 255 for k in range(2 * MEMORY))
JUMPS = ('b', 'bl', 'br', 'blr', 'ret', 'cbz', 'cbnz', 'tbz', 'tbnz')


def compare(seed, many, kind=''):
    assembler, machine = Ks(KS_ARCH_ARM64, KS_MODE_LITTLE_ENDIAN), Uc(UC_ARCH_ARM64, UC_MODE_ARM)
    machine.reg_write(arm.UC_ARM64_REG_CPACR_EL1, 3 << 20)  # the registers with the point can be used
    machine.mem_map(0x400000, 0x10000)
    machine.mem_map(STACK_TOP - 0x10000, 0x10000)
    lines = subprocess.run(
        ['node', str(HERE / 'arm_real.mjs'), str(seed), str(many), kind],
        capture_output=True,
        text=True,
        check=True,
    ).stdout.splitlines()
    same, wrong, sample = 0, [], []
    for k, line in enumerate(lines):
        text, before, flags, ours = json.loads(line)
        name = text.split()[0].split('.')[0]
        try:
            code = bytes(assembler.asm(text, TEXT)[0] or b'')[::-1].hex()
        except KsError:
            code = ''
        if 'error' in ours:
            # The simulator also refuses what the architecture calls unpredictable, with a message.
            if code and 'stesso registro' not in ours['error'] and 'registri diversi' not in ours['error']:
                wrong.append((text, ours['error'], code))
            continue
        if code and code != ours['code']:
            wrong.append((text, ours['code'], code))
            continue
        if ours['pc'] is None and name not in JUMPS:
            continue
        machine.ctl_remove_cache(TEXT, TEXT + 4)
        machine.mem_write(TEXT, bytes.fromhex(ours['code'])[::-1])
        machine.mem_write(DATA, RULE[:MEMORY] + bytes(4096))
        machine.mem_write(STACK_TOP - 2 * MEMORY, RULE)
        for register, value in zip(REGISTERS, before):
            machine.reg_write(register, int(value, 16))
        machine.reg_write(arm.UC_ARM64_REG_NZCV, flags << 28)
        failed = False
        try:
            machine.emu_start(TEXT, 0, count=1)
        except UcError:
            failed = True
        after = [machine.reg_read(register) for register in REGISTERS]
        changed = {str(r): format(value, 'x') for r, value in enumerate(after) if value != int(before[r], 16)}
        good = changed == ours['changed'] and machine.reg_read(arm.UC_ARM64_REG_NZCV) >> 28 == ours['flags']
        # After a jump the emulator may already have looked for the next instruction, where there is none.
        good = good and (
            failed and name in JUMPS or format(machine.reg_read(arm.UC_ARM64_REG_PC), 'x') == ours['pc']
        )
        for address, value, size in ours['written']:
            good = good and int.from_bytes(machine.mem_read(int(address, 16), size), 'little') == int(
                value, 16
            )
        if good:
            same += 1
            sample.append([k, text, ours])
        else:
            wrong.append((text, ours, changed))
    return same, wrong, sample


if __name__ == '__main__':
    if '--write' in sys.argv:
        sample = []
        for kind in ('', 'punto'):
            same, wrong, part = compare(7, 600, kind)
            assert not wrong, wrong[:3]
            sample += part
        rows = ',\n'.join(json.dumps(row) for row in sample)
        (HERE / 'fixtures/arm-real.json').write_text('[\n' + rows + '\n]\n')
        print(len(sample), 'instructions saved')
    else:
        kind = 'punto' if 'punto' in sys.argv else ''
        given = [int(value) for value in sys.argv[1:] if value.isdigit()]
        seed, many = given + [1, 20000][len(given) :]
        same, wrong, _ = compare(seed, many, kind)
        for item in wrong[:10]:
            print('DIFFERENT', *item)
        print(f'{same} equal, {len(wrong)} different')
        sys.exit(bool(wrong))
