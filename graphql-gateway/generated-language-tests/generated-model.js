class GeneratedModel {

    constructor(data = {}) {
        this.name = Object.prototype.hasOwnProperty.call(data, "name") ? data["name"] : "O'Reilly";
        this.age = Object.prototype.hasOwnProperty.call(data, "age") ? data["age"] : 30;
        this.salary = Object.prototype.hasOwnProperty.call(data, "salary") ? data["salary"] : 42500.75;
        this.active = Object.prototype.hasOwnProperty.call(data, "active") ? data["active"] : true;
        this.description = Object.prototype.hasOwnProperty.call(data, "description") ? data["description"] : "Hello \"World\"";
        this.emptyValue = Object.prototype.hasOwnProperty.call(data, "emptyValue") ? data["emptyValue"] : null;
    }
}

const model = new GeneratedModel({
    "name": "O'Reilly",
    "age": 30,
    "salary": 42500.75,
    "active": true,
    "description": "Hello \"World\"",
    "emptyValue": null,
});

console.log(model);