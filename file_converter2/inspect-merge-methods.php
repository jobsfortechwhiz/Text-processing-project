
<?php
error_reporting(E_ERROR | E_PARSE);

$root = __DIR__ . '/vendor2';

$targets = [
    'appendDocumentOnline',
    'mergeAndSaveOnline',
];

foreach ($targets as $target) {
    echo "\n\n";
    echo str_repeat('=', 80) . "\n";
    echo "SEARCHING: " . $target . "\n";
    echo str_repeat('=', 80) . "\n";

    $found = false;

    $iterator = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator(
            $root,
            FilesystemIterator::SKIP_DOTS
        )
    );

    foreach ($iterator as $file) {
        if (!$file->isFile() || strtolower($file->getExtension()) !== 'php') {
            continue;
        }

        $lines = file($file->getPathname());

        if ($lines === false) {
            continue;
        }

        foreach ($lines as $index => $line) {
            if (!preg_match(
                '/function\s+' . preg_quote($target, '/') . '\s*\(/i',
                $line
            )) {
                continue;
            }

            $found = true;

            echo "\nFILE: " . $file->getPathname() . "\n";
            echo "START LINE: " . ($index + 1) . "\n";

            $start = max(0, $index - 8);
            $end = min(count($lines) - 1, $index + 100);

            for ($i = $start; $i <= $end; $i++) {
                echo ($i + 1) . ': ' . $lines[$i];
            }

            echo "\n";
        }
    }

    if (!$found) {
        echo "METHOD NOT FOUND\n";
    }
}
