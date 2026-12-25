public class GeneratedModel {
    private String name;
    private Integer age;
    private Double salary;
    private Boolean active;
    private String description;
    private String emptyValue;

    public GeneratedModel() {
        this.name = "O'Reilly";
        this.age = 30;
        this.salary = 42500.75;
        this.active = true;
        this.description = "Hello \"World\"";
        this.emptyValue = null;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public Double getSalary() {
        return salary;
    }

    public void setSalary(Double salary) {
        this.salary = salary;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getEmptyValue() {
        return emptyValue;
    }

    public void setEmptyValue(String emptyValue) {
        this.emptyValue = emptyValue;
    }
}

class Main {
    public static void main(String[] args) {
        GeneratedModel model = new GeneratedModel();
        System.out.println(model);
    }
}