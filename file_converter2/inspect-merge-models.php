
<?php

error_reporting(E_ERROR | E_PARSE);

require_once __DIR__ . '/vendor2/autoload.php';

$classes = [
    'Aspose\Words\Model\FileReference',
    'Aspose\Words\Model\DocumentEntry',
    'Aspose\Words\Model\DocumentEntryList',
    'Aspose\Words\Model\Requests\AppendDocumentOnlineRequest',
    'Aspose\Words\Model\ImportFormatMode',

    'Aspose\Slides\Cloud\Sdk\Model\PresentationToMerge',
    'Aspose\Slides\Cloud\Sdk\Model\OrderedMergeRequest',
];

foreach ($classes as $class) {

    echo "\n====================================\n";
    echo $class . "\n";
    echo "====================================\n";

    if (!class_exists($class)) {
        echo "CLASS NOT FOUND\n";
        continue;
    }

    $reflection = new ReflectionClass($class);

    $constructor = $reflection->getConstructor();

    if ($constructor) {
        echo "Constructor: ";

        foreach ($constructor->getParameters() as $p) {
            echo '$' . $p->getName() . ' ';
        }

        echo "\n";
    }

    foreach ($reflection->getMethods(
        ReflectionMethod::IS_PUBLIC
    ) as $method) {

        if (
            $method->getDeclaringClass()->getName() !== $class
        ) {
            continue;
        }

        if (
            str_starts_with($method->getName(), 'set') ||
            str_starts_with($method->getName(), 'get') ||
            str_starts_with($method->getName(), 'from')
        ) {
            echo $method->getName() . '(';

            $params = [];

            foreach ($method->getParameters() as $p) {
                $params[] = '$' . $p->getName();
            }

            echo implode(', ', $params) . ")\n";
        }
    }
}
