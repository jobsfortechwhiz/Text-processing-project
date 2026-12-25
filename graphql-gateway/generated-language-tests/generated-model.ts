interface GeneratedModel {
    name: string;
    age: number;
    salary: number;
    active: boolean;
    description: string;
    emptyValue: string | null;
}

const model: GeneratedModel = {
    name: "O'Reilly",
    age: 30,
    salary: 42500.75,
    active: true,
    description: "Hello \"World\"",
    emptyValue: null,
};

console.log(model);