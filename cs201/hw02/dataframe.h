//
// Date: 02/23/2026
// HW #2 Problem #1

#ifndef DF_UTILS_H
#define DF_UTILS_H

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SIZE 10

// create dataframe struct type
typedef struct dataframe {
    char col_names[MAX_SIZE][50];  // names of columns, max length 50 char
    int valid_rows;                // num rows in the dataframe
    int valid_cols;                // num cols in the dataframe
    double data[MAX_SIZE][MAX_SIZE];  // data array with max size
} df;

// create dataframe from input data frame
df init_df(int num_rows, int num_cols, char col_names[MAX_SIZE][50], double data[num_rows][num_cols]) {
    df df_temp;
    df_temp.valid_rows = num_rows;
    df_temp.valid_cols = num_cols;

    for (int i = 0; i < num_cols; i++) {
        strcpy(df_temp.col_names[i], col_names[i]);
    }
    for (int i = 0; i < num_rows; i++) {
        for (int j = 0; j < num_cols; j++) {
            df_temp.data[i][j] = data[i][j];
        }
    }
    return df_temp;
}

// calculate average of an input col
double calc_col_average(char use_col_name[50], df input_df) {
    int col_idx = -1;
    for (int i = 0; i < input_df.valid_cols; i++) {
        if (strcmp(use_col_name, input_df.col_names[i]) == 0) {
            col_idx = i;
            break;
        }
    }

    if (col_idx == -1) {
        printf("Error, Column %s not found\n", use_col_name);
        exit(1);
    }

    double sum = 0.0;
    for (int r = 0; r < input_df.valid_rows; r++) {
        sum += input_df.data[r][col_idx];
    }
    return sum / input_df.valid_rows;
}

// mostly same as calc_col_avg
double calc_col_max(char use_col_name[50], df input_df) {
    int col_idx = -1;
    for (int i = 0; i < input_df.valid_cols; i++) {
        if (strcmp(use_col_name, input_df.col_names[i]) == 0) {
            col_idx = i;
            break;
        }
    }

    if (col_idx == -1) {
        printf("Error, Column %s not found\n", use_col_name);
        exit(1);
    }

    double mx = input_df.data[0][col_idx];
    for (int r = 1; r < input_df.valid_rows; r++) {
        if (input_df.data[r][col_idx] > mx) {
            mx = input_df.data[r][col_idx];
        }
    }
    return mx;
}

#endif
