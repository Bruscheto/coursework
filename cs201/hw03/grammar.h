//
// 03/09/2026
// Homework 3, Problem 2
//
#ifndef GRAMMAR_UTIL_H
#define GRAMMAR_UTIL_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAXVAL 100

int sp;
char buffer[MAXVAL];

void push(char f)
{
    if (sp < MAXVAL) {
        buffer[sp++] = f; // add input to stack and increment sp
    } else {
        printf("error: stack full, can't push %c\n", f);
    }
}

/* pop: pop and return top value from stack */
char pop(void)
{
    if (sp > 0) {
        return buffer[--sp];
    } else {
        printf("error: stack empty\n");
        return '0';
    }
}

int statement_to_eng(char *in_string) {
    // declare vars
    char new_char;
    int counter = 0;
    int declared = 0;
    int ptr_on_left = 0;
    int ptr_on_right = 0;
    int assignment = 0;
    int mem_ref = 0;
    char left_value[MAXVAL];
    char right_value[MAXVAL];

    while ((new_char = *(in_string + counter)) != '\0') {
        if (new_char == ' ') {
            if (assignment == 0 && strncmp(buffer, "int", sp) == 0) {
                declared = 1;
                sp = 0;
            } else if (assignment == 0 && sp > 0) {
                buffer[sp++] = '\0';
                strncpy(left_value, buffer, sp);
                sp = 0;
            } else if (assignment == 1 && sp > 0) {
                buffer[sp++] = '\0';
                strncpy(right_value, buffer, sp);
                sp = 0;
            }
        } else if (new_char == '*') {
            if (assignment == 0) {
                ptr_on_left = 1;
            } else if (assignment == 1) {
                ptr_on_right = 1;
            }
        } else if (new_char == '=') {
            assignment = 1;
            if (sp > 0) {
                buffer[sp++] = '\0';
                strncpy(left_value, buffer, sp);
                sp = 0;
            }
        } else if (new_char == '&') {
            mem_ref = 1;
        } else if (new_char == ';') {
            if (assignment == 0 && sp > 0) {
                buffer[sp++] = '\0';
                strncpy(left_value, buffer, sp);
                sp = 0;
            } else if (assignment == 1 && sp > 0) {
                buffer[sp++] = '\0';
                strncpy(right_value, buffer, sp);
                sp = 0;
            }
        } else {
            push(new_char);
        }
        counter++;
    }

    // break into cases
    int switch_val = declared + 2 * ptr_on_left + 4 * ptr_on_right + 8 * assignment + 16 * mem_ref;
    switch (switch_val) {
    case 0:
        printf("Input Statement Empty\n");
        break;
    case 1:
        printf("Declare an Integer named %s\n", left_value);
        break;
    case 3:
        printf("Declare a Pointer to an Integer named %s\n", left_value);
        break;
    case 9:
        printf("Declare an Integer named %s and assign %s to it\n", left_value, right_value);
        break;
    case 10:
        printf("Assign %s to the contents of the pointer %s\n", right_value, left_value);
        break;
    case 26:
        printf("Assign the address of %s to the pointer %s\n", right_value, left_value);
        break;
    case 27:
        printf("Declare a Pointer to an Integer named %s and assign the address of %s to it\n",
               left_value, right_value);
        break;
    default:
        // TODO: Add support for remaining homework Problem 2 statement forms.
        printf("Case not supported\n");
    }

    sp = 0;
    return 0;
}

#endif // GRAMMAR_UTIL_H
