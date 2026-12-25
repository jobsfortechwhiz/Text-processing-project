#[derive(Debug)]
struct GeneratedModel {
    name: String,
    age: i64,
    salary: f64,
    active: bool,
    description: String,
    emptyValue: String,
}

fn main() {
    let model = GeneratedModel {
        name: "O'Reilly".to_string(),
        age: 30,
        salary: 42500.75,
        active: true,
        description: "Hello \"World\"".to_string(),
        emptyValue: String::new(),
    };
    println!("{:?}", model);
}