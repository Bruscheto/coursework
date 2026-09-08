#include <stdio.h>
#include <math.h>

#define NAN_VAL NAN
#define INF INFINITY

double bin_string2float(char *input_num, int k, int n) {
    if (k + n < 4) {
        printf("must contain at least 4 bits\n");
        return 0;
    } else if (k + n > 63) {
        printf("Cannot contain more than 64 bits\n");
        return 0;
    }

    char bit;
    int s = 1;
    unsigned long long e = 0;
    unsigned long long f = 0;
    int bit_count = 0;

    for (int i = 0; (bit = input_num[i]) != '\0'; i++) {
        if (bit != '0' && bit != '1') {
            printf("Error - non-binary character\n");
            return 0;
        }
        bit_count++;

        if (i == 0) {
            s = 2 * (bit == '0') - 1;
        } else if (i > 0 && i <= k) {
            e <<= 1;
            e += (bit == '1');
        } else if (i > k && i <= k + n) {
            f <<= 1;
            f += (bit == '1');
        } else {
            printf("Error - num bits does not match input\n");
            return 0;
        }
    }

    if (bit_count != k + n + 1) {
        printf("Error - num bits does not match input\n");
        return 0;
    }

    int bias = (int)pow(2, k - 1) - 1;
    int E = 0;
    double M = 0.0;
    double V = 0.0;
    unsigned long long e_all_ones = ((unsigned long long)1 << k) - 1;

    if (e == 0) {
        if (f == 0) {
            V = s * 0.0;
        } else {
            E = 1 - bias;
            M = ((double)f) / pow(2, n);
            V = s * pow(2, E) * M;
        }
    } else if (e == e_all_ones) {
        if (f == 0) {
            V = (s == 1) ? INF : -INF;
        } else {
            V = NAN_VAL;
        }
    } else {
        E = (int)e - bias;
        M = 1.0 + ((double)f) / pow(2, n);
        V = s * pow(2, E) * M;
    }

    return V;
}

int main(void) {
    char *test_string = "1100101000011100";
    printf("%.3f\n", bin_string2float(test_string, 5, 10));
    return 0;
}
