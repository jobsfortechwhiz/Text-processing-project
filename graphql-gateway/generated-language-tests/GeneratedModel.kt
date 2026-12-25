data class GeneratedModel(
    val name: String? = "O'Reilly",
    val age: Int? = 30,
    val salary: Double? = 42500.75,
    val active: Boolean? = true,
    val description: String? = "Hello \"World\"",
    val emptyValue: String? = null
)

fun main() {
    val model = GeneratedModel()
    println(model)
}