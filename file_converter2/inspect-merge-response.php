
<?php
error_reporting(E_ERROR | E_PARSE);
require_once __DIR__ . '/vendor2/autoload.php';

$classes = [
    'Aspose\Words\Model\Responses\AppendDocumentOnlineResponse',
    'Aspose\Words\Model\AppendDocumentOnlineResponse',
    'Aspose\Slides\Cloud\Sdk\Model\Document',
    'Aspose\Slides\Cloud\Sdk\Model\DocumentProperties',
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
    echo "File: " . $reflection->getFileName() . "\n";

    foreach ($reflection->getMethods(ReflectionMethod::IS_PUBLIC) as $method) {
        if ($method->getDeclaringClass()->getName() !== $class) {
            continue;
        }

        if (
            str_starts_with($method->getName(), 'get') ||
            str_starts_with($method->getName(), 'set')
        ) {
            echo $method->getName() . "(";
            $params = [];

            foreach ($method->getParameters() as $p) {
                $params[] = '$' . $p->getName();
            }

            echo implode(', ', $params) . ")\n";
        }
    }
}

echo "\n========== SLIDES API ==========\n";

$slidesClass = 'Aspose\Slides\Cloud\Sdk\Api\SlidesApi';

if (class_exists($slidesClass)) {
    $reflection = new ReflectionClass($slidesClass);

    foreach (['mergeAndSaveOnline', 'downloadPresentation'] as $name) {
        if (!$reflection->hasMethod($name)) {
            continue;
        }

        $method = $reflection->getMethod($name);
        echo "\n" . $name . "\n";
        echo "Return type: " .
            ($method->hasReturnType()
                ? $method->getReturnType()
                : 'not declared') . "\n";
    }
}
