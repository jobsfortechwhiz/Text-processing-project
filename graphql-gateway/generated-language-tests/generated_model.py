from dataclasses import dataclass

@dataclass
class GeneratedModel:
    name: str | None = "O'Reilly"
    age: int | None = 30
    salary: float | None = 42500.75
    active: bool | None = True
    description: str | None = "Hello \"World\""
    emptyValue: str | None = None

if __name__ == "__main__":
    model = GeneratedModel()
    print(model)