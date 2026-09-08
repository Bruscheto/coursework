#include <stdio.h>
#include <string.h>

int flags[4];
// flags[0] - carry flag
// flags[1] - zero flag
// flags[2] - sign flag
// flags[3] - overflow flag

void perform_op(int *source, int *dest, char *op)
{
    int s = *source;
    int d = *dest;
    int r = d;
    unsigned int ud = (unsigned int)d;
    unsigned int us = (unsigned int)s;

    flags[0] = 0;
    flags[1] = 0;
    flags[2] = 0;
    flags[3] = 0;

    if (!strcmp(op, "add"))
    {
        unsigned int ur = ud + us;
        r = (int)ur;
        *dest = r;
        flags[0] = (ur < ud);
        flags[3] = ((d > 0 && s > 0 && r < 0) || (d < 0 && s < 0 && r > 0));
    }
    else if (!strcmp(op, "sub") || !strcmp(op, "cmp"))
    {
        r = d - s;
        flags[0] = (ud < us);
        flags[3] = ((d < 0 && s > 0 && r > 0) || (d > 0 && s < 0 && r < 0));
        if (!strcmp(op, "sub"))
        {
            *dest = r;
        }
    }
    else if (!strcmp(op, "sal"))
    {
        int n = s < 0 ? -s : s;
        if (n > 0 && n < 32)
        {
            flags[0] = (ud >> (32 - n)) & 1U;
        }
        r = d << n;
        *dest = r;
    }
    else if (!strcmp(op, "sar"))
    {
        int n = s < 0 ? -s : s;
        if (n > 0 && n < 32)
        {
            flags[0] = (ud >> (n - 1)) & 1U;
        }
        r = d >> n;
        *dest = r;
    }
    else if (!strcmp(op, "and") || !strcmp(op, "test"))
    {
        r = d & s;
        if (!strcmp(op, "and"))
        {
            *dest = r;
        }
    }
    else if (!strcmp(op, "or"))
    {
        r = d | s;
        *dest = r;
    }
    else if (!strcmp(op, "xor"))
    {
        r = d ^ s;
        *dest = r;
    }
    else if (!strcmp(op, "mov"))
    {
        r = s;
        *dest = r;
    }

    flags[1] = (r == 0);
    flags[2] = (r < 0);
}

int main()
{
    int a = 100;
    int b = 50;
    int c = -2;
    int d = 1;
    char *cmp = "cmp";
    char *sar = "sar";
    // flags[0] - carry flag
    // flags[1] - zero flag
    // flags[2] - sign flag
    // flags[3] - overflow flag

    perform_op(&a, &a, cmp);
    printf("a is equal to a: %d\n", flags[1]);
    perform_op(&a, &b, cmp);
    printf("b is greater than or equal to a: %d\n", !(flags[2] ^ flags[3]) & !(flags[1]));
    printf("b is less than a: %d\n", (flags[2] ^ flags[3]));
    perform_op(&c, &b, cmp);
    printf("b minus c is non-negative: %d\n", !(flags[2]));
    perform_op(&c, &d, sar);
    printf("shifting d right by c shifted out a 1: %d\n", flags[0]);
}
