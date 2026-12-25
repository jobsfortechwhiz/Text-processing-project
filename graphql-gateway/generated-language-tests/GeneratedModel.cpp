#include <iostream>
#include <string>

class GeneratedModel {
public:
    std::string name;
    long long age;
    double salary;
    bool active;
    std::string description;
    std::string emptyValue;

    GeneratedModel()
        : name("O'Reilly")
        , age(30)
        , salary(42500.75)
        , active(true)
        , description("Hello \"World\"")
        , emptyValue("")
    {
    }
};

int main() {
    GeneratedModel model;
    (void)model;
    return 0;
}