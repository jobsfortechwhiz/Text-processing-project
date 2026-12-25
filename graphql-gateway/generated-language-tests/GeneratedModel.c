#include <stdio.h>
#include <stdbool.h>

typedef struct {
    const char * name;
    long long age;
    double salary;
    bool active;
    const char * description;
    const char * emptyValue;
} GeneratedModel;

int main(void) {
    GeneratedModel model = {
        "O'Reilly",
        30,
        42500.75,
        true,
        "Hello \"World\"",
        NULL
    };
    (void)model;
    return 0;
}