package main

import "fmt"

type GeneratedModel struct {
    Name string `json:"name"`
    Age int64 `json:"age"`
    Salary float64 `json:"salary"`
    Active bool `json:"active"`
    Description string `json:"description"`
    EmptyValue string `json:"emptyValue"`
}

func main() {
    model := GeneratedModel{
        Name: "O'Reilly",
        Age: 30,
        Salary: 42500.75,
        Active: true,
        Description: "Hello \"World\"",
        EmptyValue: "",
    }
    fmt.Printf("%+v\n", model)
}