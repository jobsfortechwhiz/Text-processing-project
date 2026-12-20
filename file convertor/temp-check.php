<?php

header('Content-Type: text/plain');

echo "Loaded PHP INI: ";
echo php_ini_loaded_file() ?: 'None';
echo PHP_EOL;

echo "System temp directory: ";
echo sys_get_temp_dir();
echo PHP_EOL;

echo "Configured upload_tmp_dir: ";
echo ini_get('upload_tmp_dir') ?: '(blank)';
echo PHP_EOL;

echo "Configured sys_temp_dir: ";
echo ini_get('sys_temp_dir') ?: '(blank)';
echo PHP_EOL;

echo "TEMP environment: ";
echo getenv('TEMP') ?: '(not set)';
echo PHP_EOL;

echo "TMP environment: ";
echo getenv('TMP') ?: '(not set)';
echo PHP_EOL;

echo "D drive temp writable: ";
echo is_writable('D:/PHPTemp') ? 'YES' : 'NO';
echo PHP_EOL;

echo "D drive free space: ";
echo round(disk_free_space('D:/PHPTemp') / 1024 / 1024, 2);
echo " MB";
echo PHP_EOL;

echo "C drive free space: ";
echo round(disk_free_space('C:/') / 1024 / 1024, 2);
echo " MB";
echo PHP_EOL;
