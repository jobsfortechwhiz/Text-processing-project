<?php

class GeneratedModel
{
    public string $name;
    public int|float $age;
    public int|float $salary;
    public bool $active;
    public string $description;
    public mixed $emptyValue;

    public function __construct(array $data = [])
    {
        $this->name = array_key_exists('name', $data) ? $data['name'] : 'O\'Reilly';
        $this->age = array_key_exists('age', $data) ? $data['age'] : 30;
        $this->salary = array_key_exists('salary', $data) ? $data['salary'] : 42500.75;
        $this->active = array_key_exists('active', $data) ? $data['active'] : true;
        $this->description = array_key_exists('description', $data) ? $data['description'] : 'Hello "World"';
        $this->emptyValue = array_key_exists('emptyValue', $data) ? $data['emptyValue'] : null;
    }
}

$model = new GeneratedModel();
print_r($model);