# CSCI-UA 201 · Computer Systems Organization

| Assignment | Language | Files / topic |
| --- | --- | --- |
| [HW 01](hw01/) | C | `fibonacci.c` · iterative and recursive Fibonacci |
| [HW 02](hw02/) | C | `dataframe.h`, `cards.c`, `binary_float.c` · structures, simulation, floating-point decoding |
| [HW 03](hw03/) | C | `colors.h`, `grammar.h`, `c_to_x86.h` · linked lists, parsing, C-to-x86 translation |
| [HW 04](hw04/) | C | `flags.c` · arithmetic and condition flags |
| [HW 06](hw06/) | C | `array_operations.c` · array traversal and computation |

HW 03 is implemented in C and emits x86 assembly text.

The C sources include sample drivers. Compile one at a time with `cc -std=c11 filename.c -lm -o demo`, then run `./demo`. Include header-only exercises in a separate driver. HW 03 includes a translation driver:

```sh
cd hw03
cc -std=c11 main.c -o demo
./demo
```

Filenames were shortened and personal submission headers removed. Two C portability corrections were made: a standard `int main(void)` signature and a matching `long` format specifier. Unrelated problems, written answers, and review notes are omitted.
