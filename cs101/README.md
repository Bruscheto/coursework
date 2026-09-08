# CSCI-UA 101 · Introduction to Computer Science

| Assignment | Language | Topic | Entry point |
| --- | --- | --- | --- |
| [HW 04](hw04-text-analysis/) | Java | Word counts and verbal-tic analysis | `edu.nyu.cs.assignment4.TextAnalysis` |
| [HW 05](hw05-sudoku/) | Java | Sudoku board validation | `edu.nyu.cs.assignment5.SudokuValidator` |
| [HW 06](hw06-moped/) | Java | Object-oriented vehicle simulation | `edu.nyu.cs.assignment6.TestDrive` |

From an assignment directory, compile with a JDK:

```sh
javac -d build $(find src -name '*.java')
java -cp build edu.nyu.cs.assignment6.TestDrive
```

Replace the entry point for HW 04 or HW 05. Provide your own text input or Sudoku board when prompted. Course-provided interfaces and comments are retained; instructor tests and handouts are omitted.
