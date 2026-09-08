#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <time.h>

#define DECK_SIZE 52

// make array to hold cards
double deck[DECK_SIZE];
// make array to hold shuffled deck card order
int shuffle_inds[DECK_SIZE];

// helper function to shuffle
// creates a random permutation of the numbers from 1 to n
void randperm(int *arr, int n) {
    // Initialize the array with 1 to n
    for (int i = 0; i < n; i++) {
        arr[i] = i;
    }
    // rand function in C isn't actually random
    // it creates a list of numbers based on some number as seed
    // use current time as seed
    srand((unsigned int)time(NULL));
    // Shuffle the array using Fisher-Yates algorithm
    for (int i = n - 1; i > 0; i--) {
        int j = rand() % (i + 1);
        int temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
    }
}

// helper function to create deck and shuffle
void init_and_shuffle(double *deck_ptr) {
    int count = 0;
    // all values that will be in deck
    // numbers 2-9 are their own value
    // 10.01-ten, 10.02-jack, 10.03-queen, 10.04-king, 11-ace
    double cardset[] = {2,3,4,5,6,7,8,9,10.01,10.02,10.03,10.04,11};
    for (int suit = 1; suit < 5; suit++) {
        // add suit in tenths place
        // 1-spade, 2-heart, 3-diamond, 4-club
        for (int i = 0; i < (int)(sizeof(cardset)/sizeof(double)); i++) {
            deck_ptr[count++] = round(100 * (cardset[i] + (double)suit / 10.0)) / 100.0;
        }
    }

    // shuffle deck and store in temp deck array
    double temp_deck[DECK_SIZE];
    randperm(shuffle_inds, DECK_SIZE);
    for (int i = 0; i < DECK_SIZE; i++) {
        temp_deck[i] = deck_ptr[shuffle_inds[i]];
    }
    // copy shuffled temp deck back into original deck
    for (int i = 0; i < DECK_SIZE; i++) {
        deck_ptr[i] = temp_deck[i];
    }
}

// helper function to print card name from its number
void print_card_name(double card_num) {
    switch ((int)(card_num)) {
        case 2: printf("Two of "); break;
        case 3: printf("Three of "); break;
        case 4: printf("Four of "); break;
        case 5: printf("Five of "); break;
        case 6: printf("Six of "); break;
        case 7: printf("Seven of "); break;
        case 8: printf("Eight of "); break;
        case 9: printf("Nine of "); break;
        case 11: printf("Ace of "); break;
        default:
            switch ((int)(card_num * 100 + 0.01) % 5) {
                case 1: printf("Ten of "); break;
                case 2: printf("Jack of "); break;
                case 3: printf("Queen of "); break;
                case 4: printf("King of "); break;
            }
    }

    switch ((int)(card_num * 10) % 5) {
        case 1: printf("Spades\n"); break;
        case 2: printf("Hearts\n"); break;
        case 3: printf("Diamonds\n"); break;
        case 4: printf("Clubs\n"); break;
    }
}

// ask player if they want to draw another card
int ask_player() {
    char draw_again[10];
    printf("Would you like to draw another card (y/n)?: \n");
    scanf("%9s", draw_again);
    while (draw_again[0] != 'y' && draw_again[0] != 'Y' &&
           draw_again[0] != 'n' && draw_again[0] != 'N') {
        printf("Sorry, I didn't understand that\n");
        printf("Would you like to draw another card (y/n)?: \n");
        scanf("%9s", draw_again);
    }
    return (draw_again[0] == 'y' || draw_again[0] == 'Y');
}

int card_points(double c) {
    return (int)c;
}

int is_black_jack_card(double c) {
    int val = (int)c;
    int rank_code = ((int)(c * 100 + 0.01)) % 5;
    int suit_code = ((int)(c * 10)) % 5;
    return (val == 10 && rank_code == 2 && (suit_code == 1 || suit_code == 4));
}

void print_hand(const char *name, double hand[], int n, int total) {
    printf("%s hand (%d points):\n", name, total);
    for (int i = 0; i < n; i++) {
        print_card_name(hand[i]);
    }
}

void gameplay() {
    init_and_shuffle(deck);
    double *top = deck;

    double p_hand[DECK_SIZE], d_hand[DECK_SIZE];
    int p_n = 0, d_n = 0;
    int p_total = 0, d_total = 0;
    int p_has_bj = 0, d_has_bj = 0;

    p_hand[p_n++] = *top; p_total += card_points(*top); p_has_bj |= is_black_jack_card(*top); top++;
    d_hand[d_n++] = *top; d_total += card_points(*top); d_has_bj |= is_black_jack_card(*top); top++;
    p_hand[p_n++] = *top; p_total += card_points(*top); p_has_bj |= is_black_jack_card(*top); top++;
    d_hand[d_n++] = *top; d_total += card_points(*top); d_has_bj |= is_black_jack_card(*top); top++;

    printf("Your cards:\n");
    print_card_name(p_hand[0]);
    print_card_name(p_hand[1]);
    printf("Dealer face up card:\n");
    print_card_name(d_hand[0]);

    while (p_total < 22) {
        int want = ask_player();
        if (!want) break;

        p_hand[p_n] = *top;
        p_total += card_points(*top);
        p_has_bj |= is_black_jack_card(*top);
        p_n++;
        top++;

        printf("You drew:\n");
        print_card_name(p_hand[p_n - 1]);

        if (p_total > 21) {
            printf("You busted. Dealer wins.\n");
            print_hand("Player", p_hand, p_n, p_total);
            print_hand("Dealer", d_hand, d_n, d_total);
            return;
        }

        if (d_total < 16) {
            d_hand[d_n] = *top;
            d_total += card_points(*top);
            d_has_bj |= is_black_jack_card(*top);
            d_n++;
            top++;
            printf("Dealer draws a card.\n");
        }

        if (d_total > 21) {
            printf("Dealer busted. Player wins.\n");
            print_hand("Player", p_hand, p_n, p_total);
            print_hand("Dealer", d_hand, d_n, d_total);
            return;
        }
    }

    while (d_total < 16) {
        d_hand[d_n] = *top;
        d_total += card_points(*top);
        d_has_bj |= is_black_jack_card(*top);
        d_n++;
        top++;
    }

    if (d_total > 21) {
        printf("Dealer busted. Player wins.\n");
        print_hand("Player", p_hand, p_n, p_total);
        print_hand("Dealer", d_hand, d_n, d_total);
        return;
    }

    print_hand("Player", p_hand, p_n, p_total);
    print_hand("Dealer", d_hand, d_n, d_total);

    if (p_total > d_total) {
        printf("Player wins.\n");
    } else if (d_total > p_total) {
        printf("Dealer wins.\n");
    } else {
        if (p_n < d_n) {
            printf("Player wins (fewer cards on tie).\n");
        } else if (d_n < p_n) {
            printf("Dealer wins (fewer cards on tie).\n");
        } else if (p_has_bj && !d_has_bj) {
            printf("Player wins (black jack tie-break).\n");
        } else if (d_has_bj && !p_has_bj) {
            printf("Dealer wins (black jack tie-break).\n");
        } else {
            printf("Draw.\n");
        }
    }
}

int main(void) {
    gameplay();
    return 0;
}
