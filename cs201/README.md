# CSCI-UA 201 · Computer Systems Organization

| Assignment | Files / topic |
| --- | --- |
| [HW 01](hw01/) | `fibonacci.c` · iterative and recursive Fibonacci |
| [HW 02](hw02/) | `dataframe.h`, `cards.c`, `binary_float.c` · structures, simulation, floating-point decoding |
| [HW 03](hw03/) | `colors.h`, `grammar.h`, `c_to_x86.h` · linked lists, parsing, C-to-x86 translation |
| [HW 04](hw04/) | `flags.c` · arithmetic and condition flags |
| [HW 06](hw06/) | `array_operations.c` · array traversal and computation |

The C sources include sample drivers. Compile one at a time with `cc -std=c11 filename.c -lm -o demo`, then run `./demo`. Include header-only exercises in a separate driver. HW 03 includes a translation driver:

```sh
cd hw03
cc -std=c11 main.c -o demo
./demo
```

Filenames were shortened and personal submission headers removed. Two C portability corrections were made: a standard `int main(void)` signature and a matching `long` format specifier. Unrelated problems, written answers, and review notes are omitted.
