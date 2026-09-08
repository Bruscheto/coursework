//
// 03/09/2026
// Homework 3, Problem 1
//
#ifndef COLOR_UTIL_H
#define COLOR_UTIL_H

#include <stdio.h>
#include <stdlib.h>

// create color node datatype
// alias type to name color_node
typedef struct color_node
{
    long int color;
    struct color_node *next;
} color_node;

// an array to store the rgb components separately
int rgb_array[3];

// Function to create a new color node
color_node *make_color(long int value) {
    // Allocate memory
    color_node *new_color =
            (color_node *)malloc(sizeof(color_node));
    // Set color value
    new_color->color = value;
    // Initialize next to NULL
    new_color->next = NULL;
    // Return the new node
    return new_color;
}

// create a color wheel with just primary colors
color_node *init_with_primary() {
    color_node *red = make_color(0x00FF0000);
    color_node *green = make_color(0x0000FF00);
    color_node *blue = make_color(0x000000FF);
    red->next = green;
    green->next = blue;
    blue->next = red;
    return red;
}

// helper function to separate bytes of int value
void rgb_int_to_array(color_node *c) {
    int c_int_val = c->color;
    // get only red bytes
    int c_r = (c_int_val & 0xFF0000) >> 16;
    // get only green bytes
    int c_g = (c_int_val & 0x00FF00) >> 8;
    // get only blue bytes
    int c_b = (c_int_val & 0x0000FF);
    // put into array
    rgb_array[0] = c_r;
    rgb_array[1] = c_g;
    rgb_array[2] = c_b;
}

// print out all nodes in wheel
void print_wheel(color_node *c) {
    color_node *start = c;
    do {
        printf("Color: %06lx\n", c->color);
        c = c->next;
    } while (c != start);
}

void mix_with_neighbor(color_node *base) {
    if (base == NULL || base->next == NULL) {
        return;
    }

    color_node *next = base->next;

    rgb_int_to_array(base);
    int b_r = rgb_array[0];
    int b_g = rgb_array[1];
    int b_b = rgb_array[2];

    rgb_int_to_array(next);
    int n_r = (b_r + rgb_array[0]) / 2;
    int n_g = (b_g + rgb_array[1]) / 2;
    int n_b = (b_b + rgb_array[2]) / 2;

    long int new_color = (n_r << 16) | (n_g << 8) | n_b;
    color_node *new_node = make_color(new_color);

    new_node->next = next;
    base->next = new_node;
}

#endif // COLOR_UTIL_H
