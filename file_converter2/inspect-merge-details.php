
<?php
error_reporting(E_ERROR | E_PARSE);

require_once __DIR__ . '/vendor2/autoload.php';

function showSource($class, $method)
{
    echo "\n--- $class::$method ---\n";

    try {
        if (!class_exists($class)) {
            echo "CLASS NOT FOUND\n";
            return;
        }

        $r = new ReflectionClass($class);

        if (!$r->hasMethod($method)) {
            echo "METHOD NOT FOUND\n";
            return;
        }

        $m = $r->getMethod($method);
        $file = $m->getFileName();
        $lines = file($file);

        echo "File: $file\n";
        echo "Lines: {$m->getStartLine()}-{$m->getEndLine()}\n";

        for ($i = $m->getStartLine() - 1; $i < $m->getEndLine(); $i++) {
            echo ($i + 1) . ': ' . $lines[$i];
        }
    } catch (Throwable $e) {
        echo "ERROR: " . $e->getMessage() . "\n";
    }
}

function showMethods($class)
{
    echo "\n--- METHODS: $class ---\n";

    try {
        if (!class_exists($class)) {
            echo "CLASS NOT FOUND\n";
            return;
        }

        foreach (
            (new ReflectionClass($class))
                ->getMethods(ReflectionMethod::IS_PUBLIC)
            as $m
        ) {
            if ($m->getDeclaringClass()->getName() === $class) {
                echo $m->getName() . "\n";
            }
        }
    } catch (Throwable $e) {
        echo "ERROR: " . $e->getMessage() . "\n";
    }
}

echo "========== WORD IMPORT FORMAT ==========\n";

try {
    $entry = new \Aspose\Words\Model\DocumentEntry();

    print_r($entry->getImportFormatModeAllowableValues());
} catch (Throwable $e) {
    echo $e->getMessage() . "\n";
}

echo "\n========== WORD FILE COLLECTION PARSER ==========\n";

showSource(
    'Aspose\Words\ObjectSerializer',
    'parseFilesCollection'
);

echo "\n========== WORD FILE REFERENCE ==========\n";

showSource(
    'Aspose\Words\Model\FileReference',
    'fromLocalFileContent'
);

echo "\n========== WORD DOCUMENT ENTRY ==========\n";

showSource(
    'Aspose\Words\Model\DocumentEntry',
    '__construct'
);

echo "\n========== WORD DOCUMENT ENTRY LIST ==========\n";

showSource(
    'Aspose\Words\Model\DocumentEntryList',
    '__construct'
);

echo "\n========== SLIDES MERGE REQUEST ==========\n";

showSource(
    'Aspose\Slides\Cloud\Sdk\Api\SlidesApi',
    'mergeAndSaveOnlineRequest'
);

echo "\n========== SLIDES DOWNLOAD REQUEST ==========\n";

showSource(
    'Aspose\Slides\Cloud\Sdk\Api\SlidesApi',
    'downloadFileRequest'
);

echo "\n========== SLIDES MODELS ==========\n";

showMethods(
    'Aspose\Slides\Cloud\Sdk\Model\PresentationToMerge'
);

showMethods(
    'Aspose\Slides\Cloud\Sdk\Model\OrderedMergeRequest'
);

echo "\n========== SLIDES EXPORT FORMAT ==========\n";

showMethods(
    'Aspose\Slides\Cloud\Sdk\Model\ExportFormat'
);

echo "\n========== INSPECTION COMPLETE ==========\n";
