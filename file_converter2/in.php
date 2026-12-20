
<?php
error_reporting(E_ERROR | E_PARSE);
require_once __DIR__ . '/vendor2/autoload.php';

function inspectClass($class)
{
    echo "\n========== $class ==========\n";

    if (!class_exists($class)) {
        echo "CLASS NOT FOUND\n";
        return;
    }

    $r = new ReflectionClass($class);

    echo "Constructor parameters:\n";

    if ($r->getConstructor()) {
        foreach ($r->getConstructor()->getParameters() as $p) {
            echo '$' . $p->getName() . "\n";
        }
    }

    foreach (['swaggerTypes', 'attributeMap', 'setters', 'getters'] as $method) {
        if ($r->hasMethod($method)) {
            echo "\n$method:\n";
            $m = $r->getMethod($method);

            if ($m->isStatic()) {
                print_r($r->getName()::$method());
            } else {
                print_r($r->newInstanceWithoutConstructor()->$method());
            }
        }
    }
}

inspectClass('Aspose\Words\Model\BaseEntry');
inspectClass('Aspose\Words\Model\BaseEntryList');
inspectClass('Aspose\Words\Model\DocumentEntry');
inspectClass('Aspose\Words\Model\DocumentEntryList');
inspectClass('Aspose\Words\Model\FileReference');

inspectClass('Aspose\Slides\Cloud\Sdk\Model\PresentationToMerge');
inspectClass('Aspose\Slides\Cloud\Sdk\Model\OrderedMergeRequest');

echo "\n========== WORD APPEND REQUEST ==========\n";

$class = 'Aspose\Words\Model\Requests\AppendDocumentOnlineRequest';

if (class_exists($class)) {
    $r = new ReflectionClass($class);

    foreach ($r->getMethods(ReflectionMethod::IS_PUBLIC) as $m) {
        if (str_starts_with($m->getName(), 'set_')) {
            echo $m->getName() . "\n";
        }
    }
}

echo "\n========== COMPLETE ==========\n";
