<?php
header('Content-Type: application/json');

echo json_encode([
    'php_version' => PHP_VERSION,
    'loaded_ini' => php_ini_loaded_file(),
    'post_max_size' => ini_get('post_max_size'),
    'upload_max_filesize' => ini_get('upload_max_filesize'),
    'memory_limit' => ini_get('memory_limit'),
    'max_execution_time' => ini_get('max_execution_time'),
    'max_input_time' => ini_get('max_input_time')
], JSON_PRETTY_PRINT);