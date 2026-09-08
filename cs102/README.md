# CSCI-UA 102 · Data Structures

| Assignment | Language | Topic | Run after compiling |
| --- | --- | --- | --- |
| [HW 02](hw02-photo-album/) | Java | Circular linked photo album | `java -cp build Album` |
| [HW 04](hw04-expression-tree/) | Java | Infix/postfix conversion and expression trees | `java -cp build Main` |
| [HW 06](hw06-huffman/) | Java | Huffman encoding and decoding | `java -cp build HuffmanConverter input.txt` |

Compile each assignment separately from its directory:

```sh
javac -d build *.java
```

HW 04 accepts an empty line to exit. HW 06 expects an ASCII text file. Earlier stages of the expression-tree and Huffman assignments are omitted as duplicates. Course scaffolding is included where needed; `BinaryHeap.java` and `UnderflowException.java` retain Mark Allen Weiss's attribution.
