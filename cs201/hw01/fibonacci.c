#include <stdio.h>
#include <math.h>

#define ARRAY_SIZE 20


//Date: 02/08/2026
//Homework #1, Problem #4


//global array to hold result
int fib_arr[ARRAY_SIZE];


//global array to store counts for
//counts[0] number loop iters
//counts[1] number flops
//counts[2] number reads
//counts[3] number writes
//counts[4] number calls to ext func
int counts[5];


void print_fib_arr() {
   for (int i = 0; i < ARRAY_SIZE; i++) {
       printf("%d  ", fib_arr[i]);
   }
   printf("\n");
}


void print_counts() {
   printf("Num iter: %d, Num flop: %d, Num reads: %d, Num writes: %d, Num ext func calls: %d\n",
          counts[0],counts[1],counts[2],counts[3],counts[4]);
}


void clear_vars() {
   for (int i = 0; i < ARRAY_SIZE; i++) {
       fib_arr[i] = 0;
   }
   //initialize first 2 vals
   fib_arr[0] = 0;
   fib_arr[1] = 1;
   for (int i = 0; i < 5; i++) {
       counts[i] = 0;
   }
}


void fib1() {


   //calc next values
   for (int i = 2; i < ARRAY_SIZE; i++) {
       fib_arr[i] = fib_arr[i - 1] + fib_arr[i - 2];
       counts[0]++;
       counts[1]++;
       counts[2] += 2;
       counts[3]++;
   }
}


void fib2() {
   //calc 2 values per loop iter
   for (int i = 2; i < ARRAY_SIZE; i+=2) {
       int fib_n_1 = fib_arr[i - 1];
       fib_arr[i] = fib_n_1 + fib_arr[i - 2];
       fib_arr[i+1] = fib_arr[i] + fib_n_1;
       counts[0]++;
       counts[1] += 2;
       counts[2] += 3;
       counts[3] += 2;
   }
}


void fib3() {
   //approx with golden ration
   //and call external function round()
   float golden_ratio = 1.618;
   fib_arr[2] = 1;
   counts[3]++;
   for (int i = 3; i < ARRAY_SIZE; i++) {
       fib_arr[i] = (int)round(fib_arr[i - 1] * golden_ratio);
       counts[0]++;
       counts[1]++;
       counts[2]++;
       counts[3]++;
       counts[4]++;
   }
}


void fib4() {
   //closed form solution for nth element
   //calling power function, pow()
   float sqrt_of_5 = sqrt(5);
   float recip_sqrt5 = 1.0 / sqrt_of_5;
   float a = (1+sqrt_of_5)/2;
   float b = (1-sqrt_of_5)/2;
   counts[1] += 5;
   counts[4]++;
   for (int i = 2; i < ARRAY_SIZE; i++) {
       fib_arr[i] = recip_sqrt5 * (pow(a, i) - pow(b, i));
       counts[0]++;
       counts[1] += 2;
       counts[3]++;
       counts[4] += 2;
   }
}


int main(void) {
   clear_vars();
   printf("run fib1\n");
   fib1();
   print_fib_arr();
   print_counts();


   clear_vars();
   printf("run fib2\n");
   fib2();
   print_fib_arr();
   print_counts();


   clear_vars();
   printf("run fib3\n");
   fib3();
   print_fib_arr();
   print_counts();


   clear_vars();
   printf("run fib4\n");
   fib4();
   print_fib_arr();
   print_counts();

}
