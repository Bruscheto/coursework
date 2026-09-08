#include <stdio.h>
#include <stdlib.h>

void calc_sum_even_odd_indicies(float array[], int size, float *sum_odd, float *sum_even)
{
    // calculate the sum of even-index elements and the sum of the odd-index elements
    // store even sum in sum_even and odd sum in sum_odd

    for (int i = 0; i + 1 < size; i += 2)
    {
        *sum_even += array[i];
        *sum_odd += array[i + 1];
    }

    if (size % 2 == 1)
    {
        *sum_even += array[size - 1];
    }
}
void calc_tensor_sum(int size1, int size2, int size3, float tensor[size1][size2][size3], float *sum)
{
    // calculate sum of all the elements in a 3d tensor
    *sum = 0;
    for (int i = 0; i < size1; i++)
    {
        for (int j = 0; j < size2; j++)
        {
            for (int k = 0; k < size3; k++)
            {
                *sum += tensor[i][j][k];
            }
        }
    }
}
void calc_array_even_odd(float array[], int size, float *dest_even, float *dest_odd)
{
    // let the input array of size (size) be a function f[n]
    // where the index - midpoint is n
    // eg. f[n] = 1 3 5 7 9
    //  n = -2 -1 0 1 2
    //  for an even number of elements, there is no middle number
    // eg. f[n] = 1 3 5 7 9 11
    //  n = -3 -2 -1 1 2 3
    //  the even part of the function is f_even[n]= (f[n]+f[-n])/2
    //  the odd part of the function is f_odd[n]= (f[n]-f[-n])/2
    //  where f[n] = f_even + f_odd
    //  assuming *dest_even and *dest_odd are initialized as pointers to arrays of zeros
    // decompose an input f[n] into its even and odd components and store
    // in their respective destinations
    // hint: change the loop structure/order of things done in the loop
    int left_bound = 0;
    int right_bound = size - 1;
    int mid = size / 2;
    while (left_bound <= right_bound)
    {
        float left = array[left_bound];
        float right = array[right_bound];

        float even = (left + right) / 2;
        float odd = (left - right) / 2;

        dest_even[left_bound] = even;
        dest_even[right_bound] = even;

        dest_odd[left_bound] = odd;
        dest_odd[right_bound] = -odd;

        left_bound++;
        right_bound--;
    }
}
int main()
{
    float my_arr[] = {1, 2, 3, 4, 5, 6};
    int my_arr_size = sizeof(my_arr) / sizeof(my_arr[0]);
    printf("-------test calc_sum_even_odd_indicies()-------\n");
    float even_sum, odd_sum;
    calc_sum_even_odd_indicies(my_arr, my_arr_size, &odd_sum, &even_sum);
    printf("The sum of even elements is: %f\n", even_sum);
    printf("The sum of odd elements is: %f\n", odd_sum);
    // initialize even and odd array pointers
    //  type *out = calloc(num_el, sizeof(type))
    //  is the same as
    //  type *out = malloc(num_el * sizeof(type))
    //  except calloc initializes out array values as all 0s
    printf("-------test calc_array_even_odd()-------\n");
    float *my_arr_even = (float *)calloc(my_arr_size, sizeof(my_arr[0]));
    float *my_arr_odd = (float *)calloc(my_arr_size, sizeof(my_arr[0]));
    calc_array_even_odd(my_arr, my_arr_size, my_arr_even, my_arr_odd);
    printf("\nelements of f_even and f_odd:\n");
    for (int i = 0; i < my_arr_size; i++)
    {
        printf("even %f,", my_arr_even[i]);
        printf(" odd %f \n", my_arr_odd[i]);
    }
    printf("-------test calc_tensor_sum()-------\n");
    int s1 = 3, s2 = 3, s3 = 3;
    float my_tensor[3][3][3] = {{{1, 2, 3}, {4, 5, 6}, {7, 8, 9}},
                                {{-2, 7, 1}, {1, 1, 1}, {0, -10, -1}},
                                {{0, 1, 0}, {8, 9, 10}, {3, 2, 1}}};
    float ten_sum;
    calc_tensor_sum(s1, s2, s3, my_tensor, &ten_sum);
    printf("The sum of the elements is: %f\n", ten_sum);
}
