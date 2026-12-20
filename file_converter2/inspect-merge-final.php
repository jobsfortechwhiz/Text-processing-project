
<?php
error_reporting(E_ERROR | E_PARSE);

require_once __DIR__ . '/vendor2/autoload.php';

function printMethodSource(string $class, string $methodName): void
{
    echo "\n--- $class::$methodName ---\n";

    if (!class_exists($class)) {
        echo "CLASS NOT FOUND\n";
        return;
    }

    $reflection = new ReflectionClass($class);

    if (!$reflection->hasMethod($methodName)) {
        echo "METHOD NOT FOUND\n";
        return;
    }

    $method = $reflection->getMethod($methodName);
    $file = $method->getFileName();

    echo "File: $file\n";
    echo "Lines: " . $method->getStartLine() . "-" .
         $method->getEndLine() . "\n";

    $lines = file($file);

    for (
        $i = $method->getStartLine() - 1;
        $i < $method->getEndLine();
        $i++
    ) {
        echo ($i + 1) . ': ' . $lines[$i];
    }
}

echo "========== WORD RESPONSE ==========\n";

$responseClass =
    'Aspose\Words\Model\Response\AppendDocumentOnlineResponse';

printMethodSource($responseClass, 'getmodel');
printMethodSource($responseClass, 'getdocument');

echo "\n========== WORD REQUEST ==========\n";

$requestClass =
    'Aspose\Words\Model\Requests\AppendDocumentOnlineRequest';

printMethodSource($requestClass, 'getResponseType');
printMethodSource($requestClass, 'deserializeResponse');

echo "\n========== SLIDES DOWNLOAD ==========\n";

$slidesClass = 'Aspose\Slides\Cloud\Sdk\Api\SlidesApi';

foreach ([
    'downloadPresentation',
    'downloadPresentationWithHttpInfo',
    'downloadFile',
    'downloadFileWithHttpInfo',
    'getFile',
    'getFileWithHttpInfo'
] as $method) {
    printMethodSource($slidesClass, $method);
}

echo "\n========== SLIDES DOWNLOAD-RELATED METHODS ==========\n";

if (class_exists($slidesClass)) {
    $reflection = new ReflectionClass($slidesClass);

    foreach ($reflection->getMethods(ReflectionMethod::IS_PUBLIC) as $method) {
        if (preg_match('/download|file/i', $method->getName())) {
            echo $method->getName() . "\n";
        }
    }
}
