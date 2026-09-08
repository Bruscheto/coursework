//
// 03/09/2026
// Homework 3, Problem 3
//
#ifndef GRAMMARX86_UTIL_H
#define GRAMMARX86_UTIL_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h>

#define MAXVAL 100 // max token/buffer length

int sp;               // stack pointer index for buffer[]
char buffer[MAXVAL];  // shared token buffer (P2-style)
int reg_index;        // next register index to use
char *register_names[8] = {
    "%rax",
    "%rbx",
    "%rcx",
    "%rdx",
    "%rsi",
    "%rdi",
    "%rbp",
    "%rsp"
};

void push(char f)
{
    if (sp < MAXVAL) {
        buffer[sp++] = f; // store char then advance sp
    } else {
        printf("error: stack full, can't push %c\n", f);
    }
}

char pop(void)
{
    if (sp > 0) {
        return buffer[--sp];
    } else {
        printf("error: stack empty\n");
        return '0';
    }
}

static inline char *next_register(void) {
    char *reg = register_names[reg_index % 8]; // wrap around 8 registers
    reg_index++;                               // advance for next variable
    return reg;                                // return current register
}

void c_to_x86(char *in_string) {
    char new_char;                    // current input character
    int counter = 0;                  // current input index
    int assignment = 0;               // saw '=' in expression
    int ptr_on_left = 0;              // left operand is memory ref: *x
    int ptr_on_right = 0;             // right operand is memory ref: *y
    int right_is_immediate = 0;       // right operand is a number
    int buffer_has_op = 0;            // 0=reading var token, 1=reading op token
    char left_value[MAXVAL] = {0};    // token before operator
    char right_value[MAXVAL] = {0};   // token after operator
    char op_value[4] = {0};           // operator token: =, +=, -=, <<=, ++, --

    // pass 1: scan input and split into left token, operator, right token
    while ((new_char = *(in_string + counter)) != '\0') {
        if (new_char == ' ' || new_char == '\t' || new_char == '\n') {
            // ignore whitespace
        } else if (new_char == '*') {
            if (assignment == 0 && sp == 0 && left_value[0] == '\0') {
                ptr_on_left = 1; // '*' is a left-side dereference marker
            } else if (assignment == 1 && sp == 0 && right_value[0] == '\0') {
                ptr_on_right = 1; // '*' is a right-side dereference marker
            } else {
                push(new_char); // treat '*' as token content if not dereference marker
            }
        } else if (new_char == '+' || new_char == '-' || new_char == '<' || new_char == '=') {
            if (new_char == '=' && buffer_has_op == 0) {
                if (sp > 0) {
                    buffer[sp++] = '\0';                     // terminate token in buffer
                    strncpy(left_value, buffer, MAXVAL - 1); // copy token into left_value
                    left_value[MAXVAL - 1] = '\0';           // force null termination
                    sp = 0;                                  // reset shared buffer
                }
                assignment = 1;      // '=' indicates assignment exists
                strcpy(op_value, "="); // simple assignment operator
            } else {
                if (buffer_has_op == 0 && sp > 0) {
                    buffer[sp++] = '\0';                     // terminate left token
                    strncpy(left_value, buffer, MAXVAL - 1); // save left token
                    left_value[MAXVAL - 1] = '\0';           // safety terminator
                    sp = 0;                                  // clear for next token
                }
                int op_len = (int)strlen(op_value); // append current operator char
                if (op_len < 3) {
                    op_value[op_len] = new_char;
                    op_value[op_len + 1] = '\0';
                }
                buffer_has_op = 1; // now parsing operator characters
                if (new_char == '=') {
                    assignment = 1; // +=, -=, <<= also contain assignment
                }
            }
        } else if (new_char == ';') {
            if (sp > 0) {
                buffer[sp++] = '\0';                      // terminate right token
                strncpy(right_value, buffer, MAXVAL - 1); // save right token
                right_value[MAXVAL - 1] = '\0';           // safety terminator
                sp = 0;                                   // clear shared buffer
            }
        } else {
            push(new_char); // regular variable/immediate character
        }
        counter++; // move to next character
    }

    // identify immediate values like 128 (vs variable names)
    if (right_value[0] != '\0' && isdigit((unsigned char)right_value[0])) {
        right_is_immediate = 1;
    }

    // 0:=, 1:+=, 2:-=, 3:<<=, 4:++, 5:--
    int op_type = -1;
    if (strcmp(op_value, "=") == 0) {
        op_type = 0;
    } else if (strcmp(op_value, "+=") == 0) {
        op_type = 1;
    } else if (strcmp(op_value, "-=") == 0) {
        op_type = 2;
    } else if (strcmp(op_value, "<<=") == 0) {
        op_type = 3;
    } else if (strcmp(op_value, "++") == 0) {
        op_type = 4;
    } else if (strcmp(op_value, "--") == 0) {
        op_type = 5;
    }

    char src[MAXVAL] = {0};          // rendered source operand
    char dst[MAXVAL] = {0};          // rendered destination operand
    char *left_reg = next_register(); // register assigned to left operand
    if (ptr_on_left) {
        snprintf(dst, MAXVAL, "(%s)", left_reg); // memory destination
    } else {
        snprintf(dst, MAXVAL, "%s", left_reg);   // register destination
    }

    // unary ops (++/--) have no right operand; binary ops need src
    if (op_type <= 3) {
        if (right_is_immediate) {
            snprintf(src, MAXVAL, "$%s", right_value); // immediate source: $number
        } else {
            char *right_reg = next_register(); // register assigned to right operand
            if (ptr_on_right) {
                snprintf(src, MAXVAL, "(%s)", right_reg); // memory source
            } else {
                snprintf(src, MAXVAL, "%s", right_reg);   // register source
            }
        }
    }

    // compact case key, similar idea to P2 switch_val
    int switch_val = op_type + 8 * ptr_on_left + 16 * ptr_on_right + 32 * right_is_immediate + 64 * assignment;
    switch (switch_val) {
    // ++
    case 4:
    case 12:
        printf("incq %s\n", dst);
        break;

    // --
    case 5:
    case 13:
        printf("decq %s\n", dst);
        break;

    // =
    case 64:
    case 72:
    case 80:
    case 88:
    case 96:
    case 104:
    case 112:
    case 120:
        printf("movq %s, %s\n", src, dst);
        break;

    // +=
    case 65:
    case 73:
    case 81:
    case 89:
    case 97:
    case 105:
    case 113:
    case 121:
        printf("addq %s, %s\n", src, dst);
        break;

    // -=
    case 66:
    case 74:
    case 82:
    case 90:
    case 98:
    case 106:
    case 114:
    case 122:
        printf("subq %s, %s\n", src, dst);
        break;

    // <<=
    case 67:
    case 75:
    case 83:
    case 91:
    case 99:
    case 107:
    case 115:
    case 123:
        printf("shlq %s, %s\n", src, dst);
        break;

    default:
        printf("Error\n");
    }

    sp = 0; // reset shared buffer state for next function call
}

#endif // GRAMMARX86_UTIL_H
