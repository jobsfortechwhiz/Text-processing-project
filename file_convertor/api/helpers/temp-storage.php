
<?php

/**
 * Dynamically locate a writable temporary directory.
 *
 * No fixed drive or operating-system path is required.
 */
function getAppTempDirectory(): string
{
    $candidates = [];

    // First preference: PHP/OS configured temporary directory.
    $systemTemp = sys_get_temp_dir();

    if (!empty($systemTemp)) {
        $candidates[] = $systemTemp;
    }

    // Second preference: PHP upload temporary directory.
    $uploadTemp = ini_get('upload_tmp_dir');

    if (!empty($uploadTemp)) {
        $candidates[] = $uploadTemp;
    }

    // Third preference: application-specific fallback.
    $candidates[] = dirname(__DIR__) . DIRECTORY_SEPARATOR
        . 'storage' . DIRECTORY_SEPARATOR . 'tmp';

    foreach (array_unique($candidates) as $directory) {

        if (!is_dir($directory)) {
            @mkdir($directory, 0775, true);
        }

        if (
            is_dir($directory) &&
            is_writable($directory)
        ) {
            return rtrim(
                $directory,
                DIRECTORY_SEPARATOR
            );
        }
    }

    throw new RuntimeException(
        'No writable temporary directory is available.'
    );
}

/**
 * Create a unique temporary file.
 */
function createAppTempFile(string $prefix = 'converter_'): string
{
    $directory = getAppTempDirectory();

    $path = tempnam($directory, $prefix);

    if ($path === false) {
        throw new RuntimeException(
            'Unable to create a temporary file.'
        );
    }

    return $path;
}

/**
 * Check available storage before processing.
 */
function checkTempStorageSpace(int $requiredBytes = 0): void
{
    $directory = getAppTempDirectory();

    $freeBytes = @disk_free_space($directory);

    if (
        $freeBytes === false ||
        $freeBytes < $requiredBytes
    ) {
        throw new RuntimeException(
            'Insufficient temporary storage space.'
        );
    }
}
