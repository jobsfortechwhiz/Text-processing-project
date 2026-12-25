public class GeneratedModel
{
    public string Name { get; set; }
    public int Age { get; set; }
    public double Salary { get; set; }
    public bool Active { get; set; }
    public string Description { get; set; }
    public string EmptyValue { get; set; }

    public GeneratedModel()
    {
        Name = "O'Reilly";
        Age = 30;
        Salary = 42500.75;
        Active = true;
        Description = "Hello \"World\"";
        EmptyValue = null;
    }
}

class Program
{
    static void Main()
    {
        var model = new GeneratedModel();
        Console.WriteLine(model);
    }
}